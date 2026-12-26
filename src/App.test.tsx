import {
    act,
    render,
    screen,
    fireEvent,
    within,
} from '@testing-library/react-native';
import { BackHandler } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { dailyCode, dailySession } from '@/helpers/daily';
import App from '@/App';
import { playMove, startGame, serializeGame } from '@/helpers/session';
import { Difficulty, WHITE } from '@/interfaces/game';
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
    await fireEvent.press(
        screen.queryByLabelText(label) ?? screen.getByText(label),
    );
}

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
    for (const label of ['Wins', '12', 'Losses', '5', 'Draws', '3'])
        expect(screen.getByText(label)).toBeTruthy();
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
    expect(screen.getAllByText(/Fields ·/)).toHaveLength(32);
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

it('hands the board to Black on the same device', async () => {
    await render(<App />);
    await screen.findByRole('button', { name: 'Play' });
    await press('Play');
    await press('Multiplayer');
    await press('Classic');
    await fireEvent.press(screen.getByLabelText('C5, legal move'));
    expect(screen.getByText('Black')).toBeTruthy();
    expect(screen.queryByRole('progressbar')).toBeNull();
    await fireEvent.press(screen.getAllByLabelText(/legal move/)[0]);
    expect(screen.getByText('White')).toBeTruthy();
});

it('starts endurance on easy and advances after a win', async () => {
    let game = startGame(Difficulty.EASY, undefined, 'classic', 'endurance');

    while (game.turn) {
        const next = playMove(game, game.legalMoves[0]);

        if (!next.turn) break;

        game = next;
    }

    await AsyncStorage.setItem('reversi.game', serializeGame(game));
    await render(<App />);
    await screen.findByRole('button', { name: 'Play' });
    await press('Play');
    await press('Resume');
    if (game.turn === WHITE)
        await fireEvent.press(screen.getAllByLabelText(/legal move/)[0]);
    await screen.findByText('Next round');
    expect(screen.getByText('Bronze')).toBeTruthy();
    await press('Next round');
    expect(screen.getByText('Endurance · Medium · 2/3')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    await press('Reimagined');
    expect(
        screen.getByRole('button', {
            name: /Classic, Fields 64, .*Bronze, Wins 1/,
        }),
    ).toBeTruthy();
});

it('returns to game selection with Back from the endgame dialog', async () => {
    let game = startGame(Difficulty.EASY, undefined, 'mini', 'multiplayer');

    while (game.turn) {
        const next = playMove(game, game.legalMoves[0]);

        if (!next.turn) break;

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
    await press('Multiplayer');
    await press('Reimagined');
    expect(
        screen.getByRole('button', { name: 'Multiplayer', selected: true }),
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

        if (!next.turn) break;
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
    await press('Daily Challenge');
    if (game.turn === WHITE)
        await fireEvent.press(screen.getAllByLabelText(/legal move/)[0]);
    await screen.findByText('Rematch');
    await press('Rematch');
    await press('Back');
    expect(screen.getByText(date + ' · ✓ Finished')).toBeTruthy();
    expect(await AsyncStorage.getItem('reversi.game')).toBe(raw);
    await press('Continue');
    expect(screen.getAllByLabelText(/legal move/).length).toBeGreaterThan(0);
});
