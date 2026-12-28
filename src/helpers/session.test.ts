import {
    BoardName,
    GameResult,
    LEGACY_MULTIPLAYER_MODE,
} from '@/constants/game';
import { boardIds, puzzles } from '@/constants/boards';
import {
    playMove,
    canResume,
    result,
    tick,
    rematchGame,
    canAdvance,
    restoreGame,
    serializeGame,
    startGame,
    undoTurn,
} from '@/helpers/session';
import {
    GameMode,
    Difficulty,
    WHITE,
    BLACK,
    EMPTY,
    VOID,
} from '@/interfaces/game';

it('keeps the computer marker until its next move, including a forced pass', () => {
    let game = startGame(Difficulty.EASY);
    let passed = false;
    expect(game.lastComputerMove).toBeNull();

    while (game.turn) {
        const previous = game;
        const move =
            game.legalMoves[
                game.turn === WHITE ? game.legalMoves.length - 1 : 0
            ];
        game = playMove(game, move);

        if (previous.turn === BLACK) {
            expect(game.lastComputerMove).toEqual(move);
        } else {
            expect(game.lastComputerMove).toEqual(previous.lastComputerMove);
            if (game.turn === WHITE) {
                passed = true;
                expect(
                    restoreGame(serializeGame(game)).lastComputerMove,
                ).toEqual(previous.lastComputerMove);
                expect(undoTurn(game).lastComputerMove).toEqual(
                    previous.lastComputerMove,
                );
            }
        }
    }

    expect(passed).toBe(true);
});

it('preserves completed statistics without replaying the result', () => {
    let game = startGame(Difficulty.EASY);

    while (game.turn) {
        game = playMove(game, game.legalMoves[0]);
    }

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
    { mode: GameMode.ENDURANCE, local: true },
    { boardId: BoardName.MINI, history: Array(33).fill({ x: 2, y: 4 }) },
    { mode: GameMode.PUZZLE, boardId: BoardName.MINI, puzzle: 999 },
    { mode: GameMode.ENDURANCE, history: [null] },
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
    expect(restored.mode).toBe(GameMode.STANDARD);
});

it('preserves a new endurance round across relaunch and resets after the final win', () => {
    let game = startGame(
        Difficulty.MEDIUM,
        undefined,
        BoardName.CLASSIC,
        GameMode.ENDURANCE,
    );

    while (game.turn) {
        game = playMove(game, game.legalMoves[0]);
    }

    expect(canAdvance(game)).toBe(true);
    game = restoreGame(serializeGame(rematchGame(game)));
    expect(canResume(game)).toBe(true);
    expect(game.difficulty).toBe(Difficulty.HARD);

    while (game.turn) {
        game = playMove(game, game.legalMoves[0]);
    }

    expect(canAdvance(game)).toBe(false);
    expect(rematchGame(game).difficulty).toBe(Difficulty.EASY);
    expect(rematchGame(game).stats.wins).toBe(2);
});

it.each(boardIds)('supports full games, saves and undo on %s', (id) => {
    const initial = startGame(Difficulty.MEDIUM, undefined, id);

    expect(initial.turn).toBe(WHITE);
    expect(initial.whiteCount).toBe(2);
    expect(initial.blackCount).toBe(2);
    expect(initial.legalMoves).toHaveLength(4);

    const moved = playMove(initial, initial.legalMoves[0]);

    expect(moved.turn).toBe(BLACK);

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

    for (let i = 0; i < 70; i++) {
        game = playMove(game, game.legalMoves[0]);
    }

    expect(game.history).toHaveLength(70);
    expect(restoreGame(serializeGame(game))).toEqual(game);
});

it('restores legacy history on Classic and rejects unknown boards', () => {
    const saved = { difficulty: Difficulty.MEDIUM, history: [{ x: 2, y: 4 }] };

    expect(restoreGame(JSON.stringify(saved))).toMatchObject({
        boardId: BoardName.CLASSIC,
        history: saved.history,
    });
    expect(
        restoreGame(JSON.stringify({ ...saved, boardId: 'missing' })).history,
    ).toHaveLength(0);
});

