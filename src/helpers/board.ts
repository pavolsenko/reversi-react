import { boards, BoardId } from '@/constants/boards';
import { DIRECTIONS } from '@/constants/game';
import {
    BLACK,
    Board,
    EMPTY,
    Field,
    Move,
    Player,
    WHITE,
    VOID,
} from '@/interfaces/game';

export function getOpponent(player: Player): Player {
    return player === BLACK ? WHITE : BLACK;
}

export function parseLayout(layout: readonly string[]): Board {
    const width = layout[0]?.length;

    if (
        !width ||
        width < 4 ||
        width > 16 ||
        layout.length < 4 ||
        layout.length > 16 ||
        layout.some((row) => row.length !== width || /[^.#WB]/.test(row))
    )
        throw new Error('Invalid board layout');

    const fields: Record<string, Field> = {
        '.': VOID,
        '#': EMPTY,
        W: WHITE,
        B: BLACK,
    };

    return Array.from({ length: width }, (_, x) =>
        layout.map((row) => fields[row[x]]),
    );
}

export function getStartGame(id: BoardId = 'classic'): Board {
    return parseLayout(boards[id].layout);
}

export function isValidMove(board: Board, move: Move, player: Player): boolean {
    if (
        !Number.isInteger(move.x) ||
        !Number.isInteger(move.y) ||
        board[move.x]?.[move.y] !== EMPTY
    ) {
        return false;
    }

    const opponent = getOpponent(player);

    for (const [dx, dy] of DIRECTIONS) {
        let x: number = move.x + dx;
        let y: number = move.y + dy;
        let seenOpponent: boolean = false;

        while (x >= 0 && y >= 0 && x < board.length && y < board[0].length) {
            const current = board[x][y];

            if (current === opponent) {
                seenOpponent = true;
            } else if (current === player && seenOpponent) {
                return true;
            } else {
                break;
            }

            x += dx;
            y += dy;
        }
    }

    return false;
}

export function getValidMovesForPlayer(board: Board, player: Player): Move[] {
    const moves: Move[] = [];

    for (let x = 0; x < board.length; x++) {
        for (let y = 0; y < board[0].length; y++) {
            if (isValidMove(board, { x, y }, player)) {
                moves.push({ x, y });
            }
        }
    }

    return moves;
}

export function countFlips(before: Board, after: Board) {
    let flips = 0;

    for (const [x, column] of before.entries()) {
        for (const [y, field] of column.entries()) {
            if (field === BLACK && after[x][y] === WHITE) flips++;
        }
    }

    return flips;
}

export function randomIndex(items: readonly unknown[]) {
    return Math.floor(Math.random() * items.length);
}
