import { getStartGame, isValidMove } from '@/helpers/board';
import {
    playMove,
    canResume,
    rematchGame,
    canAdvance,
    restoreGame,
    serializeGame,
    startGame,
    undoTurn,
} from '@/helpers/session';
import { Difficulty, WHITE } from '@/interfaces/game';

it.each([
    [-1, 0],
    [8, 0],
    [0, -1],
    [0, 8],
    [2.5, 4],
    [2, 4.5],
])('rejects invalid coordinates %i, %i', (x, y) => {
    expect(isValidMove(getStartGame(), { x, y }, WHITE)).toBe(false);
});

it('preserves completed statistics without replaying the result', () => {
    let game = startGame(Difficulty.EASY);

    while (game.turn) game = playMove(game, game.legalMoves[0]);

    const restored = restoreGame(serializeGame(game));

    expect(restored.stats).toEqual({ wins: 1, losses: 0, draws: 0 });
    expect(restored.history).toHaveLength(0);
    expect(undoTurn(game)).toBe(game);
    expect(undoTurn(restored)).toBe(restored);
    expect(restoreGame(serializeGame(restored)).stats).toEqual(restored.stats);
});

it('discards illegal saved moves', () => {
    const saved = JSON.stringify({
        difficulty: Difficulty.EASY,
        history: [
            { x: 2, y: 4 },
            { x: 2, y: 4 },
        ],
    });
    expect(restoreGame(saved).history).toHaveLength(0);
});

it.each([
    { mode: 'missing' },
    { mode: 'endurance', local: true },
    { boardId: 'mini', history: Array(33).fill({ x: 2, y: 4 }) },
    { mode: 'puzzle', boardId: 'mini', puzzle: 999 },
    { mode: 'endurance', history: [null] },
])('rejects invalid saved state %j without losing statistics', (invalid) => {
    const stats = { wins: 4, losses: 1, draws: 2 };
    const raw = JSON.stringify({
        stats,
        difficulty: Difficulty.HARD,
        history: [{ x: 2, y: 4 }],
        ...invalid,
    });
    const restored = restoreGame(raw);

    expect(restored.stats).toEqual(stats);
    expect(canResume(restored)).toBe(false);
    expect(restored.mode).toBe('standard');
});

it('preserves a new endurance round across relaunch and resets after the final win', () => {
    let game = startGame(Difficulty.MEDIUM, undefined, 'classic', 'endurance');

    while (game.turn) game = playMove(game, game.legalMoves[0]);

    expect(canAdvance(game)).toBe(true);
    game = restoreGame(serializeGame(rematchGame(game)));
    expect(canResume(game)).toBe(true);
    expect(game.difficulty).toBe(Difficulty.HARD);

    while (game.turn) game = playMove(game, game.legalMoves[0]);

    expect(canAdvance(game)).toBe(false);
    expect(rematchGame(game).difficulty).toBe(Difficulty.EASY);
    expect(rematchGame(game).stats.wins).toBe(2);
});
