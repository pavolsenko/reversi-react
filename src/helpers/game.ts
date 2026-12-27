import { SCORING, SEARCH, WEIGHTS, DIRECTIONS } from '@/constants/game';
import { getOpponent, getValidMovesForPlayer } from '@/helpers/board';
import {
    GameMode,
    Mode,
    WHITE,
    BLACK,
    EMPTY,
    VOID,
    Board,
    Difficulty,
    Field,
    Move,
    Player,
} from '@/interfaces/game';

const percentScale = 100;

export function squareValue(board: Board, x: number, y: number, mode: Mode) {
    const dx = Math.min(x, board.length - 1 - x);
    const dy = Math.min(y, board[x].length - 1 - y);

    if (mode === GameMode.DOMINATION) {
        return dx === SCORING.dominationInset && dy === SCORING.dominationInset
            ? 1
            : 0;
    }
    if (mode === GameMode.TERRITORY && (!dx || !dy)) {
        return dx === dy ? SCORING.territoryCorner : SCORING.territoryEdge;
    }

    return 1;
}

export function scores(board: Board, mode: Mode) {
    let whiteCount = 0;
    let blackCount = 0;

    for (const [x, column] of board.entries()) {
        for (const [y, field] of column.entries()) {
            if (field === WHITE) {
                whiteCount += squareValue(board, x, y, mode);
            }
            if (field === BLACK) {
                blackCount += squareValue(board, x, y, mode);
            }
        }
    }

    return { whiteCount, blackCount };
}

function scoreMargin(board: Board, player: Player, mode: Mode) {
    const { whiteCount, blackCount } = scores(board, mode);

    return (whiteCount - blackCount) * (player === WHITE ? 1 : -1);
}

function decay(board: Board) {
    const occupied = board
        .flat()
        .filter((field) => field === WHITE || field === BLACK).length;

    if (occupied % SCORING.decayInterval) {
        return;
    }

    const edge: Move[] = [];

    for (const [x, column] of board.entries()) {
        for (const [y, field] of column.entries()) {
            if (
                field === EMPTY &&
                (!x || !y || x === board.length - 1 || y === column.length - 1)
            ) {
                edge.push({ x, y });
            }
        }
    }

    for (const cell of [edge[0], edge.at(-1)]) {
        if (cell) {
            board[cell.x][cell.y] = VOID;
        }
    }
}

