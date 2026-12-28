import { act, renderHook, waitFor } from '@testing-library/react-native';
import { AppState } from 'react-native';

import { AppEvent, AppStatus } from '@/constants/platform';
import { BoardName, SEARCH } from '@/constants/game';
import * as rules from '@/helpers/game';
import { playMove, startGame } from '@/helpers/session';
import { GameMode, BLACK, WHITE, Difficulty } from '@/interfaces/game';
import { useGame } from '@/hooks/useGame';

it.each([Difficulty.EASY, Difficulty.MEDIUM, Difficulty.HARD])(
    'plays a legal reply at difficulty %i',
    async (difficulty) => {
        const { result } = await renderHook(useGame);
        await act(() => result.current.setDifficulty(difficulty));
        await act(() => result.current.onWhiteMove(2, 4));
        expect(result.current.currentPlayer).toBe(BLACK);
        await waitFor(() => expect(result.current.currentPlayer).toBe(WHITE));
        expect(result.current.blackCount).toBe(3);
        expect(result.current.whiteCount).toBe(3);
    },
);

it('ignores illegal moves and cancels pending replies on reset', async () => {
    jest.useFakeTimers();
    try {
        const { result } = await renderHook(useGame);
        const opening = result.current.board;
        await act(() => result.current.onWhiteMove(0, 0));
        expect(result.current.board).toBe(opening);
        await act(() => result.current.onWhiteMove(2, 4));
        expect(result.current.isMoveInProgress).toBe(true);
        await act(() => result.current.resetGame());
        await act(() => {
            jest.runOnlyPendingTimers();
        });
        expect(result.current.board).toEqual(opening);
        expect(result.current.isMoveInProgress).toBe(false);
    } finally {
        jest.useRealTimers();
    }
});

it('pauses pending replies until the board is active again', async () => {
    jest.useFakeTimers();
    try {
        const { result, rerender } = await renderHook(
            (active: boolean) => useGame(Difficulty.EASY, active),
            { initialProps: true },
        );
        await act(() => result.current.onWhiteMove(2, 4));
        await rerender(false);
        await act(() => {
            jest.advanceTimersByTime(1000);
        });
        expect(result.current.whiteCount).toBe(4);
        await rerender(true);
        await act(() => {
            jest.advanceTimersByTime(1000);
        });
        expect(result.current.blackCount).toBe(3);
    } finally {
        jest.useRealTimers();
    }
});

it('plays consecutive computer moves and undoes the entire turn', async () => {
    let game = startGame(Difficulty.EASY);
    let previous = game;

    while (game.turn) {
        const next = playMove(
            game,
            game.legalMoves[1 % game.legalMoves.length],
        );
        if (game.turn === WHITE) {
            previous = game;
        }
        if (game.turn === BLACK && next.turn === BLACK) {
            break;
        }
        game = next;
    }

    expect(game.turn).toBe(BLACK);
    const random = jest
        .spyOn(Math, 'random')
        .mockReturnValue(
            game.legalMoves.length > 1 ? 1.1 / game.legalMoves.length : 0,
        );

    try {
        const { result } = await renderHook(() =>
            useGame(Difficulty.EASY, true, game),
        );
        await waitFor(() =>
            expect(result.current.history.length).toBeGreaterThanOrEqual(
                game.history.length + 2,
            ),
        );
        await act(() => result.current.undo());
        expect(result.current.board).toEqual(previous.board);
    } finally {
        random.mockRestore();
    }
});

it('pauses blitz off screen and ends exactly once at zero', async () => {
    jest.useFakeTimers();

    try {
        const initial = startGame(
            Difficulty.EASY,
            undefined,
            BoardName.CLASSIC,
            GameMode.BLITZ,
        );
        const { result, rerender } = await renderHook(
            (active: boolean) => useGame(Difficulty.EASY, active, initial),
            { initialProps: true },
        );

        await act(() => {
            jest.advanceTimersByTime(2000);
        });
        expect(result.current.remaining.white).toBe(58000);
        await rerender(false);
        await act(() => {
            jest.advanceTimersByTime(10000);
        });
        expect(result.current.remaining.white).toBe(58000);
        await rerender(true);
        await act(() => {
            jest.advanceTimersByTime(60000);
        });
        expect(result.current.isGameOver).toBe(true);
        expect(result.current.stats.losses).toBe(1);
    } finally {
        jest.useRealTimers();
    }
});

it('charges partial seconds on pause and expires at the remaining deadline', async () => {
    jest.useFakeTimers();

    try {
        const game = startGame(
            Difficulty.EASY,
            undefined,
            BoardName.CLASSIC,
            GameMode.BLITZ,
        );
        game.remaining.white = 900;
        const { result, rerender } = await renderHook(
            (active: boolean) => useGame(Difficulty.EASY, active, game),
            { initialProps: true },
        );

        await act(() => {
            jest.advanceTimersByTime(600);
        });
        await rerender(false);
        expect(result.current.remaining.white).toBe(300);
        await rerender(true);
        await act(() => {
            jest.advanceTimersByTime(299);
        });
        expect(result.current.isGameOver).toBe(false);
        await act(() => {
            jest.advanceTimersByTime(1);
        });
        expect(result.current.timedOut).toBe(WHITE);
    } finally {
        jest.useRealTimers();
    }
});

