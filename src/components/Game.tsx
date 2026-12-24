import { useState, MouseEvent } from 'react';
import { Box, Card, CardActions, CardContent, CardHeader } from '@mui/material';

import { GameProgress } from '@/components/GameProgress';
import { BLACK, Difficulty } from '@/interfaces/game';
import { GameSettings } from '@/components/GameSettings';
import { GameTitle } from '@/components/GameTitle';
import { Grid } from '@/components/grid/Grid';
import { GameOverDialog } from '@/components/GameOverDialog';
import { useGame } from '@/hooks/useGame';

import { appStyles, cardStyles } from './gameStyles';

export function Game() {
    const [dismissed, setDismissed] = useState<boolean>(false);
    const {
        resetGame,
        isGameOver,
        currentPlayer,
        onWhiteMove,
        whiteCount,
        blackCount,
        board,
        difficulty,
        setDifficulty,
        isMoveInProgress,
    } = useGame();

    function restart() {
        setDismissed(false);
        resetGame();
    }

    function onFieldClick(x: number, y: number) {
        onWhiteMove(x, y);
    }

    function onDialogClose() {
        setDismissed(true);
    }

    function onDifficultyChange(
        event: MouseEvent<HTMLElement>,
        difficulty: Difficulty | null,
    ) {
        event.preventDefault();
        if (difficulty !== null) setDifficulty(difficulty);
    }

    return (
        <>
            <Box sx={appStyles}>
                <Card
                    elevation={2}
                    sx={cardStyles}
                >
                    <GameProgress inProgress={currentPlayer === BLACK} />
                    <CardHeader
                        title={'Reversi'}
                        subheader={
                            <GameTitle
                                currentPlayer={currentPlayer}
                                isGameOver={isGameOver}
                                whiteCount={whiteCount}
                                blackCount={blackCount}
                            />
                        }
                    />
                    <CardContent>
                        <Grid
                            board={board}
                            onFieldClick={onFieldClick}
                        />
                    </CardContent>
                    <CardActions>
                        <GameSettings
                            difficulty={difficulty}
                            onDifficultyChange={onDifficultyChange}
                            onResetClick={restart}
                            thinking={isMoveInProgress}
                            isResetDisabled={
                                isMoveInProgress ||
                                whiteCount + blackCount === 4
                            }
                        />
                    </CardActions>
                </Card>
            </Box>
            <GameOverDialog
                isGameOver={isGameOver && !dismissed}
                onCloseClick={onDialogClose}
                onResetClick={restart}
                whiteCount={whiteCount}
                blackCount={blackCount}
            />
        </>
    );
}
