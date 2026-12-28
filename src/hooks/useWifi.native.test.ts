import { act, renderHook, waitFor } from '@testing-library/react-native';
import {
    getNetworkStateAsync,
    getIpAddressAsync,
    NetworkStateType,
} from 'expo-network';

import { roomKey, RoomKey } from '@/helpers/roomKey';
import { openRoom } from '@/helpers/wifi';
import { supportsWifi, useWifi } from '@/hooks/useWifi';

jest.mock('react-native', () => {
    const native = jest.requireActual('react-native');
    return Object.create(native, {
        Platform: { value: { ...native.Platform, OS: 'android' } },
        NativeModules: { value: { TcpSockets: {} } },
    });
});

jest.mock('expo-network', () => ({
    getIpAddressAsync: jest.fn(),
    getNetworkStateAsync: jest.fn(),
    NetworkStateType: { WIFI: 'wifi', CELLULAR: 'cellular' },
}));

jest.mock('react-native-tcp-socket', () => ({ createServer: jest.fn() }));

jest.mock('@/helpers/roomKey', () => ({ roomKey: jest.fn() }));

jest.mock('@/helpers/wifi', () => ({ openRoom: jest.fn() }));

const room = { code: 'AKMPT' };

const address = '10.0.0.1';

const key = { host: address } as RoomKey;

const peer = {
    close: jest.fn(),
    move: jest.fn(),
    confirm: jest.fn(),
    reject: jest.fn(),
    rematch: jest.fn(),
};

beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(getNetworkStateAsync).mockResolvedValue({
        type: NetworkStateType.WIFI,
    });
    jest.mocked(getIpAddressAsync).mockResolvedValue(address);
    jest.mocked(roomKey).mockResolvedValue(key);
    jest.mocked(openRoom).mockReturnValue(peer);
});

it('retries after Wi-Fi becomes available and closes the socket on exit', async () => {
    expect(supportsWifi).toBe(true);
    jest.mocked(getNetworkStateAsync).mockResolvedValueOnce({
        type: NetworkStateType.CELLULAR,
    });
    const { result, unmount } = await renderHook(() => useWifi(room));
    await waitFor(() => expect(result.current.failed).toBe(true));
    expect(openRoom).not.toHaveBeenCalled();
    await act(() => result.current.retry());
    await waitFor(() => expect(result.current.connection.current).toBe(peer));
    expect(result.current.failed).toBe(false);
    await unmount();
    expect(peer.close).toHaveBeenCalledTimes(1);
});

it.each(['address', 'key', 'error'])(
    'does not open a stale connection after leaving during %s',
    async (phase) => {
        const pending = Promise.withResolvers<void>();
        if (phase === 'key') {
            jest.mocked(roomKey).mockImplementationOnce(async () => {
                await pending.promise;
                return key;
            });
        } else {
            jest.mocked(getIpAddressAsync).mockImplementationOnce(async () => {
                await pending.promise;
                return address;
            });
        }
        const { unmount } = await renderHook(() => useWifi(room));
        await waitFor(() =>
            expect(
                phase === 'key' ? roomKey : getIpAddressAsync,
            ).toHaveBeenCalled(),
        );
        await unmount();
        await act(async () => {
            if (phase === 'error') {
                pending.reject(new Error('offline'));
            } else {
                pending.resolve();
            }
            await Promise.resolve();
        });
        expect(openRoom).not.toHaveBeenCalled();
    },
);
