import {
    decode,
    encode,
    generate,
    opening,
    paint,
    resize,
} from '@/helpers/editor';
import { playMove, rematchGame, startGame, undoTurn } from '@/helpers/session';
import { Difficulty, VOID, EMPTY } from '@/interfaces/game';

it('mirrors across each axis and preserves column order in codes', () => {
    const board = resize(6, 9);
    expect(paint(board, 0, 1, VOID, 'horizontal')[0][7]).toBe(VOID);
    const edited = paint(board, 0, 1, VOID, 'vertical');
    expect(edited[5][1]).toBe(VOID);
    expect(board[0][1]).toBe(EMPTY);
    expect(decode(encode(edited))).toEqual(edited);
    expect(decode('invalid')).toBeNull();
    expect(decode(encode(board.map((c) => c.map(() => EMPTY))))).toBeNull();
});

it('generates playable positions at all sizes', () => {
    for (let w = 4; w <= 16; w++) {
        for (let h = 4; h <= 16; h++) {
            const board = generate(w, h, 'rotation');
            expect(board.flat()).toContain(VOID);
            expect(opening(board).valid).toBe(true);
            expect(decode(encode(board))).toEqual(board);
        }
    }
});

it('keeps test matches isolated through undo, completion and rematch', () => {
    const board = resize(4, 5);
    const initial = startGame(
        Difficulty.EASY,
        undefined,
        'classic',
        'standard',
        0,
        undefined,
        true,
        board,
    );
    let game = playMove(initial, initial.legalMoves[0]);
    expect(undoTurn(game).board).toEqual(board);
    while (game.turn) game = playMove(game, game.legalMoves[0]);
    expect(game.collection).toEqual(initial.collection);
    expect(game.stats).toEqual(initial.stats);
    expect(rematchGame(game).board).toEqual(board);
});
