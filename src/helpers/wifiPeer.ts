import type Tcp from 'react-native-tcp-socket';

import { lineReader } from '@/helpers/room';
import type { RoomKey } from '@/helpers/roomKey';

export function wifiPeer(
    peer: Tcp.Socket,
    key: RoomKey,
    hosting: boolean,
    receive: (message: string) => void,
    disconnect: () => void,
) {
    const channel = key.channel();
    let greeted = false;
    let queue = Promise.resolve();
    let pending = 0;
    let messages = 0;
    let windowStart = performance.now();
    let active = true;
    const deadline = setTimeout(lost, 10000);

    function lost() {
        if (!active) return;
        active = false;
        clearTimeout(deadline);
        peer.destroy();
        disconnect();
    }

    function enqueue(work: () => Promise<void>) {
        if (++pending > 12) {
            lost();
            return;
        }
        queue = queue
            .then(async () => {
                if (active) await work();
                pending--;
            })
            .catch(lost);
    }

    const send = (message: string) =>
        enqueue(async () => {
            const frame = await channel.seal(message);
            if (active) peer.write(frame + '\n');
        });

    const read = lineReader((line) => {
        if (!active) return;
        if (performance.now() - windowStart >= 1000) {
            windowStart = performance.now();
            messages = 0;
        }
        if (++messages > 16) throw new Error();
        if (!greeted) {
            channel.greet(line);
            greeted = true;
            if (!hosting) send('join');
            return;
        }
        enqueue(async () => {
            const message = await channel.open(line);
            if (!active) return;
            receive(message);
            clearTimeout(deadline);
        });
    });

    peer.on('error', lost);
    peer.on('close', lost);
    peer.on('data', (data) => {
        if (!active) return;
        try {
            read(data.toString());
        } catch {
            lost();
        }
    });

    function hello() {
        try {
            if (active) peer.write(channel.local + '\n');
        } catch {
            lost();
        }
    }

    if (hosting) queueMicrotask(hello);
    else peer.once('connect', hello);

    return { send, close: lost };
}
