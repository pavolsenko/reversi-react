import { BoardFilterType, BoardName } from '@/constants/game';
import { boardIds, collections } from '@/constants/boards';
import {
    randomBoard,
    readCollection,
    toggleFavorite,
    visibleBoards,
    visitBoard,
} from '@/helpers/collection';
import {
    playMove,
    startGame,
    rematchGame,
    restoreGame,
    serializeGame,
    Session,
} from '@/helpers/session';
import { GameMode, Difficulty } from '@/interfaces/game';

function finish(initial: Session) {
    let game = initial;

    while (game.turn) {
        game = playMove(game, game.legalMoves[0]);
    }

    return game;
}

it('lists every board in exactly one collection', () => {
    expect(Object.values(collections).flat().sort()).toEqual(
        [...boardIds].sort(),
    );
});

it('pins favorites and keeps recent boards unique, newest first', () => {
    let collection = toggleFavorite(readCollection(), 'flower');

    expect(visibleBoards(collection, BoardFilterType.ALL)[0]).toBe('flower');
    expect(visibleBoards(collection, 'nature')[0]).toBe('flower');
    expect(visibleBoards(collection, BoardFilterType.FAVORITES)).toEqual([
        'flower',
    ]);
    collection = visitBoard(
        visitBoard(visitBoard(collection, 'heart'), 'castle'),
        'heart',
    );
    expect(visibleBoards(collection, BoardFilterType.RECENT)).toEqual([
        'heart',
        'castle',
    ]);
    expect(toggleFavorite(collection, 'flower').favorites).toEqual([]);
});

it('avoids the previous board even after playing the full catalog', () => {
    let collection = readCollection();

    for (const id of boardIds) {
        collection = visitBoard(collection, id);
        collection.records[id] = { wins: 1, draws: 0, losses: 0 };
    }

    expect(collection.recent).toHaveLength(8);
    const random = jest.spyOn(Math, 'random').mockReturnValue(0);

    try {
        collection = visitBoard(collection, BoardName.CLASSIC);
        expect(randomBoard(collection)).not.toBe(BoardName.CLASSIC);
    } finally {
        random.mockRestore();
    }
});

it('upgrades medals only on better completed victories and persists board statistics', () => {
    const bronze = finish(startGame(Difficulty.EASY));
    expect(bronze.earnedMedal).toBe(Difficulty.EASY);
    expect(finish(rematchGame(bronze)).earnedMedal).toBeNull();

    const gold = finish(
        startGame(
            Difficulty.HARD,
            bronze.stats,
            BoardName.CLASSIC,
            GameMode.STANDARD,
            0,
            bronze.collection,
        ),
    );
    const saved = restoreGame(serializeGame(gold));

    expect(gold.earnedMedal).toBe(Difficulty.HARD);
    expect(saved.collection.records.classic).toEqual({
        wins: 2,
        draws: 0,
        losses: 0,
        medal: Difficulty.HARD,
    });
    expect(rematchGame(gold).collection).toEqual(saved.collection);
    expect(saved.earnedMedal).toBeNull();
});

it('does not award medals for losses, multiplayer or puzzle results', () => {
    for (const mode of [
        GameMode.REVERSE,
        'multiplayer',
        GameMode.PUZZLE,
    ] as const) {
        const game = finish(
            startGame(
                Difficulty.HARD,
                undefined,
                mode === GameMode.PUZZLE ? BoardName.MINI : BoardName.CLASSIC,
                mode,
            ),
        );

        expect(game.earnedMedal).toBeNull();
    }
});

it('retains the lowest difficulty for medal credit through save and restore', () => {
    const game = startGame(Difficulty.EASY);
    const moved = playMove(game, game.legalMoves[0]);
    const restored = restoreGame(
        serializeGame({ ...moved, difficulty: Difficulty.HARD }),
    );

    expect(finish(restored).earnedMedal).toBe(Difficulty.EASY);
});

it('can favor boards outside the recent list', () => {
    const random = jest.spyOn(Math, 'random').mockReturnValue(0);
    try {
        const collection = visitBoard(
            visitBoard(readCollection(), BoardName.CLASSIC),
            BoardName.MINI,
        );
        expect(collection.recent).not.toContain(randomBoard(collection));
    } finally {
        random.mockRestore();
    }
});
