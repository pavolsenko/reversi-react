import type Tcp from 'react-native-tcp-socket';

import {
    WifiLimits,
    WifiStatus,
    WifiStatusValue,
    RoomCommand,
    SocketEvent,
} from '@/constants/wifi';
import { Room, roomMove, snapshot, replay, startRoom } from '@/helpers/room';
import { wifiPeer } from '@/helpers/wifiPeer';
import type { RoomKey } from '@/helpers/roomKey';
import { rematchGame, Session } from '@/helpers/session';
import { BLACK, WHITE, Player } from '@/interfaces/game';

export interface WifiState {
    code: string;
    manualCode: string;
    game: Session | null;
    player: Player;
    status: WifiStatusValue;
    ready: boolean;
    digits?: string;
}

const port = 48652;

export function openRoom(
    tcp: typeof Tcp,
    room: Room,
    key: RoomKey,
    notify: (state: WifiState) => void,
) {
    const hosting = 'board' in room;
    const player = hosting ? WHITE : BLACK;
    const opponent = hosting ? BLACK : WHITE;
    const { host, code } = key;
    let client: ReturnType<typeof wifiPeer> | undefined;
    let game = hosting ? startRoom(room.board) : null;
    let server: Tcp.Server | undefined;

    let connected = false;
    let heartbeat: ReturnType<typeof setInterval> | undefined;
    let closed = false;
    let ready = false;
    let otherReady = false;
    let lastSeen = 0;
    let digits: string | undefined;
    let played = false;
    let attempts = 0;
    let windowStart = performance.now();

    function update(status: WifiState['status'] = WifiStatus.CONNECTED) {
        if (!closed) {
            notify({
                code,
                manualCode: key.manualCode,
                game,
                player,
                status,
                ready,
                digits,
            });
        }
    }

    function disconnect() {
        clearInterval(heartbeat);
        client = undefined;
        connected = false;
        ready = false;
        otherReady = false;
        digits = undefined;
        if (hosting && !played) {
            update(WifiStatus.WAITING_PEER);
            return;
        }
        update(game ? WifiStatus.DISCONNECTED : WifiStatus.CONNECTION_ERROR);
    }

    function restart() {
        if (!game || game.turn || !ready || !otherReady) {
            return;
        }
        game = rematchGame(game);
        ready = false;
        otherReady = false;
    }

    function receive(line: string) {
        lastSeen = performance.now();
        if (!connected) {
            if (hosting) {
                if (line !== RoomCommand.JOIN || !game) {
                    throw new Error();
                }
                client?.send(snapshot(game));
            } else {
                game = replay(line);
            }
            digits = undefined;
            connected = true;
            heartbeat = setInterval(checkPeer, WifiLimits.heartbeatMs);
            played = true;
            update();
            return;
        }
        if (line === RoomCommand.PING) {
            return;
        }
        if (!game) {
            throw new Error();
        }
        if (line === RoomCommand.AGAIN && !game.turn && !otherReady) {
            otherReady = true;
            restart();
            update();
            return;
        }
        const match = /^move (\d{1,3}) (\d{1,2}) (\d{1,2})$/.exec(line);
        if (!match) {
            throw new Error();
        }
        const next = roomMove(
            game,
            opponent,
            { x: Number(match[2]), y: Number(match[3]) },
            Number(match[1]),
        );
        if (next === game) {
            throw new Error();
        }
        game = next;
        update();
    }

    function attach(peer: Tcp.Socket) {
        const now = performance.now();
        if (now - windowStart >= WifiLimits.attemptWindowMs) {
            windowStart = now;
            attempts = 0;
        }
        if (closed || client || ++attempts > WifiLimits.attempts) {
            peer.destroy();
            return;
        }
        client = wifiPeer(peer, key, hosting, receive, disconnect, (value) => {
            digits = value;
            update(WifiStatus.VERIFY_PAIR);
        });
    }

    function close() {
        if (closed) {
            return;
        }
        closed = true;
        clearInterval(heartbeat);
        client?.close();
        if (server?.listening) {
            server.close();
        }
    }

    function checkPeer() {
        if (performance.now() - lastSeen > WifiLimits.idleTimeoutMs) {
            client?.close();
        } else {
            client?.send(RoomCommand.PING);
        }
    }

    try {
        if (hosting) {
            server = tcp.createServer(attach);
            server.on(SocketEvent.ERROR, () => {
                update(WifiStatus.CONNECTION_ERROR);
                close();
            });
            server.listen({ host, port, reuseAddress: true }, () => {
                if (closed) {
                    server?.close();
                } else {
                    update(WifiStatus.WAITING_PEER);
                }
            });
        } else {
            const peer = tcp.createConnection(
                { host, port, connectTimeout: WifiLimits.connectTimeoutMs },
                () => undefined,
            );
            attach(peer);
        }
    } catch (error) {
        close();
        throw error;
    }

    function move(x: number, y: number, ply: number) {
        if (!connected || !game || !client) {
            return;
        }
        const next = roomMove(game, player, { x, y }, ply);
        if (next === game) {
            return;
        }
        game = next;
        client?.send(RoomCommand.MOVE + ' ' + ply + ' ' + x + ' ' + y);
        update();
    }

    function rematch() {
        if (!connected || !game || game.turn || ready) {
            return;
        }
        ready = true;
        client?.send(RoomCommand.AGAIN);
        restart();
        update();
    }

    function confirm(value: string) {
        if (!digits || value !== digits) {
            return;
        }
        digits = undefined;
        update(WifiStatus.CONNECTING);
        client?.confirm();
    }
    function reject() {
        if (digits) {
            client?.close();
        }
    }
    return { move, rematch, close, confirm, reject };
}
