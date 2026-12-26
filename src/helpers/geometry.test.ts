import { boardIds } from '@/constants/boards';
import {
    getValidMovesForPlayer,
    getStartGame,
    isValidMove,
    parseLayout,
} from '@/helpers/board';
import { applyMoveForPlayer } from '@/helpers/game';
import { findBestMoveForPlayer } from '@/test/search';
import {
    playMove,
    restoreGame,
    serializeGame,
    startGame,
    undoTurn,
} from '@/helpers/session';
import { BLACK, EMPTY, Difficulty, VOID, WHITE } from '@/interfaces/game';

it.each(boardIds)('supports full games, search, saves and undo on %s', (id) => {
    const initial = startGame(Difficulty.MEDIUM, undefined, id);

    expect(initial.turn).toBe(WHITE);
    expect(initial.whiteCount).toBe(2);
    expect(initial.blackCount).toBe(2);
    expect(getValidMovesForPlayer(initial.board, BLACK)).toHaveLength(4);
    expect(initial.legalMoves).toHaveLength(4);

    const moved = playMove(initial, initial.legalMoves[0]);

    expect(moved.turn).toBe(BLACK);
    for (const level of [Difficulty.EASY, Difficulty.MEDIUM, Difficulty.HARD]) {
        const reply = findBestMoveForPlayer(moved.board, BLACK, level, 10);

        expect(moved.legalMoves).toContainEqual(reply);
    }

    const replied = playMove(moved, moved.legalMoves[0]);

    expect(restoreGame(serializeGame(replied))).toEqual(replied);
    expect(undoTurn(replied)).toEqual(initial);

    let game = replied;

    while (game.turn) {
        game = playMove(game, game.legalMoves[0]);
    }

    expect(game.whiteCount + game.blackCount).toBe(game.history.length + 4);
    expect(game.stats.wins + game.stats.losses + game.stats.draws).toBe(1);
    expect(game.board.flat().filter((cell) => cell === VOID)).toHaveLength(
        initial.board.flat().filter((cell) => cell === VOID).length,
    );
    expect(restoreGame(serializeGame(game)).stats).toEqual(game.stats);
});

it('restores a grand game past the classic move limit', () => {
    let game = startGame(Difficulty.HARD, undefined, 'grand');

    for (let i = 0; i < 70; i++) game = playMove(game, game.legalMoves[0]);

    expect(game.history).toHaveLength(70);
    expect(restoreGame(serializeGame(game))).toEqual(game);
});

it('restores legacy history on Classic and rejects unknown boards', () => {
    const saved = { difficulty: Difficulty.MEDIUM, history: [{ x: 2, y: 4 }] };

    expect(restoreGame(JSON.stringify(saved))).toMatchObject({
        boardId: 'classic',
        history: saved.history,
    });
    expect(
        restoreGame(JSON.stringify({ ...saved, boardId: 'missing' })).history,
    ).toHaveLength(0);
});

it('stops captures at missing fields while flipping in another direction', () => {
    const board = parseLayout(['WB.B#', '####B', '####W', '#####']);
    const move = { x: 4, y: 0 };

    expect(isValidMove(board, { x: 2, y: 0 }, WHITE)).toBe(false);
    expect(isValidMove(board, move, WHITE)).toBe(true);

    const next = applyMoveForPlayer(board, WHITE, move);

    expect(next[3][0]).toBe(BLACK);
    expect(next[2][0]).toBe(VOID);
    expect(next[4][1]).toBe(WHITE);
    expect(
        isValidMove(
            parseLayout(['WB.B#', '#####', '#####', '#####']),
            move,
            WHITE,
        ),
    ).toBe(false);
});

it('validates dimensions and reads rows into columns', () => {
    expect(getStartGame('rectangle')).toHaveLength(10);
    expect(getStartGame('rectangle')[0]).toHaveLength(6);
    expect(() => parseLayout(['####', '###', '####', '####'])).toThrow();
    expect(() => parseLayout(Array(17).fill('####'))).toThrow();
    expect(() => parseLayout(Array(4).fill('###?'))).toThrow();
});

it.each(boardIds)(
    'reaches every playable square through legal moves on %s',
    (id) => {
        const initial = startGame(Difficulty.EASY, undefined, id);
        const unseen = new Set<string>();
        let seed = 123456;

        initial.board.forEach((column, x) =>
            column.forEach((field, y) => {
                if (field === EMPTY) unseen.add(x + ',' + y);
            }),
        );

        for (let run = 0; run < 100 && unseen.size; run++) {
            let game = initial;

            while (game.turn && unseen.size) {
                seed = (seed * 16807) % 2147483647;
                const move = game.legalMoves[seed % game.legalMoves.length];

                unseen.delete(move.x + ',' + move.y);
                game = playMove(game, move);
            }
        }

        expect([...unseen]).toEqual([]);
    },
);
