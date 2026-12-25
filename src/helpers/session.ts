import { BOARD_SIZE } from '@/constants/game';
import { getStartGame } from '@/helpers/board';
import { applyMoveForPlayer, nextTurn } from '@/helpers/game';
import {
    BLACK,
    Board,
    Difficulty,
    Move,
    Player,
    WHITE,
} from '@/interfaces/game';

export interface Statistics {
    wins: number;
    losses: number;
    draws: number;
}

function position(board: Board, last: Player) {
    const { turn, legalMoves } = nextTurn(board, last);

    let whiteCount = 0;
    let blackCount = 0;

    for (const column of board) {
        for (const field of column) {
            if (field === WHITE) whiteCount++;
            if (field === BLACK) blackCount++;
        }
    }

    return { board, turn, legalMoves, whiteCount, blackCount };
}

export function startGame(
    difficulty: Difficulty,
    stats: Statistics = { wins: 0, losses: 0, draws: 0 },
) {
    return {
        ...position(getStartGame(), BLACK),
        difficulty,
        stats,
        history: [] as Move[],
        lastComputerMove: null as Move | null,
    };
}

export type Session = ReturnType<typeof startGame>;

export function playMove(game: Session, move: Move): Session {
    const player = game.turn;

    if (
        !player ||
        !game.legalMoves.some((m) => m.x === move.x && m.y === move.y)
    )
        return game;

    const board = applyMoveForPlayer(game.board, player, move);
    const next = position(board, player);
    let stats = game.stats;

    if (!next.turn) {
        const outcome =
            next.whiteCount === next.blackCount
                ? 'draws'
                : next.whiteCount > next.blackCount
                  ? 'wins'
                  : 'losses';
        stats = { ...stats, [outcome]: stats[outcome] + 1 };
    }

    return {
        ...game,
        ...next,
        stats,
        history: [...game.history, move],
        lastComputerMove: player === BLACK ? move : null,
    };
}

export function undoTurn(game: Session) {
    if (!game.turn || !game.history.length) return game;

    let current = startGame(game.difficulty, game.stats);
    let previous = current;

    for (const move of game.history) {
        if (current.turn === WHITE) previous = current;
        current = playMove(current, move);
    }

    return previous;
}

export function serializeGame(game: Session) {
    return JSON.stringify({
        difficulty: game.difficulty,
        stats: game.stats,
        history: game.turn ? game.history : [],
    });
}

export function restoreGame(raw: string | null): Session {
    const saved = raw ? JSON.parse(raw) : null;
    const stats = saved?.stats;
    const validStats =
        stats &&
        [stats.wins, stats.draws, stats.losses].every(
            (n) => Number.isSafeInteger(n) && n >= 0,
        );
    const initial = startGame(Difficulty.EASY, validStats ? stats : undefined);

    if (
        !Array.isArray(saved?.history) ||
        saved.history.length > BOARD_SIZE ** 2 - 4 ||
        ![Difficulty.EASY, Difficulty.MEDIUM, Difficulty.HARD].includes(
            saved.difficulty,
        )
    )
        return initial;

    let game: Session = { ...initial, difficulty: saved.difficulty };

    for (const move of saved.history) {
        if (!move) return initial;

        const next = playMove(game, move);

        if (next === game || !next.turn) return initial;

        game = next;
    }

    return game;
}
