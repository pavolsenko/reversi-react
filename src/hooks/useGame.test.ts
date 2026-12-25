import { act, renderHook, waitFor } from '@testing-library/react-native';

import { playMove, startGame } from '@/helpers/session';
import { BLACK, WHITE, Difficulty } from '@/interfaces/game';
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
        if (game.turn === WHITE) previous = game;
        if (game.turn === BLACK && next.turn === BLACK) break;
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
