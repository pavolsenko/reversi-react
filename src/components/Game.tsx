import { useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    Text,
    View,
} from 'react-native';
import { Difficulty } from '@/interfaces/game';
import { Grid } from './grid/Grid';
import { GameOverDialog } from './GameOverDialog';
import { useGame } from '@/hooks/useGame';
import { gameStyles } from './gameStyles';

import { useAppearance } from '@/theme';

const levels = [Difficulty.EASY, Difficulty.MEDIUM, Difficulty.HARD];
export function Game({
    showMoves = true,
    game,
    onHome,
}: {
    showMoves?: boolean;
    game: ReturnType<typeof useGame>;
    onHome: () => void;
}) {
    const { t, colors } = useAppearance();
    const styles = gameStyles(colors);
    const [dismissed, setDismissed] = useState(false);
    const {
        board,
        resetGame,
        isGameOver,
        onWhiteMove,
        whiteCount,
        blackCount,
        difficulty,
        setDifficulty,
        isMoveInProgress,
    } = game;
    function restart() {
        setDismissed(false);
        resetGame();
    }
    const resetDisabled = isMoveInProgress || whiteCount + blackCount === 4;
    return (
        <>
            <View style={styles.menu}>
                <Pressable
                    accessibilityRole="button"
                    onPress={onHome}
                    style={({ pressed }) => [
                        styles.menuButton,
                        pressed && styles.pressed,
                    ]}
                >
                    <Text style={styles.menuText}>‹ {t.home}</Text>
                </Pressable>
                <Pressable
                    accessibilityRole="button"
                    disabled={resetDisabled}
                    onPress={restart}
                    style={({ pressed }) => [
                        styles.menuButton,
                        resetDisabled && styles.disabled,
                        pressed && styles.pressed,
                    ]}
                >
                    <Text style={styles.menuText}>{t.newGame}</Text>
                </Pressable>
            </View>
            <ScrollView contentContainerStyle={styles.page}>
                <View style={styles.content}>
                    <View
                        style={styles.scoreboard}
                        accessible
                        accessibilityLabel={`${t.whiteName} ${whiteCount}, ${t.blackName} ${blackCount}`}
                    >
                        <Text style={[styles.score, styles.leftScore]}>
                            {whiteCount}
                        </Text>
                        <View style={[styles.disc, styles.white]} />
                        <Text style={styles.separator}>:</Text>
                        <View style={[styles.disc, styles.black]} />
                        <Text style={styles.score}>{blackCount}</Text>
                    </View>
                    <View style={styles.playArea}>
                        <Grid
                            showMoves={showMoves}
                            board={board}
                            enabled={!isMoveInProgress && !isGameOver}
                            onMove={onWhiteMove}
                        />
                        <View style={styles.status}>
                            {isMoveInProgress && (
                                <ActivityIndicator color={colors.accent} />
                            )}
                            <Text
                                accessibilityLiveRegion="polite"
                                style={styles.label}
                            >
                                {isGameOver
                                    ? t.over
                                    : isMoveInProgress
                                      ? t.thinking
                                      : t.turn}
                            </Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
            <View style={styles.footer}>
                <View
                    accessibilityLabel={t.difficulty}
                    style={styles.levels}
                >
                    {levels.map((level) => {
                        const selected = difficulty === level;
                        return (
                            <Pressable
                                key={level}
                                accessibilityRole="button"
                                accessibilityState={{ selected }}
                                disabled={isMoveInProgress}
                                onPress={() => setDifficulty(level)}
                                style={[
                                    styles.level,
                                    selected && styles.selected,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.label,
                                        selected && styles.active,
                                    ]}
                                >
                                    {t.levels[level]}
                                </Text>
                            </Pressable>
                        );
                    })}
                </View>
            </View>
            <GameOverDialog
                isGameOver={isGameOver && !dismissed}
                whiteCount={whiteCount}
                blackCount={blackCount}
                onResetClick={restart}
                onCloseClick={() => setDismissed(true)}
            />
        </>
    );
}
