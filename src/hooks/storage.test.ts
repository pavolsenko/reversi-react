import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook, waitFor } from '@testing-library/react-native';

import { resize } from '@/helpers/editor';
import { readPreferences } from '@/helpers/preferences';
import { startGame, playMove } from '@/helpers/session';
import { useBoards } from '@/hooks/useBoards';
import { usePreferences } from '@/hooks/usePreferences';
import { useSavedGame, useSaveGame } from '@/hooks/useSavedGame';
import { Difficulty } from '@/interfaces/game';

jest.mock('@react-native-async-storage/async-storage', () =>
    jest.requireActual(
        '@react-native-async-storage/async-storage/jest/async-storage-mock',
    ),
);

afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
});

it('does not overwrite pending preferences and keeps local changes on a write failure', async () => {
    const warn = jest
        .spyOn(console, 'warn')
        .mockImplementation(() => undefined);
    let finish: (value: string | null) => void = () => undefined;
    jest.mocked(AsyncStorage.getItem).mockImplementationOnce(
        () =>
            new Promise((resolve) => {
                finish = resolve;
            }),
    );
    const { result } = await renderHook(usePreferences);
    await act(() => result.current.update({ showMoves: false }));
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
    await act(() => finish(null));
    expect(result.current.preferences).toEqual(readPreferences(null));
    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error());
    await act(() => result.current.update({ showMoves: false }));
    expect(result.current.preferences?.showMoves).toBe(false);
    expect(warn).toHaveBeenCalledWith('Unable to save preferences');
});

it('recovers a fresh game after a read failure and reports a failed save', async () => {
    const warn = jest
        .spyOn(console, 'warn')
        .mockImplementation(() => undefined);
    jest.mocked(AsyncStorage.getItem).mockRejectedValueOnce(new Error());
    const { result } = await renderHook(useSavedGame);
    const initial = startGame(Difficulty.EASY);
    await waitFor(() => expect(result.current).toEqual(initial));
    const { rerender } = await renderHook(useSaveGame, {
        initialProps: initial,
    });
    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error());
    await rerender(playMove(initial, initial.legalMoves[0]));
    expect(warn).toHaveBeenCalledWith('Unable to save game');
});

it('preserves the last saved boards after an invalid name or failed write', async () => {
    const { result } = await renderHook(() => useBoards());
    await waitFor(() => expect(result.current.saved).toEqual(new Map()));
    const board = resize(6, 6);
    await act(() => result.current.persist('', board));
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error());
    await act(() => result.current.persist('Test', board));
    expect(result.current.error).toBe(true);
    expect(result.current.saved?.size).toBe(0);
    await act(() => result.current.persist('Test', board));
    expect(result.current.saved?.get('Test')).toEqual(board);
    expect(result.current.error).toBe(false);
});
