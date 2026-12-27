import { WifiLimits, RoomCommand } from '@/constants/wifi';
import { BoardName } from '@/constants/game';
import { decode, encode } from '@/helpers/editor';
import { playMove, startGame, Session } from '@/helpers/session';
import { GameMode, Board, Difficulty, Move, Player } from '@/interfaces/game';

export const hostCodeLength = 2;

const coordinateRadix = 16;

const moveLength = 2;

const maxOctet = 255;

const privateNetworks = [
    { first: 10, minSecond: 0, maxSecond: maxOctet },
    { first: 192, minSecond: 168, maxSecond: 168 },
    { first: 172, minSecond: 16, maxSecond: 31 },
] as const;

export type Room = { board: Board } | { code: string };

const letters = 'ABCDEFGHJKMNPQRT';

export const roomCodeLength = 5;

const invitePrefix = 'reversi:room:';

export function roomInvite(code: string) {
    return invitePrefix + code;
}

export function scanInvite(value: string) {
    if (!value.startsWith(invitePrefix)) {
        return null;
    }
    const code = value.slice(invitePrefix.length);
    return roomAddress(code) ? code : null;
}

export function shortCode(address: string, random: Uint8Array) {
    const last = Number(address.split('.').at(-1));
    const suffix = Array.from(
        random,
        (byte) => letters[byte % letters.length],
    ).join('');
    return (
        letters[Math.floor(last / letters.length)] +
        letters[last % letters.length] +
        suffix
    );
}

export function isShortCode(code: string) {
    return (
        code.length === roomCodeLength &&
        Array.from(code).every((letter) => letters.includes(letter))
    );
}

export function localHost(address: string, code: string) {
    if (!isShortCode(code) || !privateAddress(address)) {
        throw new Error();
    }
    const last =
        letters.indexOf(code[0]) * letters.length + letters.indexOf(code[1]);
    const host = address.slice(0, address.lastIndexOf('.') + 1) + last;
    if (host === address) {
        throw new Error();
    }
    return host;
}

export function roomAddress(code: string) {
    const match = /^(\d{1,3}(?:\.\d{1,3}){3})-([a-zA-Z0-9_-]{21}[AQgw])$/.exec(
        code,
    );
    if (!match) {
        return null;
    }
    const [host, secret] = match.slice(1);
    return privateAddress(host) ? { host, secret } : null;
}

function privateAddress(host: string) {
    if (!/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) {
        return false;
    }
    const parts = host.split('.');
    if (
        parts.some(
            (part) => Number(part) > maxOctet || String(Number(part)) !== part,
        )
    ) {
        return false;
    }
    const [a, b] = parts.map(Number);
    return privateNetworks.some(
        (network) =>
            a === network.first &&
            b >= network.minSecond &&
            b <= network.maxSecond,
    );
}

export function startRoom(board: Board) {
    return startGame(
        Difficulty.EASY,
        undefined,
        BoardName.CLASSIC,
        GameMode.STANDARD,
        0,
        undefined,
        true,
        board,
    );
}

export function snapshot(game: Session) {
    if (!game.custom) {
        throw new Error();
    }
    return (
        RoomCommand.BOARD +
        ' ' +
        encode(game.custom) +
        ' ' +
        game.history
            .map((m) =>
                (m.x * coordinateRadix + m.y)
                    .toString(coordinateRadix)
                    .padStart(moveLength, '0'),
            )
            .join('')
    );
}

export function replay(message: string) {
    const match = /^board ([\w-]{1,88}) ((?:[0-9a-f]{2}){0,256})$/.exec(
        message,
    );
    const board = match && decode(match[1]);
    if (!board) {
        throw new Error();
    }
    let game = startRoom(board);
    const history = match[2];
    for (let i = 0; i < history.length; i += moveLength) {
        const next = playMove(game, {
            x: parseInt(history[i], coordinateRadix),
            y: parseInt(history[i + 1], coordinateRadix),
        });
        if (next === game) {
            throw new Error();
        }
        game = next;
    }
    return game;
}

export function roomMove(
    game: Session,
    player: Player,
    move: Move,
    ply: number,
) {
    if (game.turn !== player || game.history.length !== ply) {
        return game;
    }
    return playMove(game, move);
}

export function lineReader(receive: (line: string) => void) {
    let pending = '';
    return (chunk: string) => {
        if (chunk.length > WifiLimits.maxChunkLength) {
            throw new Error();
        }
        pending += chunk;
        const lines = pending.split('\n');
        pending = lines.pop() ?? '';
        if (pending.length > WifiLimits.maxLineLength) {
            throw new Error();
        }
        for (const line of lines) {
            if (line.length > WifiLimits.maxLineLength) {
                throw new Error();
            }
            receive(line);
        }
    };
}
