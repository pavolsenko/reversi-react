import { renderHook, waitFor } from '@testing-library/react-native';

import { supportsWifi, useWifi } from '@/hooks/useWifi';

jest.mock('react-native-tcp-socket', () => {
    throw new Error('TCP should not load without native socket support');
});

it('keeps the app usable without the native TCP module', async () => {
    expect(supportsWifi).toBe(false);
    const room = { code: 'ABCDE' };
    const { result } = await renderHook(() => useWifi(room));

    await waitFor(() => expect(result.current.failed).toBe(true));
    expect(result.current.connection.current).toBeNull();
});
