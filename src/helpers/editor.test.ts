import { Symmetry, BoardName } from '@/constants/game';
import {
    decode,
    encode,
    generate,
    opening,
    paint,
    readBoards,
    resize,
} from '@/helpers/editor';
import { playMove, rematchGame, startGame, undoTurn } from '@/helpers/session';
import { GameMode, Difficulty, VOID, EMPTY } from '@/interfaces/game';

it('preserves the saved board format and rejects nonzero padding', () => {
    const board = paint(resize(4, 4), 0, 0, VOID, Symmetry.OFF);
    const savedCode = 'EEBgDLAA';

    expect(encode(board)).toBe(savedCode);
    expect(decode(savedCode)).toEqual(board);
    expect(decode('EEBgDLAE')).toBeNull();
});

it('mirrors across each axis and preserves column order in codes', () => {
    const board = resize(6, 9);
    expect(paint(board, 0, 1, VOID, Symmetry.HORIZONTAL)[0][7]).toBe(VOID);
    const edited = paint(board, 0, 1, VOID, Symmetry.VERTICAL);
    expect(edited[5][1]).toBe(VOID);
    expect(board[0][1]).toBe(EMPTY);
    expect(decode(encode(edited))).toEqual(edited);
    expect(decode('invalid')).toBeNull();
    expect(decode(encode(board.map((c) => c.map(() => EMPTY))))).toBeNull();
});

it('generates playable positions at all sizes', () => {
    for (let w = 4; w <= 16; w++) {
        for (let h = 4; h <= 16; h++) {
            const board = generate(w, h, Symmetry.ROTATION);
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
        BoardName.CLASSIC,
        GameMode.STANDARD,
        0,
        undefined,
        true,
        board,
    );
    let game = playMove(initial, initial.legalMoves[0]);
    expect(undoTurn(game).board).toEqual(board);
    while (game.turn) {
        game = playMove(game, game.legalMoves[0]);
    }
    expect(game.collection).toEqual(initial.collection);
    expect(game.stats).toEqual(initial.stats);
    expect(rematchGame(game).board).toEqual(board);
});

it('rejects corrupt saved boards and unknown field codes', () => {
    expect(decode('EEBgDL!A')).toBeNull();
    for (const raw of [
        '{}',
        '[null]',
        '[[1,"abc"]]',
        '[["name",null]]',
        '[["name","invalid"]]',
    ]) {
        expect(() => readBoards(raw)).toThrow();
    }
});

it('keeps an asymmetric opening centered on expansion and cropping', () => {
    const board = paint(resize(6, 6), 0, 1, VOID, Symmetry.OFF);
    const expanded = resize(8, 10, board);
    expect(expanded[0][0]).toBe(EMPTY);
    expect(expanded[1][3]).toBe(VOID);
    expect(resize(6, 6, expanded)).toEqual(board);
    expect(opening(generate(8, 8, Symmetry.OFF)).valid).toBe(true);
});

it.each([0, 0.99])(
    'forces a corner hole when the random layout is solid at %f',
    (corner) => {
        const random = jest.spyOn(Math, 'random').mockReturnValue(0.99);
        try {
            const size = 4;
            for (let i = 0; i < 4; i++) {
                random.mockReturnValueOnce(0.99);
            }
            random.mockReturnValueOnce(corner).mockReturnValueOnce(corner);
            const board = generate(size, size, Symmetry.OFF);
            const index = corner === 0 ? 0 : size - 1;
            expect(board[index][index]).toBe(VOID);
            expect(board.flat().filter((field) => field === VOID)).toHaveLength(
                1,
            );
        } finally {
            random.mockRestore();
        }
    },
);
