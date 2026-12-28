import { BoardName, GameResult } from '@/constants/game';
import {
    playMove,
    rematchGame,
    restoreGame,
    serializeGame,
    Session,
    startGame,
    tick,
    undoTurn,
} from '@/helpers/session';
import {
    computerResults,
    formatDuration,
    readCareer,
} from '@/helpers/statistics';
import { GameMode, Difficulty, WHITE } from '@/interfaces/game';

function finish(game: Session) {
    while (game.turn) {
        game = playMove(game, game.legalMoves[0]);
    }

    return game;
}

it('records only the final line of play and keeps the clock through undo and restore', () => {
    const initial = startGame(Difficulty.EASY);
    const first = playMove(tick(initial, 2400), initial.legalMoves[0]);
    expect(first.flips).toBe(1);
    const undone = undoTurn(first);
    expect(undone).toMatchObject({ duration: 2400, flips: 0, deficit: 0 });
    expect(undone.collection.career.games).toBe(0);

    let game = restoreGame(serializeGame(first));
    let deficit = 0;
    let flips = 0;
    while (game.turn) {
        const next = playMove(game, game.legalMoves[0]);
        deficit = Math.max(deficit, game.blackCount - game.whiteCount);
        if (game.turn === WHITE) {
            flips = Math.max(flips, game.blackCount - next.blackCount);
        }
        game = next;
    }

    expect(game.collection.career).toMatchObject({
        games: 1,
        duration: 2400,
        margin: game.whiteCount - game.blackCount,
        comeback: deficit,
        flips,
        streak: 1,
        longest: 1,
    });
    expect(restoreGame(serializeGame(game)).collection.career).toEqual(
        game.collection.career,
    );
    expect(rematchGame(game).collection.career).toEqual(game.collection.career);
});

it('breaks a streak on a loss and separates modes, levels and local games', () => {
    const first = finish(startGame(Difficulty.MEDIUM));
    const second = finish(rematchGame(first));
    const third = finish(
        startGame(
            Difficulty.HARD,
            second.stats,
            BoardName.CLASSIC,
            GameMode.REVERSE,
            0,
            second.collection,
            true,
        ),
    );
    const career = third.collection.career;

    expect(career).toMatchObject({
        games: 3,
        streak: 0,
        longest: 2,
        byMode: { standard: { wins: 2 }, reverse: { losses: 1 } },
        multiplayer: { losses: 1 },
    });
    expect(career.byLevel[Difficulty.HARD]).toBeUndefined();
    expect(career.byLevel[Difficulty.MEDIUM]?.wins).toBe(2);
    expect(computerResults(career)).toEqual({ wins: 2, losses: 0, draws: 0 });
    expect(career.recent.map((entry) => entry.outcome)).toEqual([
        GameResult.LOSSES,
        GameResult.WINS,
        GameResult.WINS,
    ]);
});

it('retains the last 20 results without truncating aggregates or overcharging timeout duration', () => {
    let game = startGame(
        Difficulty.EASY,
        undefined,
        BoardName.CLASSIC,
        GameMode.BLITZ,
    );

    for (let i = 0; i < 21; i++) {
        game = rematchGame(tick(game, 65000));
    }

    const career = restoreGame(serializeGame(game)).collection.career;
    expect(career.games).toBe(21);
    expect(career.recent).toHaveLength(20);
    expect(career.recent[0]).toMatchObject({
        timeout: true,
        duration: 60000,
        outcome: GameResult.LOSSES,
    });
    expect(formatDuration(career.duration / career.games)).toBe('1:00');
    expect(career.byMode.blitz?.losses).toBe(21);
});

it('tracks puzzles without attributing them to a difficulty', () => {
    const career = finish(
        startGame(Difficulty.HARD, undefined, BoardName.MINI, GameMode.PUZZLE),
    ).collection.career;

    expect(career.byLevel).toEqual({});
    expect(career.byMode.puzzle).toEqual({ wins: 0, draws: 0, losses: 1 });
    expect(career.recent[0].level).toBeNull();
});

it('discards damaged history and keeps valid totals from older saves', () => {
    const game = restoreGame(
        JSON.stringify({
            stats: { wins: 10, draws: 1, losses: 2 },
            collection: {
                career: { duration: -1, streak: 'x', recent: [null, {}] },
            },
            history: [],
            difficulty: 0,
        }),
    );

    expect(game.stats.wins).toBe(10);
    expect(game.collection.career).toEqual(readCareer());
});
