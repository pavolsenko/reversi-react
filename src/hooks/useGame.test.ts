import { act, renderHook, waitFor } from '@testing-library/react';
import { BLACK, WHITE, Difficulty } from '@/interfaces/game';
import { useGame } from './useGame';

it('plays a legal reply when the hard worker cannot start', async () => {
    vi.stubGlobal('Worker', undefined);
    try {
        const { result } = renderHook(useGame);
        act(() => result.current.setDifficulty(Difficulty.HARD));
        act(() => result.current.onWhiteMove(2, 4));
        expect(result.current.currentPlayer).toBe(BLACK);
        await waitFor(() => expect(result.current.currentPlayer).toBe(WHITE));
        expect(result.current.blackCount).toBe(3);
        expect(result.current.whiteCount).toBe(3);
    } finally {
        vi.unstubAllGlobals();
    }
});
