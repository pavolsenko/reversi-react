import {
    render,
    screen,
    fireEvent,
    within,
} from '@testing-library/react-native';

import { BoardName } from '@/constants/game';
import { parseLayout } from '@/helpers/board';
import {
    startGame,
    tick,
    blitzTime,
    playMove,
    Session,
} from '@/helpers/session';
import { GameMode, Difficulty } from '@/interfaces/game';
import { useGame } from '@/hooks/useGame';
import { Game } from '@/components/game/Game';
import { GameDialog } from '@/components/game/GameDialog';

interface TestGameProps {
    initial?: Session;
}

function TestGame(props: TestGameProps) {
    const game = useGame(Difficulty.EASY, true, props.initial);

    return (
        <Game
            game={game}
            onBack={jest.fn()}
        />
    );
}

it('shows opening moves and locks input during the computer turn', async () => {
    await render(<TestGame />);
    expect(screen.getByLabelText('White 2, Black 2')).toBeTruthy();
    for (const name of ['Back', 'Undo', 'New game']) {
        expect(screen.getByRole('button', { name })).toBeTruthy();
        expect(screen.queryByText(name)).toBeNull();
    }

    expect(screen.queryByText('Your turn · Play white')).toBeNull();
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(screen.getAllByLabelText(/legal move/)).toHaveLength(4);
    await fireEvent.press(screen.getByText('Medium'));
    expect(
        screen.getByRole('button', { name: 'Medium', selected: true }),
    ).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('C5, legal move'));
    expect(
        screen.getByRole('progressbar', { name: 'Computer is thinking…' }),
    ).toBeTruthy();
    expect(screen.queryByText('Computer is thinking…')).toBeNull();
    expect(screen.getByLabelText('White 4, Black 1')).toBeTruthy();
    expect(screen.queryAllByLabelText(/legal move/)).toHaveLength(0);
    expect(screen.getByLabelText('D5, white')).toBeTruthy();
});

it('keeps the board on No and resets it on Yes', async () => {
    await render(<TestGame />);
    await fireEvent.press(screen.getByLabelText('C5, legal move'));
    await screen.findByLabelText('White 3, Black 3');
    await fireEvent.press(screen.getByRole('button', { name: 'New game' }));
    expect(screen.getByText('Restart the game?')).toBeTruthy();
    await fireEvent.press(screen.getByText('No'));
    expect(screen.getByLabelText('White 3, Black 3')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'New game' }));
    await fireEvent.press(screen.getByText('Yes'));
    expect(screen.getByLabelText('White 2, Black 2')).toBeTruthy();
});

it.each([
    [32, 32, 'Draw'],
    [40, 24, 'White won'],
    [24, 40, 'Black won'],
] as const)(
    'reports the result for %i to %i',
    async (whiteCount, blackCount, outcome) => {
        const close = jest.fn();

        await render(
            <GameDialog
                mode="result"
                outcome={
                    whiteCount === blackCount
                        ? 'draws'
                        : whiteCount > blackCount
                          ? 'wins'
                          : 'losses'
                }
                whiteCount={whiteCount}
                blackCount={blackCount}
                onCloseClick={close}
                onResetClick={jest.fn()}
            />,
        );
        expect(screen.getByText(outcome)).toBeTruthy();
        await fireEvent.press(screen.getByText('View board'));
        expect(close).toHaveBeenCalledTimes(1);
    },
);

it('starts immediately after a completed game without confirming', async () => {
    let session = startGame(Difficulty.EASY);

    while (session.turn) {
        session = playMove(session, session.legalMoves[0]);
    }

    await render(<TestGame initial={session} />);
    await fireEvent.press(
        within(screen.getByTestId('game-dialog')).getByRole('button', {
            name: 'Rematch',
        }),
    );
    expect(screen.queryByText('Restart the game?')).toBeNull();
    expect(screen.getByLabelText('White 2, Black 2')).toBeTruthy();
});

