import { getValidMovesForPlayer } from '@/helpers/board';
import { BLACK, WHITE, Board, Field, EMPTY, VOID } from '@/interfaces/game';

export const storageKey = 'reversi.boards';

export const brushes = [EMPTY, VOID, WHITE, BLACK] as const;

export const mirrors = ['off', 'horizontal', 'vertical', 'rotation'] as const;

export type Mirror = (typeof mirrors)[number];

export function paint(
    board: Board,
    x: number,
    y: number,
    field: Field,
    mirror: Mirror,
) {
    const next = board.map((column) => column.slice());
    next[x][y] = field;
    const i = mirror === 'horizontal' ? x : board.length - 1 - x;
    const j = mirror === 'vertical' ? y : board[0].length - 1 - y;
    if (mirror !== 'off') next[i][j] = field;
    return next;
}

export function resize(width: number, height: number, source?: Board) {
    const left = Math.floor(width / 2) - 1;
    const top = Math.floor(height / 2) - 1;
    const dx =
        Math.floor((source?.length ?? width) / 2) - Math.floor(width / 2);
    const dy =
        Math.floor((source?.[0].length ?? height) / 2) - Math.floor(height / 2);

    return Array.from({ length: width }, (_, x) =>
        Array.from({ length: height }, (_, y): Field => {
            if (source) return source[x + dx]?.[y + dy] ?? EMPTY;
            if (x < left || x > left + 1 || y < top || y > top + 1)
                return EMPTY;
            return x - left === y - top ? WHITE : BLACK;
        }),
    );
}

export function generate(width: number, height: number, mirror: Mirror) {
    let board = resize(width, height);
    for (let x = 0; x < width; x++) {
        for (let y = 0; y < height; y++) {
            const dx = Math.abs(x - (width - 1) / 2);
            const dy = Math.abs(y - (height - 1) / 2);
            if (dx <= 2 && dy <= 2 && Math.min(dx, dy) <= 1) continue;
            if (Math.random() < (mirror === 'off' ? 0.24 : 0.14))
                board = paint(board, x, y, VOID, mirror);
        }
    }
    if (!board.some((column) => column.includes(VOID))) {
        const x = Math.random() < 0.5 ? 0 : width - 1;
        const y = Math.random() < 0.5 ? 0 : height - 1;
        return paint(board, x, y, VOID, mirror);
    }

    return board;
}

export function opening(board: Board) {
    const white = getValidMovesForPlayer(board, WHITE).length;
    const black = getValidMovesForPlayer(board, BLACK).length;
    return { white, black, valid: white + black > 0 };
}

const alphabet =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

export function encode(board: Board) {
    const fields = board.flat();
    let code = alphabet[board.length] + alphabet[board[0].length];
    for (let i = 0; i < fields.length; i += 3) {
        const value = fields
            .slice(i, i + 3)
            .reduce((sum, f, j) => sum + brushes.indexOf(f) * 4 ** j, 0);
        code += alphabet[value];
    }
    return code;
}

export function decode(code: string) {
    const w = alphabet.indexOf(code[0]);
    const h = alphabet.indexOf(code[1]);
    if (
        w < 4 ||
        w > 16 ||
        h < 4 ||
        h > 16 ||
        code.length !== 2 + Math.ceil((w * h) / 3)
    )
        return null;

    const fields: Field[] = [];
    for (const char of code.slice(2)) {
        const n = alphabet.indexOf(char);
        if (n < 0) return null;
        fields.push(brushes[n % 4], brushes[(n >> 2) % 4], brushes[n >> 4]);
    }
    const board = Array.from({ length: w }, (_, x) =>
        fields.slice(x * h, (x + 1) * h),
    );
    return encode(board) === code && opening(board).valid ? board : null;
}

export function readBoards(raw: string | null): Map<string, Board> {
    const entries: unknown = JSON.parse(raw ?? '[]');
    if (!Array.isArray(entries)) throw new Error();
    const boards = new Map<string, Board>();
    for (const pair of entries) {
        if (
            !Array.isArray(pair) ||
            typeof pair[0] !== 'string' ||
            typeof pair[1] !== 'string'
        )
            throw new Error();
        const board = decode(pair[1]);
        if (!board) throw new Error();
        boards.set(pair[0], board);
    }
    return boards;
}
