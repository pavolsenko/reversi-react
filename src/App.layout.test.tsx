import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { BackHandler } from 'react-native';

import App from '@/App';
import { BoardName } from '@/constants/game';
import { dailyCode } from '@/helpers/daily';
import { playMove, serializeGame, startGame } from '@/helpers/session';
import { GameMode, Difficulty } from '@/interfaces/game';
import { dark } from '@/theme';

let mockLoaded = true;

let mockFontError: Error | null = null;

const mockWindow = { width: 852, height: 393, scale: 3, fontScale: 1 };

jest.mock('react-native', () =>
    Object.create(jest.requireActual('react-native'), {
        useWindowDimensions: { value: () => mockWindow },
        useColorScheme: { value: () => 'dark' },
    }),
);

jest.mock('expo-font', () => ({ useFonts: () => [mockLoaded, mockFontError] }));

jest.mock('expo-localization', () => ({
    useLocales: () => [{ languageCode: 'en' }],
}));

jest.mock(
    'react-native-safe-area-context',
    () =>
        jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

jest.mock('@react-native-async-storage/async-storage', () =>
    jest.requireActual(
        '@react-native-async-storage/async-storage/jest/async-storage-mock',
    ),
);

jest.mock('@/hooks/useWifi', () => ({
    supportsWifi: true,
    useWifi: () => ({ state: null, failed: false }),
}));

beforeEach(async () => {
    mockLoaded = true;
    mockFontError = null;
    await AsyncStorage.clear();
});

afterEach(() => {
    jest.restoreAllMocks();
});

async function press(label: string) {
    await fireEvent.press(
        screen.queryByLabelText(label) ?? screen.getByText(label),
    );
}

it('waits for fonts and uses dark system colors even on a font error', async () => {
    mockLoaded = false;
    const app = await render(<App />);
    expect(screen.queryByText('Board editor')).toBeNull();
    mockFontError = new Error('font unavailable');
    await app.rerender(<App />);
    expect(await screen.findByText('Board editor')).toBeVisible();
    expect(screen.root).toHaveStyle({ backgroundColor: dark.surface });
});

it('fits the home screen and game controls in a short landscape window', async () => {
    await render(<App />);
    await screen.findByText('Board editor');
    const page = screen.getByRole('header', { name: /Reversi/ }).parent!
        .parent!;
    await fireEvent(page, 'layout', {
        nativeEvent: { layout: { width: 320, height: 318 } },
    });
    expect(screen.queryByText('Think beyond the square.')).toBeNull();
    await press('Choose a game');
    await press('Classic');
    expect(screen.getByLabelText('White 2, Black 2')).toBeVisible();
    await press('Medium');
    expect(
        screen.getByRole('button', { name: 'Medium', selected: true }),
    ).toBeVisible();
});

it('hosts an online shape, returns by hardware back and leaves through the on-screen button', async () => {
    const listener = jest.spyOn(BackHandler, 'addEventListener');
    await render(<App />);
    await screen.findByText('Board editor');
    await press('Play');
    await press('Online 2P');
    await press('Reimagined');
    await press('Diamond');
    expect(screen.getByText('Connecting…')).toBeVisible();
    await act(() => {
        expect(
            listener.mock.calls.at(-1)![1]({
                type: 'hardwareBackPress',
                timeStamp: Date.now(),
            }),
        ).toBe(true);
    });
    await press('Diamond');
    await press('Back');
    expect(screen.getByText('Diamond')).toBeVisible();
});

it('labels saved puzzles and resumes them from Home', async () => {
    const game = startGame(
        Difficulty.EASY,
        undefined,
        BoardName.MINI,
        GameMode.PUZZLE,
    );
    const moved = playMove(game, game.legalMoves[0]);
    await AsyncStorage.setItem('reversi.game', serializeGame(moved));
    await render(<App />);
    await screen.findByText('Board editor');
    await press('Play');
    expect(screen.getByText('Puzzle · Mini')).toBeVisible();
    await press('Home');
    await press('Continue, Puzzle');
    expect(screen.getByLabelText('Back')).toBeTruthy();
});

it('distinguishes a completed past date from today', async () => {
    const today = new Date();
    const past = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() - 1,
    );
    await AsyncStorage.setItem(
        'reversi.daily',
        JSON.stringify({ [dailyCode(past)]: { finished: true } }),
    );
    await render(<App />);
    await screen.findByText('Board editor');
    await press('Daily Challenges');
    if (today.getDate() === 1) {
        await press(
            past.toLocaleDateString('en', { month: 'long', year: 'numeric' }),
        );
    }
    expect(
        screen.getByRole('button', { name: /, Finished$/, selected: false }),
    ).toBeVisible();
});
