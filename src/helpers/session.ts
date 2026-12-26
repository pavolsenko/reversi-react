import { BoardId, boardIds, puzzles } from '@/constants/boards';
import { getStartGame, parseLayout } from '@/helpers/board';
import { Collection, readCollection } from '@/helpers/collection';
import { applyMoveForPlayer, nextTurn, scores } from '@/helpers/game';
import {
    BLACK,
    Mode,
    modes,
    EMPTY,
    Board,
    Difficulty,
    Move,
    Player,
    WHITE,
} from '@/interfaces/game';

export const blitzTime = 60000;

export interface Statistics {
    wins: number;
    losses: number;
    draws: number;
}

function position(board: Board, last: Player, mode: Mode) {
    const { turn, legalMoves } = nextTurn(board, last);

    return { board, turn, legalMoves, ...scores(board, mode) };
}

export function startGame(
    difficulty: Difficulty,
    stats: Statistics = { wins: 0, losses: 0, draws: 0 },
    boardId: BoardId = 'classic',
    rule: Mode | 'multiplayer' = 'standard',
    puzzle = 0,
    collection: Collection = readCollection(),
    local = rule === 'multiplayer',
) {
    const mode: Mode = rule === 'multiplayer' ? 'standard' : rule;

    return {
        ...position(
            mode === 'puzzle'
                ? parseLayout(puzzles[puzzle])
                : getStartGame(boardId),
            BLACK,
            mode,
        ),
        local,
        mode,
        puzzle,
        collection,
        medalLevel: difficulty,
        earnedMedal: null as Difficulty | null,
        remaining: { white: blitzTime, black: blitzTime },
        timedOut: null as Player | null,
        boardId,
        difficulty,
        stats,
        history: [] as Move[],
        lastComputerMove: null as Move | null,
    };
}

export type Session = ReturnType<typeof startGame>;

export function result(game: {
    whiteCount: number;
    blackCount: number;
    mode: Mode;
    timedOut: Player | null;
}) {
    if (game.timedOut) return game.timedOut === WHITE ? 'losses' : 'wins';

    const margin =
        (game.whiteCount - game.blackCount) *
        (game.mode === 'reverse' ? -1 : 1);

    return margin === 0 ? 'draws' : margin > 0 ? 'wins' : 'losses';
}

export function canAdvance(game: Session) {
    return (
        game.mode === 'endurance' &&
        !game.turn &&
        result(game) === 'wins' &&
        game.difficulty < Difficulty.HARD
    );
}

export function rematchGame(game: Session) {
    let difficulty = game.difficulty;

    if (game.mode === 'endurance')
        difficulty = canAdvance(game) ? game.difficulty + 1 : Difficulty.EASY;

    return startGame(
        difficulty,
        game.stats,
        game.boardId,
        game.mode,
        game.puzzle,
        game.collection,
        game.local,
    );
}

export function canResume(game: Session) {
    if (!game.turn) return false;

    return (
        game.history.length > 0 ||
        (game.mode === 'endurance' && game.difficulty > Difficulty.EASY) ||
        (game.mode === 'blitz' && game.remaining.white < blitzTime)
    );
}

function finishGame(game: Session): Session {
    const outcome = result(game);
    const stats = { ...game.stats, [outcome]: game.stats[outcome] + 1 };

    if (game.mode === 'puzzle') return { ...game, stats };

    const { collection, boardId } = game;
    const previous = collection.records[boardId] ?? {
        wins: 0,
        losses: 0,
        draws: 0,
    };
    const record = { ...previous, [outcome]: previous[outcome] + 1 };
    const award =
        outcome === 'wins' &&
        !game.local &&
        game.medalLevel > (previous.medal ?? -1);

    if (award) record.medal = game.medalLevel;

    return {
        ...game,
        stats,
        earnedMedal: award ? game.medalLevel : null,
        collection: {
            ...collection,
            records: { ...collection.records, [boardId]: record },
        },
    };
}

export function tick(game: Session, elapsed: number): Session {
    const player = game.turn;

    if (!player || game.mode !== 'blitz' || elapsed <= 0) return game;

    const remaining = {
        ...game.remaining,
        [player]: Math.max(0, game.remaining[player] - elapsed),
    };

    if (remaining[player]) return { ...game, remaining };

    return finishGame({
        ...game,
        remaining,
        timedOut: player,
        turn: null,
        legalMoves: [],
    });
}

