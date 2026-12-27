import { useState } from 'react';
import { ScrollView, Text, View, useWindowDimensions } from 'react-native';

import { MS_PER_SECOND } from '@/constants/platform';
import { DialogMode } from '@/constants/navigation';
import { GameMenu } from '@/components/game/GameMenu';
import { Scoreboard } from '@/components/game/Scoreboard';
import { SegmentedControl } from '@/components/navigation/SegmentedControl';
import { canAdvance, result } from '@/helpers/session';
import { difficultyLevels, GameMode, WHITE } from '@/interfaces/game';
import { Grid } from '@/components/grid/Grid';
import { ThinkingBar } from '@/components/game/ThinkingBar';
import { GameDialog } from '@/components/game/GameDialog';
import { useGame } from '@/hooks/useGame';
import { useAppearance } from '@/theme';

import {
    footerGap,
    footerHeight,
    gameStyles,
} from '@/components/game/gameStyles';

const layout = {
    compactHeight: 520,
    compactControls: 86,
    controls: 190 + footerHeight,
    maxBoard: 540,
    minBoard: 240,
    compactMinBoard: 180,
    compactWidthRatio: 0.52,
} as const;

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

    const compact = height < layout.compactHeight && width > height;

    const game = props.game;
    const ratio = game.board.length / game.board[0].length;

    const local = game.local;
    const outcome = result(game);
    const advance = canAdvance(game);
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
            {status && (
                <View
                    style={[
                        styles.statusTrack,
                        styles.description,
                        game.isGameOver && styles.hiddenStatus,
                    ]}
                >
                    <Text
                        aria-hidden={game.isGameOver}
                        adjustsFontSizeToFit
                        numberOfLines={2}
                        style={[
                            styles.label,
                            styles.status,
                            game.isGameOver && styles.hiddenStatus,
                        ]}
                    >
                        {status}
                    </Text>
                </View>
            )}
            {difficulty}
        </View>
    );

    const extraHeight = status && difficulty ? footerHeight + footerGap : 0;
    const boardHeight =
        height -
        (compact ? layout.compactControls : layout.controls + extraHeight);
    const board = (
        <View
            style={[
                styles.content,
                {
                    maxWidth: Math.min(
                        layout.maxBoard,
                        Math.max(layout.minBoard, boardHeight * ratio),
                    ),
                },
                compact && {
                    width: Math.max(
                        layout.compactMinBoard,
                        Math.min(
                            boardHeight * ratio,
                            width * layout.compactWidthRatio,
                        ),
                    ),
                    flexGrow: 0,
                },
            ]}
        >
            <Scoreboard
                whiteCount={game.whiteCount}
                blackCount={game.blackCount}
            />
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
        </View>
    );

    return (
        <>
            {compact ? (
                <ScrollView contentContainerStyle={styles.landscape}>
                    {board}
                    <View style={styles.controls}>
                        {menu}
                        {footer}
                    </View>
                </ScrollView>
            ) : (
                <>
                    {menu}
                    <ScrollView contentContainerStyle={styles.page}>
                        {board}
                    </ScrollView>
                    {footer}
                </>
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
