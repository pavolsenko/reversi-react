import { useState } from 'react';
import { ScrollView, Text, View, useWindowDimensions } from 'react-native';

import { GameMenu } from '@/components/game/GameMenu';
import { Scoreboard } from '@/components/game/Scoreboard';
import { DifficultySelector } from '@/components/game/DifficultySelector';
import { canAdvance, result } from '@/helpers/session';
import { WHITE } from '@/interfaces/game';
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
    const [dialog, setDialog] = useState<'restart' | 'dismissed' | null>(null);

    const styles = gameStyles(colors);

    const compact = height < 520 && width > height;

    const game = props.game;
    const ratio = game.board.length / game.board[0].length;

    const local = game.local;
    const outcome = result(game);
    const advance = canAdvance(game);
    const name = game.custom
        ? t.editor
        : game.mode === 'standard'
          ? t[game.boardId]
          : t[game.mode];
    const difficultyLabel = t.difficulty + ' ' + t.levels[game.difficulty];
    const details =
        local || game.mode === 'puzzle' ? name : name + ' · ' + difficultyLabel;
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
            Math.ceil(game.remaining.white / 1000),
            t.blitz,
            Math.ceil(game.remaining.black / 1000),
        ].join(' · '),
    }[game.mode];
    const status = props.dailyCode
        ? [
              '#' + props.dailyCode,
              game.mode === 'standard' ? difficultyLabel : details,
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
                game.isGameOver ? rematch() : setDialog('restart')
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
        game.mode === 'endurance' ||
        game.mode === 'puzzle' ? null : (
            <DifficultySelector
                compact={compact}
                difficulty={game.difficulty}
                setDifficulty={game.setDifficulty}
                isMoveInProgress={game.isMoveInProgress}
            />
        );

    const footer = (status || difficulty) && (
        <View style={[styles.footer, compact && styles.compactFooter]}>
            {status && (
                <View
                    style={[
                        styles.levels,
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
    const boardHeight = height - (compact ? 86 : 240 + extraHeight);
    const board = (
        <View
            style={[
                styles.content,
                {
                    maxWidth: Math.min(540, Math.max(240, boardHeight * ratio)),
                },
                compact && {
                    width: Math.max(
                        180,
                        Math.min((height - 86) * ratio, width * 0.52),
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
                    dialog === 'restart' && !game.isGameOver
                        ? 'restart'
                        : game.isGameOver && dialog !== 'dismissed'
                          ? 'result'
                          : null
                }
                whiteCount={game.whiteCount}
                blackCount={game.blackCount}
                onResetClick={game.isGameOver ? rematch : restart}
                onCloseClick={() =>
                    setDialog(game.isGameOver ? 'dismissed' : null)
                }
            />
        </>
    );
}