export function playMove(game: Session, move: Move): Session {
    const player = game.turn;

    if (
        !player ||
        !game.legalMoves.some((m) => m.x === move.x && m.y === move.y)
    )
        return game;

    const board = applyMoveForPlayer(game.board, player, move, game.mode);
    const next = position(board, player, game.mode);
    const updated = {
        ...game,
        ...next,
        history: [...game.history, move],
        lastComputerMove: player === BLACK ? move : null,
    };

    return next.turn ? updated : finishGame(updated);
}

export function undoTurn(game: Session) {
    if (!game.turn || !game.history.length) return game;

    let current = startGame(
        game.difficulty,
        game.stats,
        game.boardId,
        game.mode,
        game.puzzle,
        game.collection,
        game.local,
    );
    let previous = current;

    for (const move of game.history) {
        if (current.turn === WHITE || game.local) previous = current;
        current = playMove(current, move);
    }

    return {
        ...previous,
        remaining: game.remaining,
        medalLevel: game.medalLevel,
    };
}

export function serializeGame(game: Session) {
    return JSON.stringify({
        difficulty: game.difficulty,
        collection: game.collection,
        medalLevel: game.medalLevel,
        boardId: game.boardId,
        local: game.local,
        mode: game.turn ? game.mode : 'standard',
        puzzle: game.puzzle,
        remaining: game.turn ? game.remaining : undefined,
        stats: game.stats,
        history: game.turn ? game.history : [],
    });
}

export function restoreGame(raw: string | null): Session {
    if (!raw) return startGame(Difficulty.EASY);

    let saved;

    try {
        saved = JSON.parse(raw);
    } catch {
        return startGame(Difficulty.EASY);
    }

    const stats = saved?.stats;
    const validStats =
        stats &&
        [stats.wins, stats.draws, stats.losses].every(
            (n) => Number.isSafeInteger(n) && n >= 0,
        );
    const boardId = saved?.boardId ?? 'classic';
    const local = saved?.mode === 'multiplayer' || saved?.local === true;
    const mode =
        saved?.mode === 'multiplayer'
            ? 'standard'
            : (saved?.mode ?? 'standard');
    const puzzle = saved?.puzzle ?? 0;
    const collection = readCollection(saved?.collection);
    const fallback = () =>
        startGame(
            Difficulty.EASY,
            validStats ? stats : undefined,
            'classic',
            'standard',
            0,
            collection,
        );

    if (
        !Array.isArray(saved?.history) ||
        !boardIds.includes(boardId) ||
        !modes.includes(mode) ||
        (local && mode === 'endurance') ||
        (mode === 'puzzle' &&
            (!Number.isInteger(puzzle) ||
                !puzzles[puzzle] ||
                boardId !== 'mini')) ||
        ![Difficulty.EASY, Difficulty.MEDIUM, Difficulty.HARD].includes(
            saved.difficulty,
        )
    )
        return fallback();

    const initial = startGame(
        saved.difficulty,
        validStats ? stats : undefined,
        boardId,
        mode,
        mode === 'puzzle' ? puzzle : 0,
        collection,
        local,
    );

    if (
        saved.history.length >
        initial.board.flat().filter((field) => field === EMPTY).length
    )
        return fallback();

    const remaining = saved.remaining;
    const validClock =
        mode === 'blitz' &&
        remaining &&
        [remaining.white, remaining.black].every(
            (n) => Number.isSafeInteger(n) && n > 0 && n <= blitzTime,
        );
    let game: Session = {
        ...initial,
        medalLevel:
            Number.isInteger(saved.medalLevel) &&
            saved.medalLevel >= 0 &&
            saved.medalLevel <= initial.difficulty
                ? saved.medalLevel
                : initial.difficulty,
        remaining: validClock ? remaining : initial.remaining,
    };

    for (const move of saved.history) {
        if (!move) return fallback();

        const next = playMove(game, move);

        if (next === game || !next.turn) return fallback();

        game = next;
    }

    return game;
}
