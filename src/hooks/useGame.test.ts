import { act, renderHook, waitFor } from '@testing-library/react-native';
import { BLACK, WHITE, Difficulty } from '@/interfaces/game';
import { useGame } from './useGame';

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
