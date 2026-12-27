import { BoardId, puzzles } from '@/constants/boards';
import { restoreGame, startGame } from '@/helpers/session';

const shapes: BoardId[] = [
    'classic',
    'diamond',
    'mini',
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
    'standard',
    'reverse',
    'territory',
    'standard',
    'domination',
    'decay',
    'puzzle',
] as const;

export function dailyCode(date: Date) {
    return (
        String(date.getFullYear()).padStart(4, '0') +
        String(date.getMonth() + 1).padStart(2, '0') +
        String(date.getDate()).padStart(2, '0')
    );
}

export function dailyDateLabel(code: string, language: string) {
    return new Intl.DateTimeFormat(language, {
        calendar: 'gregory',
        dateStyle: 'medium',
    }).format(
        new Date(
            Number(code.slice(0, 4)),
            Number(code.slice(4, 6)) - 1,
            Number(code.slice(6, 8)),
        ),
    );
}

export function dailySession(code: string, saved?: string) {
    const day = Math.abs(
        Date.UTC(
            Number(code.slice(0, -4)),
            Number(code.slice(-4, -2)) - 1,
            Number(code.slice(-2)),
        ) / 86400000,
    );
    const mode = rules[day % rules.length];
    const board = mode === 'puzzle' ? 'mini' : shapes[day % shapes.length];
    const puzzle = mode === 'puzzle' ? Math.floor(day / 7) % puzzles.length : 0;
    const difficulty = day % 3;

    if (saved) {
        const game = restoreGame(saved);

        if (
            !game.local &&
            game.mode === mode &&
            game.boardId === board &&
            game.difficulty === difficulty &&
            game.puzzle === puzzle
        )
            return game;
    }

    return startGame(difficulty, undefined, board, mode, puzzle);
}
