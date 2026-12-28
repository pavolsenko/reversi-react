import { fireEvent, render, screen } from '@testing-library/react-native';

import { WifiMatch } from '@/components/game/WifiMatch';
import { WifiStatus } from '@/constants/wifi';
import { squareLabel } from '@/helpers/board';
import { resize } from '@/helpers/editor';
import { readPreferences } from '@/helpers/preferences';
import { startRoom } from '@/helpers/room';
import { playMove } from '@/helpers/session';
import { WifiState } from '@/helpers/wifi';
import { useWifi } from '@/hooks/useWifi';
import { WHITE } from '@/interfaces/game';

let mockWindow = { width: 393, height: 852, scale: 3, fontScale: 1 };

jest.mock('react-native', () =>
    Object.create(jest.requireActual('react-native'), {
        useWindowDimensions: { value: () => mockWindow },
    }),
);

jest.mock('@/hooks/useWifi', () => ({ useWifi: jest.fn() }));

const board = resize(6, 6);

const room = { board };

const prefs = readPreferences(null);

const guest = { code: 'ABCDK' };

const controls = {
    close: jest.fn(),
    reject: jest.fn(),
    confirm: jest.fn(),
    move: jest.fn(),
    rematch: jest.fn(),
};

const retry = jest.fn();

const connected: WifiState = {
    game: startRoom(board),
    status: WifiStatus.CONNECTED,
    player: WHITE,
    ready: false,
    code: '192.168.1.1-ABCDEFGHIJKLMNOPQRSTUQ',
    manualCode: guest.code,
};

function state(value: WifiState | null, failed = false) {
    jest.mocked(useWifi).mockReturnValue({
        state: value,
        connection: { current: controls },
        failed,
        retry,
    });
}
afterEach(() => {
    mockWindow = { ...mockWindow, width: 393, height: 852 };
    jest.restoreAllMocks();
    jest.clearAllMocks();
});

it('shows connection progress, invites and both retry paths', async () => {
    state(null);
    const host = (
        <WifiMatch
            room={room}
            preferences={prefs}
            onBack={jest.fn()}
        />
    );
    const view = await render(host);
    expect(screen.getByText('Connecting…')).toBeVisible();
    state({ ...connected, status: WifiStatus.WAITING_PEER });
    await view.rerender(
        <WifiMatch
            room={room}
            preferences={prefs}
            onBack={jest.fn()}
        />,
    );
    expect(screen.getByText(guest.code)).toBeVisible();
    state({ ...connected, status: WifiStatus.DISCONNECTED });
    await view.rerender(host);
    expect(screen.getByText(guest.code)).toBeVisible();
    state(null, true);
    await view.rerender(
        <WifiMatch
            room={room}
            preferences={prefs}
            onBack={jest.fn()}
        />,
    );
    await fireEvent.press(screen.getByText('Host a game'));
    state({ ...connected, status: WifiStatus.DISCONNECTED });
    await view.rerender(
        <WifiMatch
            room={guest}
            preferences={prefs}
            onBack={jest.fn()}
        />,
    );
    await fireEvent.press(screen.getByText('Join'));
    expect(retry).toHaveBeenCalledTimes(2);
});

it('passes the displayed digits to confirmation and lets the player reject', async () => {
    const digits = '123456';
    state({ ...connected, status: WifiStatus.VERIFY_PAIR, digits });
    await render(
        <WifiMatch
            room={guest}
            preferences={prefs}
            onBack={jest.fn()}
        />,
    );
    expect(screen.getByText(digits)).toBeVisible();
    await fireEvent.press(screen.getByText('Yes'));
    expect(controls.confirm).toHaveBeenCalledWith(digits);
    await fireEvent.press(screen.getByText('No'));
    expect(controls.reject).toHaveBeenCalledTimes(1);
});

it('sends legal moves at the current ply and locks the grid while waiting', async () => {
    state(connected);
    const view = await render(
        <WifiMatch
            room={room}
            preferences={prefs}
            onBack={jest.fn()}
        />,
    );
    const move = connected.game!.legalMoves[0];
    await fireEvent.press(
        screen.getByLabelText(squareLabel(move.x, move.y) + ', legal move'),
    );
    expect(controls.move).toHaveBeenCalledWith(move.x, move.y, 0);
    state({ ...connected, game: playMove(connected.game!, move) });
    await view.rerender(
        <WifiMatch
            room={room}
            preferences={{ ...prefs, showLastMove: false }}
            onBack={jest.fn()}
        />,
    );
    expect(screen.queryAllByLabelText(/legal move/)).toHaveLength(0);
    expect(screen.getByText(/Waiting for player/)).toBeVisible();
});

it.each([
    [18, 18, 'Draw'],
    [20, 16, 'White won'],
    [16, 20, 'Black won'],
] as const)(
    'shows the result and disables repeat rematches for %i–%i',
    async (whiteCount, blackCount, label) => {
        const game = {
            ...connected.game!,
            turn: null,
            whiteCount,
            blackCount,
            legalMoves: [],
        };
        state({ ...connected, game });
        const view = await render(
            <WifiMatch
                room={room}
                preferences={prefs}
                onBack={jest.fn()}
            />,
        );
        expect(screen.getByText(new RegExp(label))).toBeVisible();
        await fireEvent.press(screen.getByText('Rematch'));
        expect(controls.rematch).toHaveBeenCalledTimes(1);
        mockWindow = { ...mockWindow, width: 852, height: 393 };
        state({ ...connected, game, ready: true });
        await view.rerender(
            <WifiMatch
                room={room}
                preferences={prefs}
                onBack={jest.fn()}
            />,
        );
        expect(
            screen.getByRole('button', { name: /Waiting for player/ }),
        ).toBeDisabled();
    },
);
