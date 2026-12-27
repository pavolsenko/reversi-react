import {
    LEGACY_MULTIPLAYER_MODE,
    BLITZ,
    BoardName,
    GameResult,
} from '@/constants/game';
import { BoardId, boardIds, puzzles } from '@/constants/boards';
import { countFlips, getStartGame, parseLayout } from '@/helpers/board';
import { Collection, readCollection } from '@/helpers/collection';
import { recordMatch } from '@/helpers/statistics';
import { applyMoveForPlayer, nextTurn, scores } from '@/helpers/game';
import {
    difficultyLevels,
    GameMode,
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

export const blitzTime: number = BLITZ.durationMs;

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
    boardId: BoardId = BoardName.CLASSIC,
    rule: Mode | typeof LEGACY_MULTIPLAYER_MODE = GameMode.STANDARD,
    puzzle = 0,
    collection: Collection = readCollection(),
    local = rule === LEGACY_MULTIPLAYER_MODE,
    custom?: Board,
) {
    const mode: Mode =
        rule === LEGACY_MULTIPLAYER_MODE ? GameMode.STANDARD : rule;

    return {
        ...position(
            custom ??
                (mode === GameMode.PUZZLE
                    ? parseLayout(puzzles[puzzle])
                    : getStartGame(boardId)),
            BLACK,
            mode,
        ),
        custom,
        local,
        mode,
        duration: 0,
        deficit: 0,
        flips: 0,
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
    if (game.timedOut) {
        return game.timedOut === WHITE ? GameResult.LOSSES : GameResult.WINS;
    }

    const margin =
        (game.whiteCount - game.blackCount) *
        (game.mode === GameMode.REVERSE ? -1 : 1);

    return margin === 0
        ? GameResult.DRAWS
        : margin > 0
          ? GameResult.WINS
          : GameResult.LOSSES;
}

export function canAdvance(game: Session) {
    return (
        game.mode === GameMode.ENDURANCE &&
        !game.turn &&
        result(game) === GameResult.WINS &&
        game.difficulty < Difficulty.HARD
    );
}

export function rematchGame(game: Session) {
    let difficulty = game.difficulty;

    if (game.mode === GameMode.ENDURANCE) {
        difficulty = canAdvance(game) ? game.difficulty + 1 : Difficulty.EASY;
    }

    return startGame(
        difficulty,
        game.stats,
        game.boardId,
        game.mode,
        game.puzzle,
        game.collection,
        game.local,
        game.custom,
    );
}

export function canResume(game: Session) {
    if (!game.turn) {
        return false;
    }

    return (
        game.history.length > 0 ||
        (game.mode === GameMode.ENDURANCE &&
            game.difficulty > Difficulty.EASY) ||
        (game.mode === GameMode.BLITZ && game.remaining.white < blitzTime)
    );
}

function finishGame(game: Session): Session {
    if (game.custom) {
        return game;
    }

    const outcome = result(game);
    const stats = { ...game.stats, [outcome]: game.stats[outcome] + 1 };

    const collection = {
        ...game.collection,
        career: recordMatch(game, outcome),
    };
    if (game.mode === GameMode.PUZZLE) {
        return { ...game, stats, collection };
    }

    const boardId = game.boardId;
    const previous = collection.records[boardId] ?? {
        wins: 0,
        losses: 0,
        draws: 0,
    };
    const record = { ...previous, [outcome]: previous[outcome] + 1 };
    const award =
        outcome === GameResult.WINS &&
        !game.local &&
        game.medalLevel > (previous.medal ?? -1);

    if (award) {
        record.medal = game.medalLevel;
    }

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

    if (!player || elapsed <= 0) {
        return game;
    }
    if (game.mode !== GameMode.BLITZ) {
        return { ...game, duration: game.duration + elapsed };
    }

    const duration = game.duration + Math.min(elapsed, game.remaining[player]);

    const remaining = {
        ...game.remaining,
        [player]: Math.max(0, game.remaining[player] - elapsed),
    };

    if (remaining[player]) {
        return { ...game, duration, remaining };
    }

    return finishGame({
        ...game,
        remaining,
        duration,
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
    ) {
        return game;
    }

    const board = applyMoveForPlayer(game.board, player, move, game.mode);
    const next = position(board, player, game.mode);
    const deficit =
        (game.blackCount - game.whiteCount) *
        (game.mode === GameMode.REVERSE ? -1 : 1);
    const flips = player === WHITE ? countFlips(game.board, board) : 0;

    const updated = {
        ...game,
        ...next,
        deficit: Math.max(game.deficit, deficit),
        flips: Math.max(game.flips, flips),
        history: [...game.history, move],
        lastComputerMove: player === BLACK ? move : game.lastComputerMove,
    };

    return next.turn ? updated : finishGame(updated);
}

export function undoTurn(game: Session) {
    if (!game.turn || !game.history.length) {
        return game;
    }

    let current = startGame(
        game.difficulty,
        game.stats,
        game.boardId,
        game.mode,
        game.puzzle,
        game.collection,
        game.local,
        game.custom,
    );
    let previous = current;

    for (const move of game.history) {
        if (current.turn === WHITE || game.local) {
            previous = current;
        }
        current = playMove(current, move);
    }

    return {
        ...previous,
        duration: game.duration,
        remaining: game.remaining,
        medalLevel: game.medalLevel,
    };
}

export function serializeGame(game: Session) {
    return JSON.stringify({
        difficulty: game.difficulty,
        collection: game.collection,
        duration: game.turn ? game.duration : 0,
        medalLevel: game.medalLevel,
        boardId: game.boardId,
        local: game.local,
        mode: game.turn ? game.mode : GameMode.STANDARD,
        puzzle: game.puzzle,
        remaining: game.turn ? game.remaining : undefined,
        stats: game.stats,
        history: game.turn ? game.history : [],
    });
}

export function restoreGame(raw: string | null): Session {
    if (!raw) {
        return startGame(Difficulty.EASY);
    }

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
    const boardId = saved?.boardId ?? BoardName.CLASSIC;
    const local =
        saved?.mode === LEGACY_MULTIPLAYER_MODE || saved?.local === true;
    const mode =
        saved?.mode === LEGACY_MULTIPLAYER_MODE
            ? GameMode.STANDARD
            : (saved?.mode ?? GameMode.STANDARD);
    const puzzle = saved?.puzzle ?? 0;
    const collection = readCollection(saved?.collection);
    const fallback = () =>
        startGame(
            Difficulty.EASY,
            validStats ? stats : undefined,
            BoardName.CLASSIC,
            GameMode.STANDARD,
            0,
            collection,
        );

    if (
        !Array.isArray(saved?.history) ||
        !boardIds.includes(boardId) ||
        !modes.includes(mode) ||
        (local && mode === GameMode.ENDURANCE) ||
        (mode === GameMode.PUZZLE &&
            (!Number.isInteger(puzzle) ||
                !puzzles[puzzle] ||
                boardId !== BoardName.MINI)) ||
        !difficultyLevels.includes(saved.difficulty)
    ) {
        return fallback();
    }

    const initial = startGame(
        saved.difficulty,
        validStats ? stats : undefined,
        boardId,
        mode,
        mode === GameMode.PUZZLE ? puzzle : 0,
        collection,
        local,
    );

    if (
        saved.history.length >
        initial.board.flat().filter((field) => field === EMPTY).length
    ) {
        return fallback();
    }

    const remaining = saved.remaining;
    const validClock =
        mode === GameMode.BLITZ &&
        remaining &&
        [remaining.white, remaining.black].every(
            (n) => Number.isSafeInteger(n) && n > 0 && n <= blitzTime,
        );
    let game: Session = {
        ...initial,
        duration:
            Number.isSafeInteger(saved.duration) && saved.duration > 0
                ? saved.duration
                : 0,
        medalLevel:
            Number.isInteger(saved.medalLevel) &&
            saved.medalLevel >= 0 &&
            saved.medalLevel <= initial.difficulty
                ? saved.medalLevel
                : initial.difficulty,
        remaining: validClock ? remaining : initial.remaining,
    };

    for (const move of saved.history) {
        if (!move) {
            return fallback();
        }

        const next = playMove(game, move);

        if (next === game || !next.turn) {
            return fallback();
        }

        game = next;
    }

    return game;
}
