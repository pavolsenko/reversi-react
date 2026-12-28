import {
    act,
    render,
    screen,
    fireEvent,
    within,
    userEvent,
} from '@testing-library/react-native';
import { BackHandler, processColor, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { boardIds } from '@/constants/boards';
import { BoardName } from '@/constants/game';
import { colorThemes } from '@/helpers/preferences';
import { dailyCode, dailySession } from '@/helpers/daily';
import App from '@/App';
import { playMove, startGame, serializeGame, tick } from '@/helpers/session';
import { GameMode, Difficulty, WHITE } from '@/interfaces/game';
import { dark, light, themes } from '@/theme';
import { languageNames, translations } from '@/translations';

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
    await fireEvent.press(
        screen.queryByLabelText(label) ?? screen.getByText(label),
    );
}

it('saves a custom board and returns to it after local play', async () => {
    await render(<App />);
    await screen.findByText('Board editor');
    await press('Board editor');
    for (const name of ['Empty', 'White', 'Black', 'Hole']) {
        expect(screen.getByRole('button', { name })).toBeTruthy();
    }
    await press('Rotation');
    await press('A1, empty');
    expect(screen.getByLabelText('H8, Hole')).toHaveStyle({ borderWidth: 1 });
    expect(screen.getByLabelText('G8, empty')).toHaveStyle({ borderWidth: 1 });
    expect(screen.queryByLabelText('Board name')).toBeNull();
    await press('Load/Save');
    await fireEvent.changeText(screen.getByLabelText('Board name'), 'Corners');
    await press('Save');
    await screen.findByText('Corners');
    await press('Close');
    await press('Back');
    await press('Board editor');
    await press('Load/Save');
    await screen.findByText('Corners');
    await fireEvent.changeText(screen.getByLabelText('Board name'), 'Draft');
    await press('Load, Corners');
    await press('Undo');
    await press('Load/Save');
    expect(screen.getByLabelText('Board name')).toHaveDisplayValue('Draft');
    await press('Load, Corners');
    await press('2 players');
    await press('Back');
    expect(screen.getByLabelText('A1, Hole')).toBeTruthy();
    expect(await AsyncStorage.getItem('reversi.game')).toBeNull();
});

it('follows supported device languages after saving unrelated preferences', async () => {
    mockLanguages = ['fi', 'de'];
    const app = await render(<App />);

    await screen.findByRole('button', { name: 'Spielen' });
    await press('Einstellungen');
    await press('Dunkel');
    await app.unmount();
    mockLanguages = ['no'];
    await render(<App />);
    expect(await screen.findByRole('button', { name: 'Spill' })).toBeTruthy();
});

