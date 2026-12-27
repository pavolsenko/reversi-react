import { render, screen } from '@testing-library/react-native';

import { RoomInvite } from '@/components/game/RoomInvite';

const code = '192.168.1.1-ABCDEFGHIJKLMNOPQRSTUQ';

it('displays five letters and QR without printing the secret', async () => {
    await render(
        <RoomInvite
            code={code}
            manualCode="ABCDK"
        />,
    );
    expect(screen.getByText('ABCDK')).toBeTruthy();
    expect(screen.getByRole('image', { name: 'Scan QR code' })).toBeTruthy();
    expect(screen.queryByText(code)).toBeNull();
});
