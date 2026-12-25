import {
    render,
    screen,
    fireEvent,
    within,
} from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import App from '@/App';
import { dark, light } from '@/theme';
import { languageNames } from '@/translations';

jest.mock('@react-native-async-storage/async-storage', () =>
    jest.requireActual(
        '@react-native-async-storage/async-storage/jest/async-storage-mock',
    ),
);

let mockLanguages = ['en'];

jest.mock('expo-localization', () => ({
    useLocales: () => mockLanguages.map((languageCode) => ({ languageCode })),
}));

jest.mock(
    'react-native-safe-area-context',
    () =>
        jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

beforeEach(async () => {
    mockLanguages = ['en'];
    await AsyncStorage.clear();
});

async function press(label: string) {
    await fireEvent.press(screen.getByText(label));
}

it('follows supported device languages after saving unrelated preferences', async () => {
    mockLanguages = ['fi', 'de'];
    const app = await render(<App />);

    await screen.findByText('Spielen');
    await press('Einstellungen');
    await press('Dunkel');
    await app.unmount();
    mockLanguages = ['no'];
    await render(<App />);
    expect(await screen.findByText('Spill')).toBeTruthy();
});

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
    await fireEvent.press(
        screen.getByRole('button', { name: 'Language, System' }),
    );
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
    await fireEvent.press(screen.getByRole('button', { name: 'Start' }));
    await press('Weiterspielen');
    expect(screen.getByLabelText('C5, weiß')).toBeTruthy();
});

it('defaults to visible moves and remembers hidden hints without blocking play', async () => {
    const app = await render(<App />);

    await screen.findByText('Play');
    await press('Settings');
    const hints = within(screen.getByLabelText('Show possible moves'));

    expect(hints.getByRole('radio', { name: 'On' })).toBeChecked();
    await fireEvent.press(hints.getByText('Off'));
    await app.unmount();
    await render(<App />);
    await screen.findByText('Play');
    await press('Play');
    expect(screen.queryAllByLabelText(/legal move/)).toHaveLength(0);
    await fireEvent.press(screen.getByLabelText('C5, empty'));
    expect(screen.getByLabelText('White 4, Black 1')).toBeTruthy();
});

it('orders the language dropdown by display name', async () => {
    await render(<App />);
    await screen.findByText('Play');
    await press('Settings');
    await fireEvent.press(
        screen.getByRole('button', { name: 'Language, System' }),
    );
    const names = Object.values(languageNames);
    const options = screen
        .getAllByRole('radio')
        .map((option) => option.props.accessibilityLabel)
        .filter((name) => names.includes(name));

    expect(options).toEqual(names.sort((a, b) => a.localeCompare(b, 'en')));
});

it.each([
    ['Español', 'Perfil', 'Invitado'],
    ['日本語', 'プロフィール', 'ゲスト'],
    ['简体中文', '个人资料', '访客'],
    ['Nederlands', 'Profiel', 'Gast'],
    ['Italiano', 'Profilo', 'Ospite'],
    ['Slovenčina', 'Profil', 'Hosť'],
    ['Português', 'Perfil', 'Convidado'],
    ['Français', 'Profil', 'Invité'],
    ['Magyar', 'Profil', 'Vendég'],
    ['Čeština', 'Profil', 'Host'],
    ['Polski', 'Profil', 'Gość'],
    ['Dansk', 'Profil', 'Gæst'],
    ['Norsk bokmål', 'Profil', 'Gjest'],
    ['Íslenska', 'Prófíll', 'Gestur'],
    ['Українська', 'Профіль', 'Гість'],
    ['Hrvatski', 'Profil', 'Gost'],
    ['Ελληνικά', 'Προφίλ', 'Επισκέπτης'],
    ['हिन्दी', 'प्रोफ़ाइल', 'अतिथि'],
])(
    'switches to %s from the language dropdown',
    async (language, profile, guest) => {
        await render(<App />);
        await screen.findByText('Play');
        await press('Settings');
        await fireEvent.press(
            screen.getByRole('button', { name: 'Language, System' }),
        );
        await press(language);
        expect(screen.queryByText('English')).toBeNull();
        await press(profile);
        expect(screen.getByText(guest)).toBeTruthy();
    },
);

it('recovers from damaged preferences and saved progress', async () => {
    await AsyncStorage.setItem('reversi.preferences', '{');
    await AsyncStorage.setItem('reversi.game', '{');
    await render(<App />);
    await screen.findByText('Play');
    await press('Play');
    expect(screen.getByLabelText('White 2, Black 2')).toBeTruthy();
});

it('can return to the device language after a manual selection', async () => {
    await render(<App />);
    await screen.findByText('Play');
    await press('Settings');
    await fireEvent.press(
        screen.getByRole('button', { name: 'Language, System' }),
    );
    await press('Deutsch');
    await fireEvent.press(
        screen.getByRole('button', { name: 'Sprache, Deutsch' }),
    );
    await fireEvent.press(screen.getAllByRole('radio', { name: 'System' })[0]);
    expect(
        screen.getByRole('button', { name: 'Language, System' }),
    ).toBeTruthy();
});

it('resumes saved progress, difficulty and undo after a relaunch', async () => {
    const app = await render(<App />);
    await screen.findByText('Play');
    await press('Play');
    await press('Medium');
    await fireEvent.press(screen.getByLabelText('C5, legal move'));
    await screen.findByLabelText(/Last move/);
    await fireEvent.press(screen.getByRole('button', { name: 'Home' }));
    await app.unmount();

    await render(<App />);
    await screen.findByText('Resume');
    await press('Resume');
    expect(
        screen.getByRole('button', { name: 'Medium', selected: true }),
    ).toBeTruthy();
    expect(screen.getByLabelText('White 3, Black 3')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByLabelText('White 2, Black 2')).toBeTruthy();
});

it('shows saved results on the profile', async () => {
    await AsyncStorage.setItem(
        'reversi.game',
        JSON.stringify({
            stats: { wins: 12, losses: 5, draws: 3 },
            history: [],
            difficulty: 0,
        }),
    );
    await render(<App />);
    await screen.findByText('Play');
    await press('Profile');
    for (const label of ['Wins', '12', 'Losses', '5', 'Draws', '3'])
        expect(screen.getByText(label)).toBeTruthy();
});

it('remembers the last move marker independently of move hints', async () => {
    const app = await render(<App />);
    await screen.findByText('Play');
    await press('Settings');

    const marker = within(
        screen.getByLabelText('Show the computer’s last move'),
    );

    expect(marker.getByRole('radio', { name: 'On' })).toBeChecked();
    await fireEvent.press(marker.getByText('Off'));
    await app.unmount();

    await render(<App />);
    await screen.findByText('Play');
    await press('Play');
    await fireEvent.press(screen.getByLabelText('C5, legal move'));
    await screen.findByLabelText('White 3, Black 3');
    expect(screen.queryByLabelText(/Last move/)).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: 'Home' }));
    await press('Settings');
    const restored = within(
        screen.getByLabelText('Show the computer’s last move'),
    );

    expect(restored.getByRole('radio', { name: 'Off' })).toBeChecked();
    await fireEvent.press(restored.getByText('On'));
    await press('Home');
    await press('Resume');
    expect(screen.getByLabelText(/Last move/)).toBeTruthy();
});
