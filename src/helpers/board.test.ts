import { boardIds } from '@/constants/boards';
import {
    getStartGame,
    getValidMovesForPlayer,
    isValidMove,
    parseLayout,
} from '@/helpers/board';
import { BLACK, WHITE } from '@/interfaces/game';

describe('isValidMove', () => {
    it('should return false for occupied square', () => {
        const board = getStartGame();
        expect(isValidMove(board, { x: 3, y: 3 }, BLACK)).toBe(false);
    });

    it('should return true for valid opening move', () => {
        const board = getStartGame();
        expect(isValidMove(board, { x: 2, y: 4 }, WHITE)).toBe(true);
    });

    it('should return false for move not flipping anything', () => {
        const board = getStartGame();
        expect(isValidMove(board, { x: 0, y: 0 }, BLACK)).toBe(false);
    });
});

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

it('validates dimensions and reads rows into columns', () => {
    expect(getStartGame('rectangle')).toHaveLength(10);
    expect(getStartGame('rectangle')[0]).toHaveLength(6);
    expect(() => parseLayout(['####', '###', '####', '####'])).toThrow();
    expect(() => parseLayout(Array(17).fill('####'))).toThrow();
    expect(() => parseLayout(Array(4).fill('###?'))).toThrow();
});

it.each(boardIds)('offers four opening moves per player on %s', (id) => {
    const board = getStartGame(id);
    expect(getValidMovesForPlayer(board, BLACK)).toHaveLength(4);
    expect(getValidMovesForPlayer(board, WHITE)).toHaveLength(4);
});
