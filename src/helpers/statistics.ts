import { MS_PER_SECOND, SECONDS_PER_MINUTE } from '@/constants/platform';
import { GameResult } from '@/constants/game';
import { boardIds, BoardId } from '@/constants/boards';
import type { Session, Statistics } from '@/helpers/session';
import {
    difficultyLevels,
    GameMode,
    Difficulty,
    Mode,
    modes,
} from '@/interfaces/game';

const historyLimit = 20;

interface Match {
    boardId: BoardId;
    mode: Mode;
    level: Difficulty | null;
    local: boolean;
    outcome: keyof Statistics;
    whiteCount: number;
    blackCount: number;
    timeout: boolean;
    duration: number;
}

export interface Career {
    byMode: Partial<Record<Mode, Statistics>>;
    byLevel: Partial<Record<Difficulty, Statistics>>;
    multiplayer: Statistics;
    streak: number;
    longest: number;
    margin: number;
    comeback: number;
    flips: number;
    duration: number;
    games: number;
    recent: Match[];
}

function count(value?: number) {
    return value !== undefined && Number.isSafeInteger(value) && value >= 0
        ? value
        : 0;
}

function totals(raw?: Statistics): Statistics {
    return {
        wins: count(raw?.wins),
        losses: count(raw?.losses),
        draws: count(raw?.draws),
    };
}

function validMatch(match: Match) {
    return (
        match &&
        boardIds.includes(match.boardId) &&
        modes.includes(match.mode) &&
        (match.level === null || difficultyLevels.includes(match.level)) &&
        typeof match.local === 'boolean' &&
        typeof match.timeout === 'boolean' &&
        Object.values(GameResult).includes(match.outcome) &&
        [match.whiteCount, match.blackCount, match.duration].every(
            (n) => count(n) === n,
        )
    );
}

export function readCareer(raw?: Partial<Career>): Career {
    const byMode: Career['byMode'] = {};
    const byLevel: Career['byLevel'] = {};

    for (const mode of modes) {
        const entry = raw?.byMode?.[mode];
        if (entry) {
            byMode[mode] = totals(entry);
        }
    }
    for (const level of difficultyLevels) {
        const entry = raw?.byLevel?.[level];
        if (entry) {
            byLevel[level] = totals(entry);
        }
    }

    return {
        byMode,
        byLevel,
        multiplayer: totals(raw?.multiplayer),
        streak: count(raw?.streak),
        longest: count(raw?.longest),
        margin: count(raw?.margin),
        comeback: count(raw?.comeback),
        flips: count(raw?.flips),
        duration: count(raw?.duration),
        games: count(raw?.games),
        recent: Array.isArray(raw?.recent)
            ? raw.recent.filter(validMatch).slice(0, historyLimit)
            : [],
    };
}

export function recordMatch(game: Session, outcome: keyof Statistics): Career {
    const previous = game.collection.career;
    const { mode, boardId, local, whiteCount, blackCount, duration } = game;
    const level = local || mode === GameMode.PUZZLE ? null : game.medalLevel;
    const timeout = game.timedOut !== null;
    const match = {
        mode,
        boardId,
        level,
        local,
        whiteCount,
        blackCount,
        duration,
        outcome,
        timeout,
    };
    const won = outcome === GameResult.WINS;
    const streak = won ? previous.streak + 1 : 0;

    function increment(entry?: Statistics) {
        const next = totals(entry);
        next[outcome]++;
        return next;
    }

    return {
        byMode: {
            ...previous.byMode,
            [mode]: increment(previous.byMode[mode]),
        },
        byLevel:
            level === null
                ? previous.byLevel
                : {
                      ...previous.byLevel,
                      [level]: increment(previous.byLevel[level]),
                  },
        multiplayer: local
            ? increment(previous.multiplayer)
            : previous.multiplayer,
        streak,
        longest: Math.max(streak, previous.longest),
        margin:
            won && !timeout
                ? Math.max(previous.margin, Math.abs(whiteCount - blackCount))
                : previous.margin,
        comeback:
            won && !timeout
                ? Math.max(previous.comeback, game.deficit)
                : previous.comeback,
        flips: Math.max(previous.flips, game.flips),
        duration: previous.duration + duration,
        games: previous.games + 1,
        recent: [match, ...previous.recent].slice(0, historyLimit),
    };
}

export function computerResults(career: Career) {
    const total = totals();

    for (const entry of Object.values(career.byLevel)) {
        total.wins += entry.wins;
        total.losses += entry.losses;
        total.draws += entry.draws;
    }

    return total;
}

export function formatDuration(ms: number) {
    const seconds = Math.round(ms / MS_PER_SECOND);
    return (
        Math.floor(seconds / SECONDS_PER_MINUTE) +
        ':' +
        String(seconds % SECONDS_PER_MINUTE).padStart(2, '0')
    );
}
