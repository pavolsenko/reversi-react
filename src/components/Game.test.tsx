import { useGame } from '@/hooks/useGame';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { Game } from './Game';
import { GameOverDialog } from './GameOverDialog';

function TestGame() {
    const game = useGame();
    return (
        <Game
            game={game}
            onHome={jest.fn()}
        />
    );
}

it('shows opening moves and locks input during the computer turn', async () => {
    await render(<TestGame />);
    expect(screen.getByLabelText('White 2, Black 2')).toBeTruthy();
    expect(screen.getByText('Your turn · Play white')).toBeTruthy();
    expect(screen.getAllByLabelText(/legal move/)).toHaveLength(4);
    await fireEvent.press(screen.getByText('Medium'));
    expect(
        screen.getByRole('button', { name: 'Medium', selected: true }),
    ).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('C5, legal move'));
    expect(screen.getByLabelText('White 4, Black 1')).toBeTruthy();
    expect(screen.queryAllByLabelText(/legal move/)).toHaveLength(0);
    expect(screen.getByLabelText('D5, white')).toBeTruthy();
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
            <GameOverDialog
                isGameOver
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
