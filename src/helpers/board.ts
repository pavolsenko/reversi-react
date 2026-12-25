import { BOARD_SIZE, CORNERS, DIRECTIONS } from '@/constants/game';
import {
    BLACK,
    Board,
    EMPTY,
    Field,
    Move,
    Player,
    WHITE,
} from '@/interfaces/game';

export function getOpponent(player: Player): Player {
    return player === BLACK ? WHITE : BLACK;
}

export function isCorner(move: Move): boolean {
    return CORNERS.some((corner) => corner.x === move.x && corner.y === move.y);
}

export function getStartGame(): Board {
    const board: Board = Array.from({ length: BOARD_SIZE }, () =>
        Array(BOARD_SIZE).fill(EMPTY),
    );

    const middle = BOARD_SIZE / 2;

    board[middle - 1][middle - 1] = WHITE;
    board[middle - 1][middle] = BLACK;
    board[middle][middle - 1] = BLACK;
    board[middle][middle] = WHITE;

    return board;
}

export function countItemsOnBoard(board: Board, player: Player): number {
    return board.reduce(
        (total: number, row: Field[]): number =>
            total +
            row.filter((field: Field): boolean => field === player).length,
        0,
    );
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

        while (x >= 0 && y >= 0 && x < BOARD_SIZE && y < BOARD_SIZE) {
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

    for (let x = 0; x < BOARD_SIZE; x++) {
        for (let y = 0; y < BOARD_SIZE; y++) {
            if (isValidMove(board, { x, y }, player)) {
                moves.push({ x, y });
            }
        }
    }

    return moves;
}
