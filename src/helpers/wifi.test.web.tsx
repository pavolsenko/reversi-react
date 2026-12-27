import type Tcp from 'react-native-tcp-socket';

import { paint, resize } from '@/helpers/editor';
import { roomKey } from '@/helpers/roomKey';
import { openRoom, WifiState } from '@/helpers/wifi';
import { wifiPeer } from '@/helpers/wifiPeer';
import { VOID, WHITE } from '@/interfaces/game';

const net = jest.requireActual('node:net');

beforeAll(() => {
    globalThis.ArrayBuffer = jest
        .requireActual('node:buffer')
        .Buffer.alloc(1).buffer.constructor;
    Object.defineProperty(globalThis, 'crypto', {
        value: netCrypto,
        configurable: true,
    });
    globalThis.TextEncoder = jest.requireActual('node:util').TextEncoder;
});

const netCrypto = jest.requireActual('node:crypto').webcrypto;

it('authenticates messages and rejects replay across connections', async () => {
    const key = await roomKey({ board: resize(4, 4) }, '10.0.0.1');
    const peer = await roomKey({ code: key.code }, '');
    const host = key.channel();
    const guest = peer.channel();
    host.greet(guest.local);
    guest.greet(host.local);
    const frame = await guest.seal('join');
    await expect(guest.open(frame)).rejects.toThrow();
    expect(await host.open(frame)).toBe('join');
    await expect(host.open(frame)).rejects.toThrow();
    const next = key.channel();
    next.greet(guest.local);
    await expect(next.open(frame)).rejects.toThrow();
});

it('rejects a modified packet even if its framing remains valid', async () => {
    const key = await roomKey({ board: resize(4, 4) }, '10.0.0.1');
    const host = key.channel();
    const guest = (await roomKey({ code: key.code }, '')).channel();
    host.greet(guest.local);
    guest.greet(host.local);
    const frame = await guest.seal('join');
    const changed =
        frame.slice(0, 16) + (frame[16] === 'A' ? 'B' : 'A') + frame.slice(17);
    await expect(host.open(changed)).rejects.toThrow();
});

it('releases the seat when a partial greeting never completes', async () => {
    const key = await roomKey({ board: resize(4, 4) }, '10.0.0.1');
    const socket = new net.Socket();
    const lost = jest.fn();
    jest.useFakeTimers();
    try {
        wifiPeer(socket, key, false, jest.fn(), lost);
        jest.advanceTimersByTime(9000);
        socket.emit('data', 'partial');
        jest.advanceTimersByTime(1000);
        expect(socket.destroyed).toBe(true);
        expect(lost).toHaveBeenCalledTimes(1);
    } finally {
        socket.destroy();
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
        if (check()) return;
        await new Promise((resolve) => setTimeout(resolve, 5));
    }
    throw new Error('Timed out waiting for a peer');
}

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
        await until(() => white?.status === 'waitingPeer');
        const code = white!.code;
        guest = await join((await roomKey({ board }, '192.168.0.10')).code);
        await until(() => black?.status === 'connectionError');
        guest.close();
        guest = await join(code);
        await until(() => black.status === 'connected');
        expect(black!.game?.board).toEqual(board);
        const first = white!.game!.legalMoves[0];
        guest.move(first.x, first.y, 0);
        expect(black!.game?.history).toHaveLength(0);
        host.move(first.x, first.y, 0);
        await until(() => black.game?.history.length === 1);
        guest.close();
        await until(() => white.status === 'disconnected');
        guest = await join(code);
        await until(
            () =>
                white.status === 'connected' &&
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
