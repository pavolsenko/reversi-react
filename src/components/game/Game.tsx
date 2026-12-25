import { useState } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';

import { GameMenu } from '@/components/game/GameMenu';
import { Scoreboard } from '@/components/game/Scoreboard';
import { DifficultySelector } from '@/components/game/DifficultySelector';
import { WHITE } from '@/interfaces/game';
import { Grid } from '@/components/grid/Grid';
import { ThinkingBar } from '@/components/game/ThinkingBar';
import { GameDialog } from '@/components/game/GameDialog';
import { useGame } from '@/hooks/useGame';
import { useAppearance } from '@/theme';

import { gameStyles } from '@/components/game/gameStyles';

interface GameProps {
    showMoves?: boolean;
    showLastMove?: boolean;
    game: ReturnType<typeof useGame>;
    onHome: () => void;
}

export function Game(props: GameProps) {
    const { colors } = useAppearance();
    const { width, height } = useWindowDimensions();
    const [dialog, setDialog] = useState<'restart' | 'dismissed' | null>(null);

    const styles = gameStyles(colors);

    const compact = height < 520 && width > height;

    const game = props.game;

    function restart() {
        setDialog(null);
        game.resetGame();
    }

    const menu = (
        <GameMenu
            compact={compact}
            onHome={props.onHome}
            onRestart={() =>
                game.isGameOver ? restart() : setDialog('restart')
            }
            onUndo={game.undo}
            canUndo={game.history.length > 0 && !game.isGameOver}
            resetDisabled={game.isMoveInProgress || !game.history.length}
        />
    );

    const difficulty = (
        <DifficultySelector
            compact={compact}
            difficulty={game.difficulty}
            setDifficulty={game.setDifficulty}
            isMoveInProgress={game.isMoveInProgress}
        />
    );

    const board = (
        <View
            style={[
                styles.content,
                compact && {
                    width: Math.max(180, Math.min(height - 86, width * 0.52)),
                    flexGrow: 0,
                },
            ]}
        >
            <Scoreboard
                whiteCount={game.whiteCount}
                blackCount={game.blackCount}
            />
            <Grid
                showMoves={props.showMoves ?? true}
                board={game.board}
                moves={game.turn === WHITE ? game.legalMoves : []}
                lastMove={
                    props.showLastMove === false ? null : game.lastComputerMove
                }
                onMove={game.onWhiteMove}
            />
        </View>
    );

    return (
        <>
            {compact ? (
                <ScrollView contentContainerStyle={styles.landscape}>
                    {board}
                    <View style={styles.controls}>
                        {menu}
                        {difficulty}
                    </View>
                </ScrollView>
            ) : (
                <>
                    {menu}
                    <ScrollView contentContainerStyle={styles.page}>
                        {board}
                    </ScrollView>
                    {difficulty}
                </>
            )}
            {game.isMoveInProgress && <ThinkingBar />}
            <GameDialog
                mode={
                    dialog === 'restart'
                        ? 'restart'
                        : game.isGameOver && dialog !== 'dismissed'
                          ? 'result'
                          : null
                }
                whiteCount={game.whiteCount}
                blackCount={game.blackCount}
                onResetClick={restart}
                onCloseClick={() =>
                    setDialog(game.isGameOver ? 'dismissed' : null)
                }
            />
        </>
    );
}
