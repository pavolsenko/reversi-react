import { decode, encode } from '@/helpers/editor';
import { playMove, startGame, Session } from '@/helpers/session';
import { Board, Difficulty, Move, Player } from '@/interfaces/game';

export type Room = { board: Board } | { code: string };

export function roomAddress(code: string) {
    const match = /^(\d{1,3}(?:\.\d{1,3}){3})-([a-zA-Z0-9_-]{21}[AQgw])$/.exec(
        code,
    );
    if (!match) return null;
    const [host, secret] = match.slice(1);
    const parts = host.split('.');
    if (
        parts.some(
            (part) => Number(part) > 255 || String(Number(part)) !== part,
        )
    )
        return null;
    const [a, b] = parts.map(Number);
    if (
        a !== 10 &&
        !(a === 192 && b === 168) &&
        !(a === 172 && b >= 16 && b <= 31)
    )
        return null;
    return { host, secret };
}

export function startRoom(board: Board) {
    return startGame(
        Difficulty.EASY,
        undefined,
        'classic',
        'standard',
        0,
        undefined,
        true,
        board,
    );
}

export function snapshot(game: Session) {
    if (!game.custom) throw new Error();
    return (
        'board ' +
        encode(game.custom) +
        ' ' +
        game.history
            .map((m) => (m.x * 16 + m.y).toString(16).padStart(2, '0'))
            .join('')
    );
}

export function replay(message: string) {
    const match = /^board ([\w-]{1,88}) ((?:[0-9a-f]{2}){0,256})$/.exec(
        message,
    );
    const board = match && decode(match[1]);
    if (!board) throw new Error();
    let game = startRoom(board);
    const history = match[2];
    for (let i = 0; i < history.length; i += 2) {
        const next = playMove(game, {
            x: parseInt(history[i], 16),
            y: parseInt(history[i + 1], 16),
        });
        if (next === game) throw new Error();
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
    if (game.turn !== player || game.history.length !== ply) return game;
    return playMove(game, move);
}

export function lineReader(receive: (line: string) => void) {
    let pending = '';
    return (chunk: string) => {
        if (chunk.length > 4096) throw new Error();
        pending += chunk;
        const lines = pending.split('\n');
        pending = lines.pop() ?? '';
        if (pending.length > 896) throw new Error();
        for (const line of lines) {
            if (line.length > 896) throw new Error();
            receive(line);
        }
    };
}