export function applyMoveForPlayer(
    board: Board,
    player: Player,
    move: Move,
    mode: Mode = GameMode.STANDARD,
): Board {
    const newBoard: Board = board.map((row: Field[]): Field[] => row.slice());
    const opponent: Player = getOpponent(player);
    newBoard[move.x][move.y] = player;

    for (const [dx, dy] of DIRECTIONS) {
        let x: number = move.x + dx;
        let y: number = move.y + dy;
        const toFlip: [number, number][] = [];

        while (x >= 0 && y >= 0 && x < board.length && y < board[0].length) {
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

    if (mode === GameMode.DECAY) {
        decay(newBoard);
    }

    return newBoard;
}

export function nextTurn(board: Board, last: Player) {
    const next = getOpponent(last);
    const moves = getValidMovesForPlayer(board, next);

    if (moves.length) {
        return { turn: next, legalMoves: moves };
    }

    const legalMoves = getValidMovesForPlayer(board, last);

    return { turn: legalMoves.length ? last : null, legalMoves };
}

function geometry(board: Board, mode: Mode = GameMode.STANDARD) {
    const playable = (x: number, y: number) =>
        board[x]?.[y] !== undefined && board[x][y] !== VOID;
    const corners: Move[] = [];
    let size = 0;
    const weights = board.map((column, x) =>
        column.map((field, y) => {
            if (field === VOID) {
                return 0;
            }

            size++;
            const neighbors = DIRECTIONS.filter(([dx, dy]) =>
                playable(x + dx, y + dy),
            );
            if (neighbors.every(([dx, dy]) => !playable(x - dx, y - dy))) {
                corners.push({ x, y });

                return WEIGHTS.corner;
            }

            return neighbors.length < DIRECTIONS.length ? WEIGHTS.edge : 1;
        }),
    );

    return { mode, weights, size, corners };
}

function orderMoves(moves: Move[], weights: number[][], reverse: boolean) {
    const direction = reverse ? -1 : 1;

    return moves.sort(
        (a, b) => direction * (weights[b.x][b.y] - weights[a.x][a.y]),
    );
}

const timeout = Symbol('search timeout');

function positionKey(board: Board, player: Player, depth: number) {
    let key = player + depth;

    for (const column of board) {
        for (const field of column) {
            key += field[0];
        }
    }

    return key;
}

export function* searchScore(
    board: Board,
    depth: number,
    alpha: number,
    beta: number,
    player: Player,
    deadline = Infinity,
    table?: Map<string, number>,
    shape = geometry(board),
    reverse = false,
): Generator<void, number> {
    yield;

    if (performance.now() >= deadline) {
        throw timeout;
    }

    const key = table ? positionKey(board, player, depth) : undefined;
    const cached = key && table?.get(key);

    if (typeof cached === 'number') {
        return cached;
    }

    const initialAlpha = alpha;
    const moves = getValidMovesForPlayer(board, player);
    const opponent = getOpponent(player);

    if (!moves.length) {
        if (!getValidMovesForPlayer(board, opponent).length) {
            const margin = scoreMargin(board, player, shape.mode);

            return (
                (Math.sign(margin) * WEIGHTS.win + margin) * (reverse ? -1 : 1)
            );
        }

        return -(yield* searchScore(
            board,
            depth,
            -beta,
            -alpha,
            opponent,
            deadline,
            table,
            shape,
            reverse,
        ));
    }

    if (depth === 0) {
        const value =
            (shape.mode === GameMode.DOMINATION
                ? scoreMargin(board, player, shape.mode) * WEIGHTS.domination +
                  moves.length
                : shape.mode === GameMode.TERRITORY
                  ? scoreMargin(board, player, shape.mode) * WEIGHTS.territory +
                    moves.length
                  : evaluateBoardAdvanced(board, player, moves.length, shape)) *
            (reverse ? -1 : 1);
        if (key) {
            table?.set(key, value);
        }
        return value;
    }

    let best = -Infinity;

    for (const move of orderMoves(moves, shape.weights, reverse)) {
        const child = applyMoveForPlayer(board, player, move, shape.mode);
        best = Math.max(
            best,
            -(yield* searchScore(
                child,
                depth - 1,
                -beta,
                -alpha,
                opponent,
                deadline,
                table,
                shape,
                reverse,
            )),
        );
        alpha = Math.max(alpha, best);

        if (alpha >= beta) {
            break;
        }
    }

    if (key && best > initialAlpha && best < beta) {
        table?.set(key, best);
    }

    return best;
}

export function* searchMoves(
    board: Board,
    player: Player,
    difficulty: Difficulty,
    budgetMs: number = SEARCH.budget,
    legalMoves?: Move[],
    reverse = false,
    mode: Mode = GameMode.STANDARD,
): Generator<void, Move | null> {
    const moves = legalMoves
        ? [...legalMoves]
        : getValidMovesForPlayer(board, player);

    if (moves.length < 2) {
        return moves[0] ?? null;
    }

    if (difficulty === Difficulty.EASY) {
        return moves[Math.floor(Math.random() * moves.length)];
    }

    const deadline = performance.now() + budgetMs;
    const table =
        difficulty === Difficulty.HARD ? new Map<string, number>() : undefined;
    const shape = geometry(board, mode);
    const candidates = orderMoves(moves, shape.weights, reverse).map(
        (move) => ({
            move,
            child: applyMoveForPlayer(board, player, move, shape.mode),
        }),
    );
    let best = candidates[0];
    const maxDepth =
        difficulty === Difficulty.MEDIUM
            ? 1
            : Math.min(
                  SEARCH.depth,
                  board.flat().filter((cell) => cell === EMPTY).length,
              );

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
                    table,
                    shape,
                    reverse,
                ));

                if (value > score) {
                    score = value;
                    winner = candidate;
                }
            }
        } catch (error) {
            if (error !== timeout) {
                throw error;
            }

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
    shape: ReturnType<typeof geometry>,
): number {
    const opponent = getOpponent(player);
    let positional = 0;
    let playerDiscs = 0;
    let opponentDiscs = 0;
    let frontier = 0;

    for (let x = 0; x < board.length; x++) {
        for (let y = 0; y < board[x].length; y++) {
            const field = board[x][y];

            if (field === EMPTY || field === VOID) {
                continue;
            }

            if (
                DIRECTIONS.some(([dx, dy]) => board[x + dx]?.[y + dy] === EMPTY)
            ) {
                frontier += field === player ? -1 : 1;
            }

            if (field === player) {
                positional += shape.weights[x][y];
                playerDiscs++;
            } else {
                positional -= shape.weights[x][y];
                opponentDiscs++;
            }
        }
    }

    for (const { x, y } of shape.corners) {
        if (board[x][y] !== EMPTY) {
            continue;
        }

        for (const [dx, dy] of DIRECTIONS) {
            const field = board[x + dx]?.[y + dy];
            const penalty = dx && dy ? WEIGHTS.x : WEIGHTS.c;

            if (field === player) {
                positional -= penalty;
            }
            if (field === opponent) {
                positional += penalty;
            }
        }
    }

    const totalDiscs = playerDiscs + opponentDiscs;
    const empties = (shape.size - totalDiscs) / shape.size;
    const parity =
        totalDiscs === 0
            ? 0
            : (percentScale * (playerDiscs - opponentDiscs)) / totalDiscs;

    const oppMoves = getValidMovesForPlayer(board, opponent).length;
    const totalMoves = myMoves + oppMoves;
    const mobility =
        totalMoves === 0
            ? 0
            : (percentScale * (myMoves - oppMoves)) / totalMoves;

    const exposure = frontier * empties * WEIGHTS.frontier;
    const score = Math.max(
        -WEIGHTS.scoreLimit,
        Math.min(WEIGHTS.scoreLimit, positional + exposure),
    );

    if (empties <= WEIGHTS.lateThreshold) {
        return (
            score + parity * WEIGHTS.lateParity + mobility * WEIGHTS.mobility
        );
    }

    if (empties <= WEIGHTS.middleThreshold) {
        return (
            score +
            parity * WEIGHTS.middleParity +
            mobility * WEIGHTS.middleMobility
        );
    }

    return score + mobility * WEIGHTS.earlyMobility;
}
