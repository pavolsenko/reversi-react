import { render, screen, fireEvent } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import App from './App';
import { dark, light } from './theme';

jest.mock('@react-native-async-storage/async-storage', () =>
    jest.requireActual(
        '@react-native-async-storage/async-storage/jest/async-storage-mock',
    ),
);
jest.mock('expo-localization', () => ({
    getLocales: () => [{ languageCode: 'en' }],
}));
jest.mock(
    'react-native-safe-area-context',
    () =>
        jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

beforeEach(async () => {
    await AsyncStorage.clear();
});

async function press(label: string) {
    await fireEvent.press(screen.getByText(label));
}

it('opens the guest profile and returns to Home', async () => {
    await render(<App />);
    await screen.findByText('Play');
    await press('Profile');
    expect(screen.getByText('Guest')).toBeTruthy();
    expect(screen.queryByText('Play')).toBeNull();
    expect(
        screen.getByRole('tab', { name: 'Profile', selected: true }),
    ).toBeTruthy();
    await press('Home');
    expect(screen.getByText('Reversi')).toBeTruthy();
});

it('applies theme, language and default difficulty across launches', async () => {
    const app = await render(<App />);
    await screen.findByText('Play');
    await press('Settings');
    await press('Light');
    expect(screen.getByText('Theme')).toHaveStyle({ color: light.text });
    await press('Dark');
    expect(screen.getByText('Theme')).toHaveStyle({ color: dark.text });
    await press('English');
    await press('Deutsch');
    await press('Schwer');
    await app.unmount();
    await render(<App />);
    expect(await screen.findByText('Reversi')).toHaveStyle({
        color: dark.text,
    });
    await press('Spielen');
    expect(
        screen.getByRole('button', { name: 'Schwer', selected: true }),
    ).toBeTruthy();
    expect(screen.getAllByLabelText(/gültiger Zug/)).toHaveLength(4);
    await fireEvent.press(screen.getByLabelText('C5, gültiger Zug'));
    await press('‹ Start');
    await press('Weiterspielen');
    expect(screen.getByLabelText('C5, weiß')).toBeTruthy();
});

it('defaults to visible moves and remembers hidden hints without blocking play', async () => {
    const app = await render(<App />);
    await screen.findByText('Play');
    await press('Settings');
    expect(screen.getByRole('radio', { name: 'On' })).toBeChecked();
    await press('Off');
    await app.unmount();
    await render(<App />);
    await screen.findByText('Play');
    await press('Play');
    expect(screen.queryAllByLabelText(/legal move/)).toHaveLength(0);
    await fireEvent.press(screen.getByLabelText('C5, empty'));
    expect(screen.getByLabelText('White 4, Black 1')).toBeTruthy();
});

it.each([
    ['Español', 'Perfil', 'Invitado'],
    ['日本語', 'プロフィール', 'ゲスト'],
    ['简体中文', '个人资料', '访客'],
    ['Nederlands', 'Profiel', 'Gast'],
    ['Italiano', 'Profilo', 'Ospite'],
    ['Slovenčina', 'Profil', 'Hosť'],
])(
    'switches to %s from the language dropdown',
    async (language, profile, guest) => {
        await render(<App />);
        await screen.findByText('Play');
        await press('Settings');
        await press('English');
        await press(language);
        expect(screen.queryByText('English')).toBeNull();
        await press(profile);
        expect(screen.getByText(guest)).toBeTruthy();
    },
);
