import type Tcp from 'react-native-tcp-socket';

import { WifiStatus, WifiLimits } from '@/constants/wifi';
import { paint, resize } from '@/helpers/editor';
import { roomInvite, scanInvite } from '@/helpers/room';
import { roomKey } from '@/helpers/roomKey';
import { openRoom, WifiState } from '@/helpers/wifi';
import { VOID, WHITE } from '@/interfaces/game';

const net = jest.requireActual('node:net');

it('leaves no room timers running after a guest connection times out', async () => {
    const host = await roomKey({ board: resize(4, 4) }, '10.0.0.1');
    const room = { code: host.code };
    const key = await roomKey(room, '');
    const socket = new net.Socket();
    const tcp = { createConnection: () => socket } as unknown as typeof Tcp;
    const notify = jest.fn();

    jest.useFakeTimers();
    const guest = openRoom(tcp, room, key, notify);
    try {
        jest.advanceTimersByTime(WifiLimits.connectTimeoutMs);
        expect(notify).toHaveBeenLastCalledWith(
            expect.objectContaining({ status: WifiStatus.CONNECTION_ERROR }),
        );
        expect(jest.getTimerCount()).toBe(0);
    } finally {
        guest.close();
        jest.useRealTimers();
    }
});

function loopback() {
    let port: number;
    const createServer = (accept: (peer: Tcp.Socket) => void) => {
        const server = net.createServer(accept);
        const listen = server.listen.bind(server);
        server.listen = (_: unknown, ready: () => void) =>
            listen(0, '127.0.0.1', () => {
                port = server.address().port;
                ready();
            });
        return server;
    };
    const createConnection = (_: unknown, ready: () => void) =>
        net.createConnection({ host: '127.0.0.1', port }, ready);

    return { createServer, createConnection } as unknown as typeof Tcp;
}

async function until(check: () => boolean) {
    for (let attempt = 0; attempt < 150; attempt++) {
        if (check()) {
            return;
        }
        await new Promise((resolve) => setTimeout(resolve, 5));
    }
    throw new Error('Timed out waiting for a peer');
}

it('checks all five letters before asking both players to compare numbers', async () => {
    const tcp = loopback();
    const board = resize(6, 6);
    const address = '192.168.1.246';
    const room = { board };
    const key = await roomKey(room, address);
    let white: WifiState;
    let black: WifiState;
    const host = openRoom(tcp, room, key, (s) => {
        white = s;
    });
    let guest: ReturnType<typeof openRoom> | undefined;
    async function join(code = key.manualCode) {
        const request = { code };
        const guestKey = await roomKey(request, '192.168.1.8');
        expect(guestKey.host).toBe(address);
        return openRoom(tcp, request, guestKey, (s) => {
            black = s;
        });
    }
    try {
        await until(() => white?.status === WifiStatus.WAITING_PEER);
        const wrong =
            key.manualCode.slice(0, 4) +
            (key.manualCode.endsWith('A') ? 'B' : 'A');
        guest = await join(wrong);
        await until(() => black?.status === WifiStatus.CONNECTION_ERROR);
        expect(white!.status).toBe(WifiStatus.WAITING_PEER);
        guest.close();
        guest = await join();
        await until(
            () =>
                white.status === WifiStatus.VERIFY_PAIR &&
                black?.status === WifiStatus.VERIFY_PAIR,
        );
        expect(white!.digits).toMatch(/^\d{6}$/);
        expect(black!.digits).toBe(white!.digits);
        expect(black!.game).toBeNull();
        host.reject();
        await until(
            () =>
                white.status === WifiStatus.WAITING_PEER &&
                black.status === WifiStatus.CONNECTION_ERROR,
        );
        guest.close();
        guest = await join();
        await until(
            () =>
                white.status === WifiStatus.VERIFY_PAIR &&
                black.status === WifiStatus.VERIFY_PAIR,
        );
        const number = white!.digits!;
        guest.confirm(number);
        expect(white!.status).toBe(WifiStatus.VERIFY_PAIR);
        host.confirm(number);
        await until(
            () =>
                black.status === WifiStatus.CONNECTED &&
                white.status === WifiStatus.CONNECTED,
        );
        expect(black!.game?.board).toEqual(board);
        const move = white!.game!.legalMoves[0];
        host.move(move.x, move.y, 0);
        await until(() => black.game?.history.length === 1);
    } finally {
        guest?.close();
        host.close();
    }
});

it('plays a custom board across TCP, rejoins, and starts a mutual rematch', async () => {
    const tcp = loopback();
    const board = paint(resize(4, 5), 0, 0, VOID, 'rotation');
    let white: WifiState;
    let black: WifiState;
    const key = await roomKey({ board }, '192.168.0.10');
    const host = openRoom(tcp, { board }, key, (s) => {
        white = s;
    });
    let guest: ReturnType<typeof openRoom> | undefined;

    async function join(code: string) {
        return openRoom(tcp, { code }, await roomKey({ code }, ''), (s) => {
            black = s;
        });
    }

    try {
        await until(() => white?.status === WifiStatus.WAITING_PEER);
        const code = scanInvite(roomInvite(white!.code))!;
        guest = await join((await roomKey({ board }, '192.168.0.10')).code);
        await until(() => black?.status === WifiStatus.CONNECTION_ERROR);
        guest.close();
        guest = await join(code);
        await until(() => black.status === WifiStatus.CONNECTED);
        expect(black!.game?.board).toEqual(board);
        const first = white!.game!.legalMoves[0];
        guest.move(first.x, first.y, 0);
        expect(black!.game?.history).toHaveLength(0);
        host.move(first.x, first.y, 0);
        await until(() => black.game?.history.length === 1);
        guest.close();
        await until(() => white.status === WifiStatus.DISCONNECTED);
        guest = await join(code);
        await until(
            () =>
                white.status === WifiStatus.CONNECTED &&
                black.game?.history.length === 1,
        );
        expect(black!.game?.board).toEqual(white!.game?.board);

        for (let i = 1; i < 20 && white!.game?.turn; i++) {
            const current = white!.game!;
            const move = current.legalMoves[0];
            const peer = current.turn === WHITE ? host : guest;
            peer.move(move.x, move.y, i);
            await until(
                () =>
                    white.game?.history.length === i + 1 &&
                    black.game?.history.length === i + 1,
            );
            expect(black!.game?.board).toEqual(white!.game?.board);
        }
        expect(white!.game?.turn).toBeNull();
        host.rematch();
        expect(white!.ready).toBe(true);
        guest.rematch();
        await until(
            () =>
                white.game?.history.length === 0 &&
                black.game?.history.length === 0,
        );
        expect(white!.game?.board).toEqual(board);
    } finally {
        guest?.close();
        host.close();
    }
});
