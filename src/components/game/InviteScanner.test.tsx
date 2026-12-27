import { fireEvent, render, screen } from '@testing-library/react-native';
import { Camera } from 'expo-camera';

import { InviteScanner } from '@/components/game/InviteScanner';
import { roomInvite } from '@/helpers/room';

jest.mock('expo-camera', () => ({
    Camera: { requestCameraPermissionsAsync: jest.fn() },
    CameraView: jest.requireActual('react-native').View,
}));

const code = '192.168.1.1-ABCDEFGHIJKLMNOPQRSTUQ';

const permission = jest.mocked(Camera.requestCameraPermissionsAsync);

function permissionResult(granted: boolean) {
    return {
        granted,
        canAskAgain: true,
        expires: 'never',
        status: granted ? 'granted' : 'denied',
    } as Awaited<ReturnType<typeof Camera.requestCameraPermissionsAsync>>;
}

beforeEach(() => {
    permission.mockReset();
});

it('recovers from a permission request error and accepts only valid Reversi invites', async () => {
    permission
        .mockRejectedValueOnce(new Error())
        .mockResolvedValueOnce(permissionResult(true));
    const join = jest.fn();
    await render(<InviteScanner onJoin={join} />);
    const button = screen.getByRole('button', { name: 'Scan QR code' });
    expect(permission).not.toHaveBeenCalled();
    await fireEvent.press(button);
    expect(await screen.findByText(/Camera unavailable/)).toBeTruthy();
    await fireEvent.press(button);
    const camera = await screen.findByRole('image', { name: 'Scan QR code' });
    await fireEvent(camera, 'barcodeScanned', { data: 'https://example.com' });
    expect(join).not.toHaveBeenCalled();
    await fireEvent(camera, 'barcodeScanned', { data: roomInvite(code) });
    expect(join).toHaveBeenCalledWith(code);
});

it('keeps the camera closed when permission is denied and ignores scans after cancellation', async () => {
    permission
        .mockResolvedValueOnce(permissionResult(false))
        .mockResolvedValueOnce(permissionResult(true));
    const join = jest.fn();
    await render(<InviteScanner onJoin={join} />);
    const button = screen.getByRole('button', { name: 'Scan QR code' });
    await fireEvent.press(button);
    expect(await screen.findByText(/Camera unavailable/)).toBeTruthy();
    expect(screen.queryByRole('image')).toBeNull();

    await fireEvent.press(button);
    const camera = await screen.findByRole('image', { name: 'Scan QR code' });
    const lateScan = camera.props.onBarcodeScanned;
    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    expect(screen.queryByRole('image')).toBeNull();
    lateScan({ data: roomInvite(code) });
    expect(join).not.toHaveBeenCalled();
});