it.each(boardIds)(
    'reaches every playable square through legal moves on %s',
    (id) => {
        const initial = startGame(Difficulty.EASY, undefined, id);
        const unseen = new Set<string>();
        let seed = 123456;

        initial.board.forEach((column, x) =>
            column.forEach((field, y) => {
                if (field === EMPTY) {
                    unseen.add(x + ',' + y);
                }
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

it.each(puzzles.map((_, id) => id))(
    'offers exactly one winning move in puzzle %i',
    (id) => {
        const game = startGame(
            Difficulty.EASY,
            undefined,
            BoardName.MINI,
            GameMode.PUZZLE,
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
        expect(
            results.filter((value) => value === GameResult.WINS),
        ).toHaveLength(1);
    },
);

it('counts a timeout only once and saves both clocks', () => {
    const game = tick(
        startGame(
            Difficulty.EASY,
            undefined,
            BoardName.CLASSIC,
            GameMode.BLITZ,
        ),
        1500,
    );
    const next = tick(playMove(game, game.legalMoves[0]), 2200);

    expect(next.remaining).toEqual({ white: 58500, black: 57800 });
    expect(restoreGame(serializeGame(next))).toEqual(next);

    const end = tick(next, 60000);

    expect(end.turn).toBeNull();
    expect(end.timedOut).toBe(BLACK);
    expect(tick(end, 2000).stats.wins).toBe(1);
    expect(result(tick(game, 60000))).toBe(GameResult.LOSSES);
});

it('reverses scoring and preserves the rules on restore', () => {
    let game = startGame(
        Difficulty.MEDIUM,
        undefined,
        BoardName.CLASSIC,
        GameMode.REVERSE,
    );

    game = restoreGame(serializeGame(playMove(game, game.legalMoves[0])));
    while (game.turn) {
        game = playMove(game, game.legalMoves[0]);
    }

    expect(game.whiteCount).toBeGreaterThan(game.blackCount);
    expect(game.stats.losses).toBe(1);
    expect(result(game)).toBe(GameResult.LOSSES);
});

it('undoes a single move in pass and play', () => {
    const game = startGame(
        Difficulty.EASY,
        undefined,
        BoardName.CLASSIC,
        LEGACY_MULTIPLAYER_MODE,
    );
    const black = playMove(game, game.legalMoves[0]);
    const white = playMove(black, black.legalMoves[0]);

    expect(white.turn).toBe(WHITE);
    expect(undoTurn(white)).toEqual(black);
});

it('replays decay at four moves and reverses it on local undo', () => {
    let game = startGame(
        Difficulty.EASY,
        undefined,
        BoardName.CLASSIC,
        GameMode.DECAY,
        0,
        undefined,
        true,
    );

    for (let i = 0; i < 3; i++) {
        game = playMove(game, game.legalMoves[0]);
    }

    const next = playMove(game, game.legalMoves[0]);

    expect(game.board.flat()).not.toContain(VOID);
    expect(next.board.flat().filter((cell) => cell === VOID)).toHaveLength(2);
    expect(next.whiteCount + next.blackCount).toBe(8);
    expect(restoreGame(serializeGame(next))).toEqual(next);
    expect(undoTurn(next)).toEqual(game);
});

it('migrates older shared-device saves to local standard games', () => {
    const game = startGame(
        Difficulty.EASY,
        undefined,
        BoardName.CLASSIC,
        LEGACY_MULTIPLAYER_MODE,
    );
    const saved = JSON.parse(serializeGame(game));
    delete saved.local;
    expect(
        restoreGame(
            JSON.stringify({ ...saved, mode: LEGACY_MULTIPLAYER_MODE }),
        ),
    ).toEqual(game);
});