it('keeps the status line in the layout when viewing a finished board', async () => {
    let session = startGame(
        Difficulty.EASY,
        undefined,
        BoardName.CLASSIC,
        GameMode.REVERSE,
    );

    while (session.turn) {
        session = playMove(session, session.legalMoves[0]);
    }

    await render(<TestGame initial={session} />);
    await fireEvent.press(screen.getByText('View board'));

    expect(screen.queryByText('Fewest discs wins')).toBeNull();
    expect(
        screen.getByText('Fewest discs wins', { includeHiddenElements: true }),
    ).toHaveStyle({ opacity: 0 });
    await fireEvent.press(screen.getByRole('button', { name: 'New game' }));
    expect(screen.getByText('Fewest discs wins')).toBeVisible();
});

it.each([Difficulty.EASY, Difficulty.MEDIUM, Difficulty.HARD])(
    'keeps the correct Endurance action after viewing a win at level %i',
    async (level) => {
        let session = startGame(
            level,
            undefined,
            BoardName.CLASSIC,
            GameMode.ENDURANCE,
        );
        while (session.turn) {
            session = playMove(session, session.legalMoves[0]);
        }
        expect(session.whiteCount).toBeGreaterThan(session.blackCount);
        await render(<TestGame initial={session} />);
        const next = { name: 'Next round' };
        await fireEvent.press(
            screen.getByRole('button', { name: 'View board' }),
        );
        expect(screen.queryByTestId('game-dialog')).toBeNull();
        if (level === Difficulty.HARD) {
            expect(screen.queryByRole('button', next)).toBeNull();
            return;
        }
        expect(
            screen.getByText(new RegExp('Endurance.*' + (level + 1) + '/3')),
        ).toBeVisible();
        await fireEvent.press(screen.getByRole('button', next));
        expect(screen.queryByRole('button', next)).toBeNull();
        expect(
            screen.getByText(new RegExp('Endurance.*' + (level + 2) + '/3')),
        ).toBeVisible();
        expect(screen.getByLabelText('White 2, Black 2')).toBeTruthy();
        expect(screen.getAllByLabelText(/legal move/)).toHaveLength(4);
    },
);

it('shows the timeout reason in a Blitz result', async () => {
    const initial = startGame(
        Difficulty.EASY,
        undefined,
        BoardName.CLASSIC,
        GameMode.BLITZ,
    );
    await render(<TestGame initial={tick(initial, blitzTime)} />);
    const result = within(screen.getByTestId('game-dialog'));
    expect(result.getByText(/Time’s up · Blitz/)).toBeTruthy();
    expect(result.getByText('Black won')).toBeTruthy();
});

it('measures the scoreboard before fitting a board to the remaining space', async () => {
    await render(<TestGame />);
    const score = screen.getByLabelText('White 2, Black 2');
    const content = score.parent!.parent!;
    await fireEvent(score.parent!, 'layout', {
        nativeEvent: { layout: { height: 40 } },
    });
    await fireEvent(content.parent!, 'layout', {
        nativeEvent: { layout: { width: 320, height: 1200, y: 50 } },
    });
    expect(content).toHaveStyle({ width: 320 });
});

it.each([
    ['loss', ['#BWW', 'BBBB', 'BBBB', 'BBBB'], 'Black won'],
    ['draw', ['#BWW', 'BWWW', 'BWBB', 'BBBB'], 'Draw'],
] as const)(
    'does not advance Endurance after a %s',
    async (_, layout, outcome) => {
        const initial = startGame(
            Difficulty.MEDIUM,
            undefined,
            BoardName.CLASSIC,
            GameMode.ENDURANCE,
            0,
            undefined,
            false,
            parseLayout(layout),
        );

        const finished = playMove(initial, { x: 0, y: 0 });

        await render(<TestGame initial={finished} />);
        expect(screen.getByText(outcome)).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Rematch' })).toBeTruthy();
        await fireEvent.press(screen.getByText('View board'));
        expect(screen.queryByRole('button', { name: 'Next round' })).toBeNull();
    },
);
