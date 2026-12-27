import type Tcp from 'react-native-tcp-socket';

import { Room, roomMove, snapshot, replay, startRoom } from '@/helpers/room';
import { wifiPeer } from '@/helpers/wifiPeer';
import type { RoomKey } from '@/helpers/roomKey';
import { rematchGame, Session } from '@/helpers/session';
import { BLACK, WHITE, Player } from '@/interfaces/game';

export interface WifiState {
    code: string;
    game: Session | null;
    player: Player;
    status:
        | 'waitingPeer'
        | 'connecting'
        | 'connected'
        | 'disconnected'
        | 'connectionError';
    ready: boolean;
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
    let closed = false;
    let ready = false;
    let otherReady = false;
    let lastSeen = 0;
    let played = false;
    let attempts = 0;
    let windowStart = performance.now();

    function update(status: WifiState['status'] = 'connected') {
        if (!closed) notify({ code, game, player, status, ready });
    }

    function disconnect() {
        client = undefined;
        connected = false;
        ready = false;
        otherReady = false;
        if (hosting && !played) return;
        update(game ? 'disconnected' : 'connectionError');
    }

    function restart() {
        if (!game || game.turn || !ready || !otherReady) return;
        game = rematchGame(game);
        ready = false;
        otherReady = false;
    }

    function receive(line: string) {
        lastSeen = performance.now();
        if (!connected) {
            if (hosting) {
                if (line !== 'join' || !game) throw new Error();
                client?.send(snapshot(game));
            } else game = replay(line);
            connected = true;
            played = true;
            update();
            return;
        }
        if (line === 'ping') return;
        if (!game) throw new Error();
        if (line === 'again' && !game.turn && !otherReady) {
            otherReady = true;
            restart();
            update();
            return;
        }
        const match = /^move (\d{1,3}) (\d{1,2}) (\d{1,2})$/.exec(line);
        if (!match) throw new Error();
        const next = roomMove(
            game,
            opponent,
            { x: Number(match[2]), y: Number(match[3]) },
            Number(match[1]),
        );
        if (next === game) throw new Error();
        game = next;
        update();
    }

    function attach(peer: Tcp.Socket) {
        const now = performance.now();
        if (now - windowStart >= 10000) {
            windowStart = now;
            attempts = 0;
        }
        if (closed || client || ++attempts > 8) {
            peer.destroy();
            return;
        }
        client = wifiPeer(peer, key, hosting, receive, disconnect);
    }

    function close() {
        if (closed) return;
        closed = true;
        clearInterval(timer);
        client?.close();
        if (server?.listening) server.close();
    }

    const timer = setInterval(() => {
        if (!connected) return;
        if (performance.now() - lastSeen > 20000) client?.close();
        else client?.send('ping');
    }, 4000);

    try {
        if (hosting) {
            server = tcp.createServer(attach);
            server.on('error', () => {
                update('connectionError');
                close();
            });
            server.listen({ host, port, reuseAddress: true }, () => {
                if (closed) server?.close();
                else update('waitingPeer');
            });
        } else {
            const peer = tcp.createConnection(
                { host, port, connectTimeout: 10000 },
                () => undefined,
            );
            attach(peer);
        }
    } catch (error) {
        close();
        throw error;
    }

    function move(x: number, y: number, ply: number) {
        if (!connected || !game || !client) return;
        const next = roomMove(game, player, { x, y }, ply);
        if (next === game) return;
        game = next;
        client?.send('move ' + ply + ' ' + x + ' ' + y);
        update();
    }

    function rematch() {
        if (!connected || !game || game.turn || ready) return;
        ready = true;
        client?.send('again');
        restart();
        update();
    }

    return { move, rematch, close };
}
