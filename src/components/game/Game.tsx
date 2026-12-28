import { useState } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';

import { MS_PER_SECOND } from '@/constants/platform';
import { DialogMode } from '@/constants/navigation';
import { GameMenu } from '@/components/game/GameMenu';
import { GameBoard } from '@/components/game/GameBoard';
import { ActionButton } from '@/components/navigation/ActionButton';
import { SegmentedControl } from '@/components/navigation/SegmentedControl';
import { canAdvance, result } from '@/helpers/session';
import { difficultyLevels, GameMode, WHITE } from '@/interfaces/game';
import { Grid } from '@/components/grid/Grid';
import { ThinkingBar } from '@/components/game/ThinkingBar';
import { GameDialog } from '@/components/game/GameDialog';
import { useGame } from '@/hooks/useGame';
import { useAppearance } from '@/theme';

import { compactHeight, gameStyles } from '@/components/game/gameStyles';

interface GameProps {
    dailyCode?: string;
    showMoves?: boolean;
    showLastMove?: boolean;
    game: ReturnType<typeof useGame>;
    onBack: () => void;
    onChoose?: () => void;
}

export function Game(props: GameProps) {
    const { colors, t } = useAppearance();
    const { width, height } = useWindowDimensions();
    const [dialog, setDialog] = useState<
        typeof DialogMode.RESTART | typeof DialogMode.DISMISSED | null
    >(null);

    const styles = gameStyles(colors);

    const compact = height < compactHeight && width > height;

    const game = props.game;

    const local = game.local;
    const outcome = result(game);
    const advance = canAdvance(game);
    const showNextRound = advance && dialog === DialogMode.DISMISSED;
    const hideStatus = game.isGameOver && !showNextRound;
    const name = game.custom
        ? t.editor
        : game.mode === GameMode.STANDARD
          ? t[game.boardId]
          : t[game.mode];
    const difficultyLabel = t.difficulty + ' ' + t.levels[game.difficulty];
    const details =
        local || game.mode === GameMode.PUZZLE
            ? name
            : name + ' · ' + difficultyLabel;
    const info = {
        standard: null,
        territory: t.territoryDescription,
        domination: t.dominationDescription,
        decay: t.decayDescription,
        puzzle: t.puzzleDescription,
        reverse: t.reverseDescription,
        endurance:
            details + ' · ' + (game.difficulty + 1) + '/' + t.levels.length,
        blitz: [
            Math.ceil(game.remaining.white / MS_PER_SECOND),
            t.blitz,
            Math.ceil(game.remaining.black / MS_PER_SECOND),
        ].join(' · '),
    }[game.mode];
    const status = props.dailyCode
        ? [
              '#' + props.dailyCode,
              game.mode === GameMode.STANDARD ? difficultyLabel : details,
              info,
          ]
              .filter(Boolean)
              .join(' · ')
        : local
          ? [game.turn === WHITE ? t.whiteName : t.blackName, info]
                .filter(Boolean)
                .join(' · ')
          : info;

    function rematch() {
        setDialog(null);
        game.rematch();
    }

    function restart() {
        setDialog(null);
        game.resetGame();
    }

    const menu = (
        <GameMenu
            compact={compact}
            onBack={props.onBack}
            onRestart={() =>
                game.isGameOver ? rematch() : setDialog(DialogMode.RESTART)
            }
            onUndo={game.undo}
            canUndo={game.history.length > 0 && !game.isGameOver}
            resetDisabled={
                game.isMoveInProgress ||
                (!game.isGameOver && !game.history.length)
            }
        />
    );

    const difficulty =
        props.dailyCode ||
        local ||
        game.mode === GameMode.ENDURANCE ||
        game.mode === GameMode.PUZZLE ? null : (
            <SegmentedControl
                label={t.difficulty}
                vertical={compact}
                values={difficultyLevels}
                labels={t.levels}
                value={game.difficulty}
                onSelect={game.setDifficulty}
                disabled={game.isMoveInProgress}
            />
        );

    const footer = (status || difficulty) && (
        <View style={[styles.footer, compact && styles.compactFooter]}>
            {showNextRound && (
                <ActionButton
                    primary
                    label={t.nextRound}
                    onPress={rematch}
                />
            )}
            {status && (
                <View
                    style={[
                        styles.statusTrack,
                        styles.description,
                        hideStatus && styles.hiddenStatus,
                    ]}
                >
                    <Text
                        aria-hidden={hideStatus}
                        adjustsFontSizeToFit
                        numberOfLines={2}
                        style={[
                            styles.label,
                            styles.status,
                            hideStatus && styles.hiddenStatus,
                        ]}
                    >
                        {status}
                    </Text>
                </View>
            )}
            {difficulty}
        </View>
    );

    const board = (
        <GameBoard
            board={game.board}
            whiteCount={game.whiteCount}
            blackCount={game.blackCount}
        >
            <Grid
                mode={game.mode}
                showMoves={props.showMoves ?? true}
                board={game.board}
                moves={game.turn === WHITE || local ? game.legalMoves : []}
                lastMove={
                    local || props.showLastMove === false
                        ? null
                        : game.lastComputerMove
                }
                onMove={game.onWhiteMove}
            />
        </GameBoard>
    );

    return (
        <>
            {compact ? (
                <View style={styles.landscape}>
                    <View style={styles.controls}>{menu}</View>
                    {board}
                    <View style={styles.controls}>{footer}</View>
                </View>
            ) : (
                <View style={styles.page}>
                    {menu}
                    {board}
                    {footer}
                </View>
            )}
            {game.isMoveInProgress && <ThinkingBar />}
            <GameDialog
                medal={props.dailyCode ? null : game.earnedMedal}
                details={game.timedOut ? t.timeUp + ' · ' + details : details}
                outcome={outcome}
                advance={advance}
                onChoose={props.onChoose}
                mode={
                    dialog === DialogMode.RESTART && !game.isGameOver
                        ? DialogMode.RESTART
                        : game.isGameOver && dialog !== DialogMode.DISMISSED
                          ? DialogMode.RESULT
                          : null
                }
                whiteCount={game.whiteCount}
                blackCount={game.blackCount}
                onResetClick={game.isGameOver ? rematch : restart}
                onCloseClick={() =>
                    setDialog(game.isGameOver ? DialogMode.DISMISSED : null)
                }
            />
        </>
    );
}
