import { fireEvent, render, screen } from '@testing-library/react-native';

import { RecentGames } from '@/components/profile/RecentGames';
import { BoardName, GameResult } from '@/constants/game';
import { GameMode, Difficulty } from '@/interfaces/game';

it('distinguishes puzzles, pass and play, and a timed loss', async () => {
    const entry = {
        boardId: BoardName.CLASSIC,
        level: Difficulty.EASY,
        local: false,
        whiteCount: 5,
        blackCount: 7,
        outcome: GameResult.LOSSES,
        timeout: false,
        duration: 4000,
    };
    await render(
        <RecentGames
            games={[
                {
                    ...entry,
                    mode: GameMode.PUZZLE,
                    boardId: BoardName.MINI,
                    level: null,
                },
                { ...entry, mode: GameMode.STANDARD, level: null, local: true },
                { ...entry, mode: GameMode.BLITZ, timeout: true },
            ]}
        />,
    );
    await fireEvent.press(screen.getByText('Recent games'));
    expect(screen.getByText('Classic · Multiplayer')).toBeVisible();
    expect(screen.getByText('Puzzle')).toBeVisible();
    expect(screen.getByText('Classic · Blitz · Easy')).toBeVisible();
    expect(screen.getByText(/Time’s up/)).toBeVisible();
});
