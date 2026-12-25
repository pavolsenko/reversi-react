import {
    BOARD_WEIGHTS,
    C_SQUARES,
    CORNERS,
    DIRECTIONS,
    X_SQUARES,
} from '@/constants/game';
import {
    getOpponent,
    countItemsOnBoard,
    getValidMovesForPlayer,
} from '@/helpers/board';
import {
    EMPTY,
    Board,
    Difficulty,
    Field,
    Move,
    Player,
} from '@/interfaces/game';

export function applyMoveForPlayer(
    board: Board,
    player: Player,
    move: Move,
): Board {
    const newBoard: Board = board.map((row: Field[]): Field[] => row.slice());
    const opponent: Player = getOpponent(player);
    newBoard[move.x][move.y] = player;

    for (const [dx, dy] of DIRECTIONS) {
        let x: number = move.x + dx;
        let y: number = move.y + dy;
        const toFlip: [number, number][] = [];

        while (x >= 0 && y >= 0 && x < 8 && y < 8) {
            const current: Field = newBoard[x][y];
            if (current === opponent) {
                toFlip.push([x, y]);
            } else if (current === player) {
                toFlip.forEach(
                    ([fx, fy]: [number, number]): Player =>
                        (newBoard[fx][fy] = player),
                );
                break;
            } else {
                break;
            }
            x += dx;
            y += dy;
        }
    }

    return newBoard;
}

export function nextPlayer(board: Board, last: Player): Player | null {
    const other = getOpponent(last);
    if (getValidMovesForPlayer(board, other).length) return other;
    return getValidMovesForPlayer(board, last).length ? last : null;
}

function orderMoves(moves: Move[]) {
    return moves.sort(
        (a, b) => BOARD_WEIGHTS[b.x][b.y] - BOARD_WEIGHTS[a.x][a.y],
    );
}

const timeout = Symbol('search timeout');

function finish<T>(search: Generator<void, T>): T {
    let result = search.next();
    while (!result.done) result = search.next();
    return result.value;
}

export function negamax(...args: Parameters<typeof searchScore>) {
    return finish(searchScore(...args));
}

function* searchScore(
    board: Board,
    depth: number,
    alpha: number,
    beta: number,
    player: Player,
    deadline = Infinity,
): Generator<void, number> {
    yield;
    if (performance.now() >= deadline) throw timeout;
    const moves = getValidMovesForPlayer(board, player);
    const opponent = getOpponent(player);
    if (!moves.length) {
        if (!getValidMovesForPlayer(board, opponent).length) {
            const margin =
                countItemsOnBoard(board, player) -
                countItemsOnBoard(board, opponent);
            return Math.sign(margin) * 10000 + margin;
        }
        return -(yield* searchScore(
            board,
            depth,
            -beta,
            -alpha,
            opponent,
            deadline,
        ));
    }
    if (depth === 0) return evaluateBoardAdvanced(board, player, moves.length);
    let best = -Infinity;
    for (const move of orderMoves(moves)) {
        const child = applyMoveForPlayer(board, player, move);
        best = Math.max(
            best,
            -(yield* searchScore(
                child,
                depth - 1,
                -beta,
                -alpha,
                opponent,
                deadline,
            )),
        );
        alpha = Math.max(alpha, best);
        if (alpha >= beta) break;
    }
    return best;
}

export function findBestMoveForPlayer(...args: Parameters<typeof searchMoves>) {
    return finish(searchMoves(...args));
}

export function* searchMoves(
    board: Board,
    player: Player,
    difficulty: Difficulty,
    budgetMs = 200,
): Generator<void, Move | null> {
    const moves = getValidMovesForPlayer(board, player);
    if (moves.length < 2) return moves[0] ?? null;
    if (difficulty === Difficulty.EASY)
        return moves[Math.floor(Math.random() * moves.length)];
    const deadline = performance.now() + budgetMs;
    const candidates = orderMoves(moves).map((move) => ({
        move,
        child: applyMoveForPlayer(board, player, move),
    }));
    let best = candidates[0];
    const maxDepth =
        difficulty === Difficulty.MEDIUM
            ? 1
            : Math.min(8, board.flat().filter((cell) => cell === EMPTY).length);
    for (let depth = 1; depth <= maxDepth; depth++) {
        let score = -Infinity;
        let winner = best;
        try {
            for (const candidate of candidates) {
                const value = -(yield* searchScore(
                    candidate.child,
                    depth - 1,
                    -Infinity,
                    -score,
                    getOpponent(player),
                    deadline,
                ));
                if (value > score) {
                    score = value;
                    winner = candidate;
                }
            }
        } catch (error) {
            if (error !== timeout) throw error;
            break;
        }
        best = winner;
        candidates.splice(candidates.indexOf(best), 1);
        candidates.unshift(best);
    }
    return best.move;
}

function evaluateBoardAdvanced(
    board: Board,
    player: Player,
    myMoves: number,
): number {
    const opponent = getOpponent(player);
    let positional = 0;
    let playerDiscs = 0;
    let opponentDiscs = 0;
    let playerCorners = 0;
    let opponentCorners = 0;

    for (let x = 0; x < 8; x++) {
        for (let y = 0; y < 8; y++) {
            const type = board[x][y];

            if (type === player) {
                positional += BOARD_WEIGHTS[x][y];
                playerDiscs++;
            } else if (type === opponent) {
                positional -= BOARD_WEIGHTS[x][y];
                opponentDiscs++;
            }
        }
    }

    const totalDiscs = playerDiscs + opponentDiscs;
    const empties = 64 - totalDiscs;

    for (const corner of CORNERS) {
        const field = board[corner.x][corner.y];
        if (field === player) playerCorners++;
        else if (field === opponent) opponentCorners++;
    }
    const cornerScore = 100 * (playerCorners - opponentCorners);

    const parity =
        totalDiscs === 0
            ? 0
            : (100 * (playerDiscs - opponentDiscs)) / totalDiscs;

    const oppMoves = getValidMovesForPlayer(board, opponent).length;
    const totalMoves = myMoves + oppMoves;
    const mobility =
        totalMoves === 0 ? 0 : (100 * (myMoves - oppMoves)) / totalMoves;

    let xcScore = 0;
    const earlyMidFactor = empties > 20 ? 1 : 0.4;

    for (const sq of X_SQUARES) {
        const field = board[sq.x][sq.y];
        if (field === player) xcScore -= 150 * earlyMidFactor;
        else if (field === opponent) xcScore += 150 * earlyMidFactor;
    }

    for (const sq of C_SQUARES) {
        const field = board[sq.x][sq.y];
        if (field === player) xcScore -= 60 * earlyMidFactor;
        else if (field === opponent) xcScore += 60 * earlyMidFactor;
    }

    let score = positional + cornerScore * 5 + mobility * 2 + xcScore;

    if (empties <= 16) {
        score += parity * 4;
    } else if (empties <= 32) {
        score += parity * 1.5 + mobility;
    } else {
        score += mobility * 2;
    }

    return score;
}
