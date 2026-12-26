import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook } from '@testing-library/react-native';

import { dailySession } from '@/helpers/daily';
import { useDaily } from '@/hooks/useDaily';

jest.mock('@react-native-async-storage/async-storage', () =>
    jest.requireActual(
        '@react-native-async-storage/async-storage/jest/async-storage-mock',
    ),
);

afterEach(async () => {
    jest.useRealTimers();
    jest.restoreAllMocks();
    await AsyncStorage.clear();
});

it('switches challenges at local midnight without losing saved progress', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2025, 11, 31, 23, 59, 45));
    const progress = { '20251231': { finished: true } };

    await AsyncStorage.setItem('reversi.daily', JSON.stringify(progress));
    const { result } = await renderHook(useDaily);

    expect(result.current.code).toBe('20251231');
    await act(() => jest.advanceTimersByTime(30000));
    expect(result.current.code).toBe('20260101');
    expect(result.current.progress).toEqual(progress);
});

it.each(['{', 'null', '[]'])(
    'ignores invalid daily progress %s',
    async (raw) => {
        await AsyncStorage.setItem('reversi.daily', raw);
        const { result } = await renderHook(useDaily);

        expect(result.current.progress).toEqual({});
    },
);

it('keeps progress in memory when storage fails', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { result } = await renderHook(useDaily);
    const code = '20260101';

    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('Full'));
    await act(() => result.current.save(code, dailySession(code)));

    expect(result.current.progress?.[code]?.saved).toEqual(expect.any(String));
    expect(warn).toHaveBeenCalledWith('Unable to save daily progress');
});
