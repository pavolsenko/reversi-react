import { puzzles } from '@/constants/boards';
import {
    playMove,
    startGame,
    restoreGame,
    serializeGame,
    result,
    tick,
    undoTurn,
} from '@/helpers/session';
import { scores } from '@/helpers/game';
import { Difficulty, WHITE, BLACK, VOID } from '@/interfaces/game';

it.each(puzzles.map((_, id) => id))(
    'offers exactly one winning move in puzzle %i',
    (id) => {
        const game = startGame(
            Difficulty.EASY,
            undefined,
            'mini',
            'puzzle',
            id,
        );
        const results = game.legalMoves.map((move) => {
            let next = playMove(game, move);

            while (next.turn) {
                expect(next.legalMoves).toHaveLength(1);
                next = playMove(next, next.legalMoves[0]);
            }

            return result(next);
        });

        expect(results).toHaveLength(2);
        expect(results.filter((value) => value === 'wins')).toHaveLength(1);
    },
);

it('counts a timeout only once and saves both clocks', () => {
    const game = tick(
        startGame(Difficulty.EASY, undefined, 'classic', 'blitz'),
        1500,
    );
    const next = tick(playMove(game, game.legalMoves[0]), 2200);

    expect(next.remaining).toEqual({ white: 58500, black: 57800 });
    expect(restoreGame(serializeGame(next))).toEqual(next);

    const end = tick(next, 60000);

    expect(end.turn).toBeNull();
    expect(end.timedOut).toBe(BLACK);
    expect(tick(end, 2000).stats.wins).toBe(1);
    expect(result(tick(game, 60000))).toBe('losses');
});

it('reverses scoring and preserves the rules on restore', () => {
    let game = startGame(Difficulty.MEDIUM, undefined, 'classic', 'reverse');

    game = restoreGame(serializeGame(playMove(game, game.legalMoves[0])));
    while (game.turn) game = playMove(game, game.legalMoves[0]);

    expect(game.whiteCount).toBeGreaterThan(game.blackCount);
    expect(game.stats.losses).toBe(1);
    expect(result(game)).toBe('losses');
});

it('undoes a single move in pass and play', () => {
    const game = startGame(
        Difficulty.EASY,
        undefined,
        'classic',
        'multiplayer',
    );
    const black = playMove(game, game.legalMoves[0]);
    const white = playMove(black, black.legalMoves[0]);

    expect(white.turn).toBe(WHITE);
    expect(undoTurn(white)).toEqual(black);
});

it('scores corners, edges, interior squares and marked targets separately', () => {
    const { board } = startGame(Difficulty.EASY);
    board[0][0] = WHITE;
    board[0][4] = BLACK;
    board[2][2] = BLACK;

    expect(scores(board, 'territory')).toEqual({
        whiteCount: 7,
        blackCount: 5,
    });
    expect(scores(board, 'domination')).toEqual({
        whiteCount: 0,
        blackCount: 1,
    });
});

it('replays decay at four moves and reverses it on local undo', () => {
    let game = startGame(
        Difficulty.EASY,
        undefined,
        'classic',
        'decay',
        0,
        undefined,
        true,
    );

    for (let i = 0; i < 3; i++) game = playMove(game, game.legalMoves[0]);

    const next = playMove(game, game.legalMoves[0]);

    expect(game.board.flat()).not.toContain(VOID);
    expect(next.board.flat().filter((cell) => cell === VOID)).toHaveLength(2);
    expect(next.whiteCount + next.blackCount).toBe(8);
    expect(restoreGame(serializeGame(next))).toEqual(next);
    expect(undoTurn(next)).toEqual(game);
});