it('opens the guest profile and returns to Home', async () => {
    await render(<App />);
    await screen.findByRole('button', { name: 'Play' });
    await press('Profile');
    expect(screen.getByText('Guest')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy();
    expect(
        screen.getByRole('tab', { name: 'Profile', selected: true }),
    ).toBeTruthy();
    await press('Home');
    expect(screen.getByText(/Reversi\s+Reimagined/)).toBeTruthy();
});

it('keeps Daily Challenge full width and splits the last row equally', async () => {
    await render(<App />);
    await screen.findByRole('button', { name: 'Play' });

    for (const name of [/^Daily Challenge, /, /^Tutorial$/, /^Board editor$/]) {
        const button = screen.getByRole('button', { name });
        expect(button).toHaveStyle({ direction: 'ltr', flexDirection: 'row' });
        expect(button.children).toHaveLength(2);
        if (name.test('Daily Challenge, ')) {
            expect(button).not.toHaveStyle({ flex: 1 });
        } else {
            expect(button).toHaveStyle({ flex: 1 });
        }
    }
});

it('opens one dropdown at a time and applies every theme in both modes', async () => {
    await render(<App />);
    await screen.findByRole('button', { name: 'Play' });
    await press('Settings');
    await press('Language, System');
    await press('Color theme, Forest');
    expect(screen.queryByText('Deutsch')).toBeNull();

    const names = translations.en.themeNames;
    for (const [index, code] of colorThemes.entries()) {
        if (index > 0) {
            await press('Color theme, ' + names[index - 1]);
        }
        await press(names[index]);
        for (const mode of ['light', 'dark'] as const) {
            await fireEvent.press(screen.getByText(translations.en[mode]));
            expect(screen.getByText('Theme')).toHaveStyle({
                color: themes[code][mode].text,
            });
        }
    }
});

it('uses dark hints on marble and light hints on slate', async () => {
    for (const [material, color] of [
        ['marble', '#18374b'],
        ['slate', '#c5f1c8'],
    ]) {
        await AsyncStorage.setItem(
            'reversi.preferences',
            JSON.stringify({ material }),
        );
        const app = await render(<App />);
        await screen.findByRole('button', { name: 'Tutorial' });
        await press('Tutorial');
        const cell = screen.getByLabelText('D2, legal move');
        expect(
            within(cell).getByTestId('cell-mark', {
                includeHiddenElements: true,
            }).props.fill.payload,
        ).toBe(processColor(color));
        await app.unmount();
    }
});

it('restores independent board, disc, motion and color settings', async () => {
    const app = await render(<App />);
    await screen.findByRole('button', { name: 'Play' });
    await press('Settings');
    await press('Color theme, Forest');
    await press('Coral');
    expect(screen.queryByRole('radio', { name: 'Ocean' })).toBeNull();
    await press('Color theme, Coral');
    await press('Ocean');
    await press('Light');
    expect(screen.getByText('Theme')).toHaveStyle({
        color: themes.ocean.light.text,
    });
    await press('Dark');
    await press('Walnut');
    await press('Glass');
    await fireEvent.press(
        within(screen.getByLabelText('Reduced motion')).getByText('On'),
    );
    await app.unmount();

    await render(<App />);
    await screen.findByRole('button', { name: 'Play' });
    await press('Settings');
    expect(screen.getByText('Theme')).toHaveStyle({
        color: themes.ocean.dark.text,
    });
    await press('Color theme, Ocean');
    for (const name of ['Ocean', 'Walnut', 'Glass']) {
        expect(screen.getByRole('radio', { name })).toBeChecked();
    }
    expect(
        within(screen.getByLabelText('Reduced motion')).getByRole('radio', {
            name: 'On',
        }),
    ).toBeChecked();
});

it('applies theme, language and default difficulty across launches', async () => {
    const app = await render(<App />);

    await screen.findByRole('button', { name: 'Play' });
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
    expect(await screen.findByText(/Reversi\s+Reimagined/)).toHaveStyle({
        color: dark.text,
    });
    await press('Spielen');
    await press('Klassisch');
    expect(
        screen.getByRole('button', { name: 'Schwer', selected: true }),
    ).toBeTruthy();
    expect(screen.getAllByLabelText(/gültiger Zug/)).toHaveLength(4);
    await fireEvent.press(screen.getByLabelText('C5, gültiger Zug'));
    await fireEvent.press(screen.getByRole('button', { name: 'Zurück' }));
    await press('Weiterspielen');
    expect(screen.getByLabelText('C5, weiß')).toBeTruthy();
});

it('defaults to visible moves and remembers hidden hints without blocking play', async () => {
    const app = await render(<App />);

    await screen.findByRole('button', { name: 'Play' });
    await press('Settings');
    const hints = within(screen.getByLabelText('Show possible moves'));

    expect(hints.getByRole('radio', { name: 'On' })).toBeChecked();
    await fireEvent.press(hints.getByText('Off'));
    await app.unmount();
    await render(<App />);
    await screen.findByRole('button', { name: 'Play' });
    await press('Play');
    await press('Classic');
    expect(screen.queryAllByLabelText(/legal move/)).toHaveLength(0);
    await fireEvent.press(screen.getByLabelText('C5, empty'));
    expect(screen.getByLabelText('White 4, Black 1')).toBeTruthy();
});

it('orders the language dropdown by display name', async () => {
    await render(<App />);
    await screen.findByRole('button', { name: 'Play' });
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
    ['Български', 'Профил', 'Гост'],
    ['Română', 'Profil', 'Oaspete'],
    ['Türkçe', 'Profil', 'Misafir'],
    ['العربية', 'الملف الشخصي', 'ضيف'],
    ['فارسی', 'نمایه', 'مهمان'],
])(
    'switches to %s from the language dropdown',
    async (language, profile, guest) => {
        await render(<App />);
        await screen.findByRole('button', { name: 'Play' });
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
    await screen.findByRole('button', { name: 'Play' });
    await press('Play');
    await press('Classic');
    expect(screen.getByLabelText('White 2, Black 2')).toBeTruthy();
});

it('can return to the device language after a manual selection', async () => {
    await render(<App />);
    await screen.findByRole('button', { name: 'Play' });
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

it('matches the in-game difficulty control to the Settings switch size', async () => {
    await render(<App />);
    await screen.findByRole('button', { name: 'Play' });
    await press('Settings');
    const option = within(
        screen.getByLabelText('Default difficulty'),
    ).getByRole('radio', { name: 'Medium' });
    const { minHeight, paddingVertical } = StyleSheet.flatten(
        option.props.style,
    );
    const { fontSize } = StyleSheet.flatten(
        within(option).getByText('Medium').props.style,
    );

    await press('Play');
    await press('Classic');
    const button = screen.getByRole('button', { name: 'Medium' });
    expect(button).toHaveStyle({ minHeight, paddingVertical });
    expect(within(button).getByText('Medium')).toHaveStyle({ fontSize });
});

it('resumes saved progress, difficulty and undo after a relaunch', async () => {
    const app = await render(<App />);
    await screen.findByRole('button', { name: 'Play' });
    await press('Play');
    await press('Classic');
    await press('Medium');
    await fireEvent.press(screen.getByLabelText('C5, legal move'));
    await screen.findByLabelText(/Last move/);
    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    await app.unmount();

    await render(<App />);
    await screen.findByRole('button', { name: 'Play' });
    await press('Play');
    await press('Resume');
    expect(
        screen.getByRole('button', { name: 'Medium', selected: true }),
    ).toBeTruthy();
    expect(screen.getByLabelText('White 3, Black 3')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByLabelText('White 2, Black 2')).toBeTruthy();
});

it('shows win rates, records and expandable recent results in Profile', async () => {
    let game = tick(startGame(Difficulty.MEDIUM), 65000);
    while (game.turn) {
        game = playMove(game, game.legalMoves[0]);
    }
    await AsyncStorage.setItem('reversi.game', serializeGame(game));
    await render(<App />);
    await screen.findByRole('tab', { name: 'Profile' });
    await press('Profile');

    expect(screen.getByText('Average game time')).toBeTruthy();
    expect(screen.getByText('1:05')).toBeTruthy();
    expect(screen.getByText('Medium')).toBeTruthy();
    expect(screen.getByText('Standard')).toBeTruthy();
    expect(screen.getAllByText('100%')).toHaveLength(4);
    await press('Recent games');
    expect(screen.getByText('Classic · Medium')).toBeTruthy();
    expect(screen.getByText('White won · 1:05')).toBeTruthy();
    await press('Recent games');
    expect(screen.queryByText('Classic · Medium')).toBeNull();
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
    await screen.findByRole('button', { name: 'Play' });
    await press('Profile');
    for (const label of ['Wins', '12', 'Losses', '5', 'Draws', '3']) {
        expect(screen.getByText(label)).toBeTruthy();
    }
});

it('remembers the last move marker independently of move hints', async () => {
    const app = await render(<App />);
    await screen.findByRole('button', { name: 'Play' });
    await press('Settings');

    const marker = within(
        screen.getByLabelText('Show the computer’s last move'),
    );

    expect(marker.getByRole('radio', { name: 'On' })).toBeChecked();
    await fireEvent.press(marker.getByText('Off'));
    await app.unmount();

    await render(<App />);
    await screen.findByRole('button', { name: 'Play' });
    await press('Play');
    await press('Classic');
    await fireEvent.press(screen.getByLabelText('C5, legal move'));
    await screen.findByLabelText('White 3, Black 3');
    expect(screen.queryByLabelText(/Last move/)).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    await press('Settings');
    const restored = within(
        screen.getByLabelText('Show the computer’s last move'),
    );

    expect(restored.getByRole('radio', { name: 'Off' })).toBeChecked();
    await fireEvent.press(restored.getByText('On'));
    await press('Home');
    await press('Play');
    await press('Resume');
    expect(screen.getByLabelText(/Last move/)).toBeTruthy();
});

it('browses daily challenges and launches play from the calendar', async () => {
    await render(<App />);
    await screen.findByText('Think beyond the square.');
    expect(screen.getByText('Play')).toBeTruthy();
    await press('Daily Challenges');
    expect(
        screen.getByRole('header', { name: 'Daily Challenges' }),
    ).toBeTruthy();

    const now = new Date();
    expect(
        screen.getByLabelText(
            now.toLocaleDateString('en', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
            }),
        ),
    ).toBeEnabled();

    const previous = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const month = { month: 'long', year: 'numeric' } as const;

    await press(previous.toLocaleDateString('en', month));
    await press(
        previous.toLocaleDateString('en', {
            ...month,
            weekday: 'long',
            day: 'numeric',
        }),
    );
    expect(
        screen.getByText(new RegExp('#' + dailyCode(previous))),
    ).toBeTruthy();
    await press('Back');
    expect(
        screen.getByText(previous.toLocaleDateString('en', month)),
    ).toBeTruthy();
    await press(now.toLocaleDateString('en', month));

    const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const nextButton = screen.getByRole('button', {
        name: next.toLocaleDateString('en', month),
    });

    expect(nextButton).toBeDisabled();
    await fireEvent.press(nextButton);
    expect(screen.getByText(now.toLocaleDateString('en', month))).toBeTruthy();

    if (
        now.getDate() <
        new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
    ) {
        const tomorrow = new Date(now);
        tomorrow.setDate(now.getDate() + 1);
        expect(
            screen.getByLabelText(
                tomorrow.toLocaleDateString('en', { dateStyle: 'full' }),
            ),
        ).toBeDisabled();
    }
    await press('Play');
    await press('Classic');
    expect(screen.getAllByLabelText(/legal move/)).toHaveLength(4);
});

it('lists all boards and protects a saved Diamond game until replacement is confirmed', async () => {
    await render(<App />);
    await screen.findByRole('button', { name: 'Play' });
    await press('Play');
    await press('Reimagined');
    expect(screen.getAllByText(/Fields ·/)).toHaveLength(boardIds.length);
    await press('All');
    await press('Geometry');
    expect(screen.getAllByText(/Fields ·/)).toHaveLength(9);
    await press('Diamond');
    expect(screen.queryByLabelText(/^A1,/)).toBeNull();
    expect(screen.getByLabelText('A5, empty')).toBeTruthy();
    await fireEvent.press(screen.getAllByLabelText(/legal move/)[0]);
    await screen.findByLabelText(/Last move/);
    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getAllByText(/Fields ·/)).toHaveLength(9);
    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    await press('Classic');
    await press('No');
    expect(
        screen.getByRole('button', { name: /Resume, Diamond/ }),
    ).toBeTruthy();
    await press('Resume');
    expect(screen.getByLabelText('White 3, Black 3')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('header', { name: 'Choose a game' })).toBeTruthy();
    await press('Random');
    await press('Yes');
    expect(screen.getByLabelText('White 2, Black 2')).toBeTruthy();
});

it('offers three opponents and explains Wi-Fi availability without native sockets', async () => {
    await render(<App />);
    await screen.findByRole('button', { name: 'Play' });
    await press('Play');
    expect(
        screen.getByRole('button', { name: 'Computer', selected: true }),
    ).toBeTruthy();
    await press('Online 2P');
    expect(
        screen.getByRole('button', { name: 'Online 2P', selected: true }),
    ).toBeTruthy();
    expect(screen.getByText(/installed Android or iOS/)).toBeTruthy();
    expect(screen.queryByText('Classic')).toBeNull();
    await press('Computer');
    expect(screen.getByText('Classic')).toBeTruthy();
});

it('hands the board to Black on the same device', async () => {
    await render(<App />);
    await screen.findByRole('button', { name: 'Play' });
    await press('Play');
    await press('Local 2P');
    await press('Classic');
    await fireEvent.press(screen.getByLabelText('C5, legal move'));
    expect(screen.getByText('Black')).toBeTruthy();
    expect(screen.queryByRole('progressbar')).toBeNull();
    await fireEvent.press(screen.getAllByLabelText(/legal move/)[0]);
    expect(screen.getByText('White')).toBeTruthy();
});

it('starts endurance on easy and advances after a win', async () => {
    let game = startGame(
        Difficulty.EASY,
        undefined,
        BoardName.CLASSIC,
        GameMode.ENDURANCE,
    );

    while (game.turn) {
        const next = playMove(game, game.legalMoves[0]);

        if (!next.turn) {
            break;
        }

        game = next;
    }

    await AsyncStorage.setItem('reversi.game', serializeGame(game));
    await render(<App />);
    await screen.findByRole('button', { name: 'Play' });
    await press('Play');
    await press('Resume');
    if (game.turn === WHITE) {
        await fireEvent.press(screen.getAllByLabelText(/legal move/)[0]);
    }
    await screen.findByText('Next round');
    expect(screen.getByText('Bronze')).toBeTruthy();
    await press('Next round');
    expect(
        screen.getByText('Endurance · Difficulty Medium · 2/3'),
    ).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    await press('Reimagined');
    expect(
        screen.getByRole('button', {
            name: /Classic, Fields 64, .*Bronze, Wins 1/,
        }),
    ).toBeTruthy();
});

it('returns to game selection with Back from the endgame dialog', async () => {
    let game = startGame(
        Difficulty.EASY,
        undefined,
        BoardName.MINI,
        'multiplayer',
    );

    while (game.turn) {
        const next = playMove(game, game.legalMoves[0]);

        if (!next.turn) {
            break;
        }

        game = next;
    }

    await AsyncStorage.setItem('reversi.game', serializeGame(game));
    await render(<App />);
    await screen.findByRole('button', { name: 'Play' });
    await press('Play');
    await press('Resume');
    await fireEvent.press(screen.getAllByLabelText(/legal move/)[0]);

    const dialog = within(screen.getByTestId('game-dialog'));

    expect(dialog.queryByRole('button', { name: 'Home' })).toBeNull();
    expect(dialog.queryByRole('button', { name: 'Choose a game' })).toBeNull();
    await fireEvent.press(dialog.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('header', { name: 'Choose a game' })).toBeTruthy();
});

it('follows the board and game pickers on Android back presses', async () => {
    const listener = jest.spyOn(BackHandler, 'addEventListener');

    async function back() {
        const handler = listener.mock.calls.at(-1)?.[1];

        await act(() => {
            expect(
                handler?.({ type: 'hardwareBackPress', timeStamp: Date.now() }),
            ).toBe(true);
        });
    }

    try {
        await render(<App />);
        await screen.findByRole('button', { name: 'Play' });
        await press('Play');
        await press('Reimagined');
        await press('Fortress');
        await back();
        expect(screen.getByRole('header', { name: 'Reimagined' })).toBeTruthy();
        await back();
        expect(
            screen.getByRole('header', { name: 'Choose a game' }),
        ).toBeTruthy();
        await back();
        expect(screen.getByText('Think beyond the square.')).toBeTruthy();
    } finally {
        listener.mockRestore();
    }
});

it.each([
    ['Territory', 'Corners 5, edges 2, others 1'],
    ['Domination', 'Hold the most marked squares at the end'],
    ['Decay', 'Two empty edge squares vanish every 4 moves'],
    ['Reverse', 'Fewest discs wins'],
    ['Puzzle', 'Find the winning move'],
    ['Blitz', '60 · Blitz · 60'],
])('opens %s with its game information', async (mode, description) => {
    await render(<App />);
    await screen.findByRole('button', { name: 'Play' });
    await press('Play');
    await press(mode);
    expect(screen.getByText(description)).toBeTruthy();
    expect(screen.getAllByLabelText(/legal move/)).toHaveLength(
        mode === 'Puzzle' ? 2 : 4,
    );
});

it('persists favorites and opens a recent board list without launching on a heart tap', async () => {
    const app = await render(<App />);

    await screen.findByRole('button', { name: 'Play' });
    await press('Play');
    await press('Reimagined');
    await press('Nature');
    await press('Favorites, Flower');
    await press('Favorites');
    expect(screen.getAllByText(/Fields ·/)).toHaveLength(1);
    await press('Flower');
    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    await press('Recent');
    expect(screen.getByText('Flower')).toBeTruthy();
    await app.unmount();

    await render(<App />);
    await screen.findByRole('button', { name: 'Play' });
    await press('Play');
    await press('Reimagined');
    await press('Favorites');
    expect(
        screen.getByRole('button', {
            name: 'Favorites, Flower',
            selected: true,
        }),
    ).toBeTruthy();
    await press('Favorites, Flower');
    expect(
        screen.getByRole('button', { name: 'All', selected: true }),
    ).toBeTruthy();
});

it('groups saved profile medals by tier and lists the boards earned', async () => {
    const game = startGame(Difficulty.EASY);
    const stats = { wins: 1, losses: 0, draws: 0 };

    game.collection.records = {
        classic: { ...stats, medal: Difficulty.HARD },
        diamond: { ...stats, medal: Difficulty.HARD },
        flower: { ...stats, medal: Difficulty.EASY },
        tower: stats,
    };
    await AsyncStorage.setItem('reversi.game', serializeGame(game));
    await render(<App />);
    await screen.findByRole('tab', { name: 'Profile' });
    await press('Profile');
    expect(screen.getByRole('header', { name: 'Medals' })).toBeTruthy();
    const gold = screen.getByRole('button', {
        name: 'Gold 2',
        expanded: false,
    });
    expect(screen.getByRole('button', { name: 'Silver 0' })).toBeDisabled();
    expect(screen.queryByText('Classic')).toBeNull();
    await fireEvent.press(gold);
    expect(
        screen.getByRole('button', { name: 'Gold 2', expanded: true }),
    ).toBeTruthy();
    expect(screen.getByText('Classic')).toBeTruthy();
    expect(screen.getByText('Diamond')).toBeTruthy();
    expect(screen.queryByText('Flower')).toBeNull();
    expect(screen.queryByText('Tower')).toBeNull();
    await press('Bronze 1');
    expect(screen.queryByText('Diamond')).toBeNull();
    expect(screen.getByText('Flower')).toBeTruthy();
    await press('Bronze 1');
    expect(screen.queryByText('Flower')).toBeNull();
});

it('keeps the local opponent while browsing Reimagined boards', async () => {
    await render(<App />);
    await screen.findByRole('button', { name: 'Play' });
    await press('Play');
    await press('Local 2P');
    await press('Reimagined');
    expect(
        screen.getByRole('button', { name: 'Local 2P', selected: true }),
    ).toBeTruthy();
    await press('Fortress');
    await fireEvent.press(screen.getAllByLabelText(/legal move/)[0]);
    expect(screen.getByText('Black')).toBeTruthy();
    expect(screen.queryByRole('progressbar')).toBeNull();
});

it('finishes and replays a daily without replacing the regular game', async () => {
    const today = new Date();
    const code = dailyCode(today);
    const date = today.toLocaleDateString('en', { dateStyle: 'medium' });
    let game = dailySession(code);
    const regular = startGame(
        Difficulty.EASY,
        undefined,
        'diamond',
        'multiplayer',
    );
    const raw = serializeGame(playMove(regular, regular.legalMoves[0]));

    while (game.turn) {
        const next = playMove(game, game.legalMoves[0]);

        if (!next.turn) {
            break;
        }
        game = next;
    }

    await AsyncStorage.setItem('reversi.game', raw);
    await AsyncStorage.setItem(
        'reversi.daily',
        JSON.stringify({ [code]: { saved: serializeGame(game) } }),
    );
    await render(<App />);
    await screen.findByText('Continue');
    expect(screen.getByText('Diamond · Multiplayer')).toBeTruthy();
    await press('Daily Challenge, ' + date);
    if (game.turn === WHITE) {
        await fireEvent.press(screen.getAllByLabelText(/legal move/)[0]);
    }
    await screen.findByText('Rematch');
    await press('Rematch');
    await press('Back');
    expect(
        screen.getByLabelText('Daily Challenge, ' + date + ', Finished'),
    ).toBeTruthy();
    expect(screen.getByText(date)).toBeTruthy();
    expect(screen.queryByText(/Finished/)).toBeNull();
    await press('Daily Challenge, ' + date + ', Finished');
    expect(
        screen.getByRole('header', { name: 'Daily Challenges' }),
    ).toBeTruthy();
    expect(
        screen.getByRole('button', { name: /Finished$/, selected: true }),
    ).toBeTruthy();
    await press('Home');
    expect(await AsyncStorage.getItem('reversi.game')).toBe(raw);
    await press('Continue');
    expect(screen.getAllByLabelText(/legal move/).length).toBeGreaterThan(0);
});

it('exits the tutorial with Back and starts fresh on return', async () => {
    await render(<App />);
    await screen.findByRole('button', { name: 'Tutorial' });
    await press('Tutorial');
    expect(screen.queryByRole('button', { name: 'Strategy' })).toBeNull();
    await press('D2, legal move');
    await press('Next');
    expect(screen.getByText('2/7')).toBeTruthy();
    await press('Back');
    await press('Tutorial');
    expect(screen.getByText('1/7')).toBeTruthy();
    expect(screen.getByLabelText('D2, legal move')).toBeTruthy();
});

it('teaches strategy and allows retries without changing a saved game', async () => {
    const initial = startGame(
        Difficulty.EASY,
        undefined,
        BoardName.CLASSIC,
        'multiplayer',
    );
    const saved = playMove(initial, initial.legalMoves[0]);

    await AsyncStorage.setItem('reversi.game', serializeGame(saved));
    await render(<App />);
    await screen.findByRole('button', { name: 'Tutorial' });
    await press('Tutorial');
    await press('D2, legal move');
    expect(screen.getByLabelText('White 3, Black 0')).toBeTruthy();
    await press('Next');
    await press('B2, legal move');
    expect(screen.getByLabelText('White 5, Black 0')).toBeTruthy();
    await press('Next');
    await press('A3, legal move');
    expect(screen.getByText(/try the corner/)).toBeTruthy();
    await press('Undo');
    await press('A1, legal move');
    expect(screen.getByText(/You took the corner/)).toBeTruthy();
    const t = translations.en;
    for (const [wrong, right, retry, result] of [
        ['A3', 'C1', t.edgeRetry, t.edgeResult],
        ['B1', 'B4', t.trapRetry, t.trapResult],
        ['A1', 'B4', t.passRetry, t.passResult],
    ]) {
        await press('Next');
        await press(wrong + ', legal move');
        expect(screen.getByText(retry)).toBeTruthy();
        await press('Undo');
        await press(right + ', legal move');
        expect(screen.getByText(result)).toBeTruthy();
    }

    await press('Next');
    expect(screen.getByText('7/7')).toBeTruthy();
    await press('B4, legal move');
    expect(screen.getByLabelText('White 7, Black 9')).toBeTruthy();
    expect(screen.getByText(t.finalRetry)).toBeTruthy();
    await press('Undo');
    await press('A4, legal move');
    expect(screen.getByLabelText('White 9, Black 7')).toBeTruthy();
    expect(screen.getByText(t.finalResult)).toBeTruthy();
    await press('Finished');
    await press('Continue');
    expect(screen.getByLabelText('White 4, Black 1')).toBeTruthy();
});

it('resizes, imports, tests and deletes an editor board without losing the previous layout', async () => {
    const listener = jest.spyOn(BackHandler, 'addEventListener');
    try {
        await render(<App />);
        await screen.findByText('Board editor');
        await press('Board editor');
        await press('Width −');
        await press('Undo');
        expect(screen.getByText('Width 8')).toBeVisible();
        await press('Width −');
        await press('Height +');
        expect(screen.getByLabelText('G9, empty')).toBeVisible();
        await press('Width +');
        await press('Height −');
        await press('Random');
        expect(screen.getAllByLabelText(/, Hole/).length).toBeGreaterThan(0);
        await press('Classic');
        await press('Empty');
        await press('D4, white');
        await press('E5, white');
        expect(screen.getByText('Neither player can move')).toBeVisible();
        expect(
            screen.getByRole('button', { name: 'Against computer' }),
        ).toBeDisabled();
        expect(
            screen.getByRole('button', { name: '2 players' }),
        ).toBeDisabled();
        await press('Load/Save');
        expect(screen.getByText('Neither player can move')).toBeVisible();
        await press('Close');
        expect(screen.queryByLabelText('Board code')).toBeNull();
        await press('Import');
        const code = screen.getByLabelText('Board code');
        await fireEvent.changeText(code, 'broken');
        expect(screen.getByRole('button', { name: 'Import' })).toBeDisabled();
        await fireEvent.changeText(code, 'EEBgDLAA');
        await press('Import');
        expect(screen.getByLabelText('A1, Hole')).toBeTruthy();
        await press('Load/Save');
        await fireEvent.changeText(
            screen.getByLabelText('Board name'),
            'Small',
        );
        await press('Save');
        await screen.findByText('Small');
        await press('Close');
        await press('Against computer');
        expect(screen.getByLabelText('White 2, Black 2')).toBeVisible();
        await act(() => {
            expect(
                listener.mock.calls.at(-1)![1]({
                    type: 'hardwareBackPress',
                    timeStamp: Date.now(),
                }),
            ).toBe(true);
        });
        await press('Load/Save');
        await press('Delete, Small');
        await press('Yes');
        expect(screen.queryByText('Small')).toBeNull();
    } finally {
        listener.mockRestore();
    }
});

it('reports unreadable editor storage', async () => {
    await AsyncStorage.setItem('reversi.boards', 'invalid');
    await render(<App />);
    await screen.findByText('Board editor');
    await press('Board editor');
    await press('Load/Save');
    expect(await screen.findByText('Storage error')).toBeVisible();
});

it('starts the selected daily from Play and returns to the calendar with hardware back', async () => {
    const listener = jest.spyOn(BackHandler, 'addEventListener');
    try {
        await render(<App />);
        await screen.findByText('Board editor');
        await press('Daily Challenges');
        await press('Play');
        expect(
            screen.getByText(new RegExp('#' + dailyCode(new Date()))),
        ).toBeVisible();
        await act(() => {
            expect(
                listener.mock.calls.at(-1)![1]({
                    type: 'hardwareBackPress',
                    timeStamp: Date.now(),
                }),
            ).toBe(true);
        });
        expect(
            screen.getByRole('header', { name: 'Daily Challenges' }),
        ).toBeVisible();
    } finally {
        listener.mockRestore();
    }
});

it('closes either open settings dropdown on a second tap', async () => {
    await render(<App />);
    await screen.findByText('Board editor');
    await press('Settings');
    for (const label of ['Language, System', 'Color theme, Forest']) {
        await press(label);
        expect(
            screen.getByLabelText(label).props.accessibilityState.expanded,
        ).toBe(true);
        await press(label);
        expect(
            screen.getByLabelText(label).props.accessibilityState.expanded,
        ).toBe(false);
    }
});

it('returns to the board list after cancelling and confirming restart with reduced motion', async () => {
    await AsyncStorage.setItem(
        'reversi.preferences',
        JSON.stringify({ reducedMotion: true }),
    );
    const user = userEvent.setup();
    await render(<App />);
    await screen.findByText('Board editor');
    await user.press(screen.getByLabelText('Choose a game'));
    await user.press(screen.getByText('Reimagined'));
    await fireEvent.scroll(screen.getByTestId('menu-scroll'), {
        nativeEvent: { contentOffset: { y: 320 } },
    });
    await user.press(screen.getByRole('button', { name: /^Diamond,/ }));
    await user.press(screen.getAllByLabelText(/legal move/)[0]);
    await screen.findByLabelText(/Last move/);
    await user.press(screen.getByLabelText('New game'));
    await user.press(screen.getByText('No'));
    expect(screen.getByLabelText('White 3, Black 3')).toBeVisible();
    await press('New game');
    await user.press(screen.getByText('Yes'));
    expect(screen.getByLabelText('White 2, Black 2')).toBeTruthy();
    await press('Back');
    await fireEvent(
        screen.getByTestId('menu-scroll'),
        'contentSizeChange',
        320,
        1000,
    );
    expect(screen.getByRole('header', { name: 'Reimagined' })).toBeVisible();
});
