import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { roomInvite } from '@/helpers/room';
import { WifiLobby } from '@/components/game/WifiLobby';
import { resize, encode, storageKey } from '@/helpers/editor';

jest.mock('expo-camera', () => ({
    Camera: { requestCameraPermissionsAsync: async () => ({ granted: true }) },
    CameraView: jest.requireActual('react-native').View,
}));

jest.mock('@/hooks/useWifi', () => ({ supportsWifi: true }));

jest.mock('@react-native-async-storage/async-storage', () =>
    jest.requireActual(
        '@react-native-async-storage/async-storage/jest/async-storage-mock',
    ),
);

it('hosts saved boards and only enables joining for valid local room codes', async () => {
    const board = resize(6, 5);
    await AsyncStorage.setItem(
        storageKey,
        JSON.stringify([['Garden', encode(board)]]),
    );
    const open = jest.fn();
    await render(<WifiLobby onRoom={open} />);
    await fireEvent.press(
        await screen.findByRole('button', { name: 'Garden' }),
    );
    expect(open).toHaveBeenCalledWith({ board });
    const input = screen.getByLabelText('Room code');
    const join = screen.getByRole('button', { name: 'Join' });
    await fireEvent.changeText(input, '192.168.1.1');
    expect(join).toBeDisabled();
    await fireEvent.changeText(input, 'ak');
    expect(join).toBeDisabled();
    await fireEvent.changeText(input, 'akmpt');
    await fireEvent.press(join);
    expect(open).toHaveBeenLastCalledWith({
        code: 'AKMPT',
    });
});

it('keeps scanning available when saved boards cannot be read', async () => {
    await AsyncStorage.setItem(storageKey, '{}');
    const open = jest.fn();
    await render(<WifiLobby onRoom={open} />);
    expect(await screen.findByText('Storage error')).toBeVisible();
    const code = '192.168.1.1-ABCDEFGHIJKLMNOPQRSTUQ';
    await fireEvent.press(screen.getByText('Scan QR code'));
    await fireEvent(
        await screen.findByRole('image', { name: 'Scan QR code' }),
        'barcodeScanned',
        { data: roomInvite(code) },
    );
    expect(open).toHaveBeenCalledWith({ code });
});