it('charges each side for its own time and keeps elapsed time after undo', async () => {
    jest.useFakeTimers();

    try {
        const game = startGame(
            Difficulty.EASY,
            undefined,
            BoardName.CLASSIC,
            GameMode.BLITZ,
        );
        const { result } = await renderHook(() =>
            useGame(Difficulty.EASY, true, game),
        );

        await act(() => {
            jest.advanceTimersByTime(450);
            result.current.onWhiteMove(2, 4);
        });
        expect(result.current.remaining.white).toBe(59550);
        await act(() => {
            jest.advanceTimersByTime(150);
        });
        expect(result.current.currentPlayer).toBe(WHITE);
        expect(result.current.remaining.black).toBe(59850);
        await act(() => {
            jest.advanceTimersByTime(250);
            result.current.undo();
        });
        expect(result.current.history).toHaveLength(0);
        expect(result.current.remaining).toEqual({
            white: 59300,
            black: 59850,
        });
    } finally {
        jest.useRealTimers();
    }
});

it('shortens the computer delay when Blitz time is nearly gone', async () => {
    jest.useFakeTimers();

    try {
        const game = playMove(
            startGame(
                Difficulty.EASY,
                undefined,
                BoardName.CLASSIC,
                GameMode.BLITZ,
            ),
            { x: 2, y: 4 },
        );
        game.remaining.black = 100;
        const { result } = await renderHook(() =>
            useGame(Difficulty.EASY, true, game),
        );

        await act(() => {
            jest.advanceTimersByTime(50);
        });
        expect(result.current.currentPlayer).toBe(WHITE);
        expect(result.current.remaining.black).toBeGreaterThan(0);
    } finally {
        jest.useRealTimers();
    }
});

it('excludes time spent away from an unfinished regular game', async () => {
    jest.useFakeTimers();

    try {
        const game = startGame(
            Difficulty.EASY,
            undefined,
            BoardName.CLASSIC,
            'multiplayer',
        );
        const { result, rerender } = await renderHook(
            (active: boolean) => useGame(Difficulty.EASY, active, game),
            { initialProps: true },
        );

        await act(() => {
            jest.advanceTimersByTime(3100);
        });
        await rerender(false);
        await act(() => {
            jest.advanceTimersByTime(20000);
        });
        await rerender(true);
        await act(() => {
            jest.advanceTimersByTime(900);
            result.current.onWhiteMove(2, 4);
        });
        expect(result.current.duration).toBe(4000);
    } finally {
        jest.useRealTimers();
    }
});

it('ignores a second human tap during a reply and retains the lowest played difficulty', async () => {
    jest.useFakeTimers();
    try {
        const { result } = await renderHook(() => useGame(Difficulty.HARD));
        await act(() =>
            result.current.resetGame(BoardName.CLASSIC, GameMode.ENDURANCE),
        );
        expect(result.current.difficulty).toBe(Difficulty.EASY);
        await act(() => result.current.resetGame(BoardName.CLASSIC));
        await act(() => result.current.onWhiteMove(2, 4));
        const reply = result.current.legalMoves[0];
        await act(() => result.current.onWhiteMove(reply.x, reply.y));
        expect(result.current.history).toHaveLength(1);
        await act(() => result.current.setDifficulty(Difficulty.MEDIUM));
        await act(() => result.current.setDifficulty(Difficulty.HARD));
        expect(result.current.medalLevel).toBe(Difficulty.MEDIUM);
    } finally {
        jest.useRealTimers();
    }
});

it('counts active time only when launched in the background', async () => {
    jest.useFakeTimers();
    const listener = jest.spyOn(AppState, 'addEventListener').mockClear();
    const previous = AppState.currentState;
    try {
        AppState.currentState = AppStatus.BACKGROUND;
        const { result } = await renderHook(useGame);
        const change = listener.mock.calls
            .filter(([event]) => event === AppEvent.CHANGE)
            .at(-1)![1];
        await act(() => {
            jest.advanceTimersByTime(5000);
            change(AppStatus.ACTIVE);
            jest.advanceTimersByTime(200);
            change(AppStatus.ACTIVE);
            jest.advanceTimersByTime(500);
            change(AppStatus.BACKGROUND);
        });
        expect(result.current.duration).toBe(700);
        await act(() => {
            jest.advanceTimersByTime(3000);
            result.current.undo();
        });
        expect(result.current.duration).toBe(700);
    } finally {
        AppState.currentState = previous;
        listener.mockClear();
        jest.useRealTimers();
    }
});

it('discards a computer reply when reset is queued in the same frame', async () => {
    jest.useFakeTimers();
    try {
        const initial = startGame(Difficulty.EASY);
        const moved = playMove(initial, initial.legalMoves[0]);
        const { result } = await renderHook(() =>
            useGame(Difficulty.EASY, true, moved),
        );
        await act(() => {
            result.current.resetGame();
            jest.advanceTimersByTime(SEARCH.delay);
        });
        expect(result.current.history).toHaveLength(0);
        expect(result.current.board).toEqual(initial.board);
    } finally {
        jest.useRealTimers();
    }
});

it('does not make up a move if the computer returns no reply', async () => {
    const search = jest
        .spyOn(rules, 'searchMoves')
        .mockImplementationOnce(function* () {
            return null;
        });
    jest.useFakeTimers();
    try {
        const initial = startGame(Difficulty.EASY);
        const moved = playMove(initial, initial.legalMoves[0]);
        const { result } = await renderHook(() =>
            useGame(Difficulty.EASY, true, moved),
        );
        await act(() => {
            jest.advanceTimersByTime(SEARCH.delay);
        });
        expect(search).toHaveBeenCalledTimes(1);
        expect(result.current.history).toEqual(moved.history);
    } finally {
        search.mockRestore();
        jest.useRealTimers();
    }
});
