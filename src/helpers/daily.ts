import { MS_PER_DAY } from '@/constants/platform';
import { difficultyLevels, GameMode, Mode, VOID } from '@/interfaces/game';
import { BoardName } from '@/constants/game';
import { BoardId, puzzles } from '@/constants/boards';
import { getStartGame } from '@/helpers/board';
import { squareValue } from '@/helpers/game';
import { restoreGame, startGame } from '@/helpers/session';

const yearDigits = 4;

const partDigits = 2;

const monthEnd = yearDigits + partDigits;

function dateParts(code: string): [number, number, number] {
    return [
        Number(code.slice(0, yearDigits)),
        Number(code.slice(yearDigits, monthEnd)) - 1,
        Number(code.slice(monthEnd)),
    ];
}

const shapes: BoardId[] = [
    BoardName.CLASSIC,
    'diamond',
    BoardName.MINI,
    'cross',
    'octagon',
    'heart',
    'rectangle',
    'butterfly',
    'hexagon',
    'hourglass',
    'circle',
];

const rules = [
    GameMode.STANDARD,
    GameMode.REVERSE,
    GameMode.TERRITORY,
    GameMode.STANDARD,
    GameMode.DOMINATION,
    GameMode.DECAY,
    GameMode.PUZZLE,
] as const;

export function dailyCode(date: Date) {
    return (
        String(date.getFullYear()).padStart(yearDigits, '0') +
        String(date.getMonth() + 1).padStart(partDigits, '0') +
        String(date.getDate()).padStart(partDigits, '0')
    );
}

export function dailyDateLabel(code: string, language: string) {
    return new Intl.DateTimeFormat(language, {
        calendar: 'gregory',
        dateStyle: 'medium',
    }).format(new Date(...dateParts(code)));
}

function dailyBoard(day: number, mode: Mode) {
    if (mode === GameMode.PUZZLE) {
        return BoardName.MINI;
    }

    const id = shapes[day % shapes.length];

    if (mode === GameMode.DOMINATION) {
        const board = getStartGame(id);
        const missingTarget = board.some((column, x) =>
            column.some(
                (field, y) =>
                    field === VOID && squareValue(board, x, y, mode) > 0,
            ),
        );

        if (missingTarget) {
            return BoardName.CLASSIC;
        }
    }

    return id;
}

export function dailySession(code: string, saved?: string) {
    const day = Math.abs(Date.UTC(...dateParts(code)) / MS_PER_DAY);
    const mode = rules[day % rules.length];
    const board = dailyBoard(day, mode);
    const puzzle =
        mode === GameMode.PUZZLE
            ? Math.floor(day / rules.length) % puzzles.length
            : 0;
    const difficulty = difficultyLevels[day % difficultyLevels.length];

    if (saved) {
        const game = restoreGame(saved);

        if (
            !game.local &&
            game.mode === mode &&
            game.boardId === board &&
            game.difficulty === difficulty &&
            game.puzzle === puzzle
        ) {
            return game;
        }
    }

    return startGame(difficulty, undefined, board, mode, puzzle);
}
