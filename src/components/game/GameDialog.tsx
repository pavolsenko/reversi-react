import { Animated, Pressable, Modal, Text, View } from 'react-native';

import { GameResultValue } from '@/constants/game';
import { DialogMode, DialogModeValue } from '@/constants/navigation';
import { Difficulty } from '@/interfaces/game';
import { medals } from '@/constants/boards';
import { MedalIcon } from '@/components/icons/MedalIcon';
import { useDialogAnimation } from '@/hooks/useDialogAnimation';
import { useAppearance } from '@/theme';

import { gameDialogStyles } from '@/components/game/gameDialogStyles';

interface GameDialogProps {
    medal?: Difficulty | null;
    mode: Exclude<DialogModeValue, typeof DialogMode.DISMISSED> | null;
    outcome?: GameResultValue;
    advance?: boolean;
    details?: string;
    onChoose?: () => void;
    whiteCount?: number;
    blackCount?: number;
    onCloseClick: () => void;
    onResetClick: () => void;
}

export function GameDialog(props: GameDialogProps) {
    const { t, colors } = useAppearance();
    const visible = props.mode !== null;
    const animation = useDialogAnimation(visible);

    const styles = gameDialogStyles(colors);

    const confirming = props.mode !== DialogMode.RESULT;

    const labels = { wins: t.whiteWon, losses: t.blackWon, draws: t.draw };
    const outcome = props.outcome ? labels[props.outcome] : null;

    const action = confirming ? t.yes : props.advance ? t.nextRound : t.rematch;
    const medal = !confirming && props.medal != null && (
        <View style={styles.medal}>
            <MedalIcon
                size={36}
                level={props.medal}
            />
            <Text style={styles.label}>{t[medals[props.medal]]}</Text>
        </View>
    );

    return (
        <Modal
            visible={visible}
            transparent
            onRequestClose={props.onCloseClick}
        >
            <Animated.ScrollView
                style={animation.overlay}
                contentContainerStyle={styles.overlay}
            >
                <Animated.View
                    testID="game-dialog"
                    style={[styles.dialog, animation.panel]}
                >
                    <Text style={styles.title}>
                        {props.mode === DialogMode.REPLACE
                            ? t.replaceGame
                            : confirming
                              ? t.restartQuestion
                              : outcome}
                    </Text>
                    {medal}
                    {!confirming && props.details && (
                        <Text style={styles.score}>{props.details}</Text>
                    )}
                    {!confirming && (
                        <Text style={styles.score}>
                            {t.whiteName} {props.whiteCount} · {t.blackName}{' '}
                            {props.blackCount}
                        </Text>
                    )}
                    <Pressable
                        accessibilityRole="button"
                        onPress={props.onResetClick}
                        style={({ pressed }) => [
                            styles.button,
                            styles.primary,
                            pressed && styles.pressed,
                        ]}
                    >
                        <Text style={[styles.label, styles.primaryLabel]}>
                            {action}
                        </Text>
                    </Pressable>
                    <Pressable
                        accessibilityRole="button"
                        onPress={props.onCloseClick}
                        style={({ pressed }) => [
                            styles.button,
                            pressed && styles.pressed,
                        ]}
                    >
                        <Text style={styles.label}>
                            {confirming ? t.no : t.viewBoard}
                        </Text>
                    </Pressable>
                    {!confirming && props.onChoose && (
                        <Pressable
                            accessibilityRole="button"
                            onPress={props.onChoose}
                            style={styles.button}
                        >
                            <Text style={styles.label}>{t.back}</Text>
                        </Pressable>
                    )}
                </Animated.View>
            </Animated.ScrollView>
        </Modal>
    );
}
