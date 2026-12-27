import type Tcp from 'react-native-tcp-socket';

import { MS_PER_SECOND } from '@/constants/platform';
import {
    WifiLimits,
    PeerStage,
    PeerStageValue,
    RoomCommand,
    SocketEvent,
} from '@/constants/wifi';
import { lineReader } from '@/helpers/room';
import type { RoomKey } from '@/helpers/roomKey';

export function wifiPeer(
    peer: Tcp.Socket,
    key: RoomKey,
    hosting: boolean,
    receive: (message: string) => void,
    disconnect: () => void,
    verify?: (digits: string) => void,
) {
    const channel = key.channel();
    let stage: PeerStageValue = PeerStage.HELLO;
    let approve: (() => void) | undefined;
    let queue = Promise.resolve();
    let pending = 0;
    let messages = 0;
    let windowStart = performance.now();
    let active = true;
    let deadline = setTimeout(lost, WifiLimits.connectTimeoutMs);

    function lost() {
        if (!active) {
            return;
        }
        active = false;
        approve?.();
        clearTimeout(deadline);
        peer.destroy();
        disconnect();
    }

    function enqueue(work: () => Promise<void>) {
        if (++pending > WifiLimits.pendingTasks) {
            lost();
            return;
        }
        queue = queue
            .then(async () => {
                if (active) {
                    await work();
                }
                pending--;
            })
            .catch(lost);
    }

    const send = (message: string) =>
        enqueue(async () => {
            const frame = await channel.seal(message);
            if (active) {
                peer.write(frame + '\n');
            }
        });

    async function greet(line: string) {
        const parts = line.split(' ');
        channel.greet(parts[0]);
        if (
            hosting &&
            parts.length === WifiLimits.manualGreetingFields &&
            parts[2] === key.manualCode
        ) {
            const value = await channel.respond(parts[1]);
            if (active) {
                peer.write(value + '\n');
            }
            stage = PeerStage.PAIR;
            return;
        }
        if (parts.length !== 1) {
            throw new Error();
        }
        if (key.manual) {
            const commitment = await channel.offer();
            if (active) {
                peer.write(
                    [channel.local, commitment, key.manualCode].join(' ') +
                        '\n',
                );
            }
            stage = PeerStage.PAIR;
            return;
        }
        if (!hosting) {
            peer.write(channel.local + '\n');
            send(RoomCommand.JOIN);
        }
        stage = PeerStage.PLAY;
    }

    async function compare(line: string) {
        if (!verify) {
            throw new Error();
        }
        const { digits, publicKey } = await channel.agree(line);
        if (!active) {
            return;
        }
        if (!hosting) {
            peer.write(publicKey + '\n');
        }
        clearTimeout(deadline);
        deadline = setTimeout(lost, WifiLimits.confirmationTimeoutMs);
        await new Promise<void>((resolve) => {
            approve = resolve;
            verify(digits);
        });
        if (!active) {
            return;
        }
        clearTimeout(deadline);
        deadline = setTimeout(lost, WifiLimits.confirmationTimeoutMs);
        if (!hosting) {
            send(RoomCommand.JOIN);
        }
        stage = PeerStage.PLAY;
    }

    const read = lineReader((line) => {
        if (!active) {
            return;
        }
        if (performance.now() - windowStart >= MS_PER_SECOND) {
            windowStart = performance.now();
            messages = 0;
        }
        if (++messages > WifiLimits.messagesPerSecond) {
            throw new Error();
        }
        enqueue(async () => {
            if (stage === PeerStage.HELLO) {
                return greet(line);
            }
            if (stage === PeerStage.PAIR) {
                return compare(line);
            }
            const message = await channel.open(line);
            if (!active) {
                return;
            }
            receive(message);
            clearTimeout(deadline);
        });
    });

    peer.on(SocketEvent.ERROR, lost);
    peer.on(SocketEvent.CLOSE, lost);
    peer.on(SocketEvent.DATA, (data) => {
        if (!active) {
            return;
        }
        try {
            read(data.toString());
        } catch {
            lost();
        }
    });

    function hello() {
        try {
            if (active) {
                peer.write(channel.local + '\n');
            }
        } catch {
            lost();
        }
    }

    if (hosting) {
        queueMicrotask(hello);
    }

    return { send, close: lost, confirm: () => approve?.() };
}
