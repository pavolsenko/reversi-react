import { getStartGame, isValidMove } from '@/helpers/board';
import {
    playMove,
    restoreGame,
    serializeGame,
    startGame,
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
