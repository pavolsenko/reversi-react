import { useAppearance } from '@/theme';
import { Pressable, Modal, Text, View } from 'react-native';
import { gameOverDialogStyles } from './gameOverDialogStyles';

interface Props {
    isGameOver: boolean;
    whiteCount: number;
    blackCount: number;
    onCloseClick: () => void;
    onResetClick: () => void;
}

export function GameOverDialog({
    isGameOver,
    whiteCount,
    blackCount,
    onCloseClick,
    onResetClick,
}: Props) {
    const { t, colors } = useAppearance();
    const styles = gameOverDialogStyles(colors);
    const outcome =
        whiteCount === blackCount
            ? t.draw
            : whiteCount > blackCount
              ? t.whiteWon
              : t.blackWon;
    return (
        <Modal
            visible={isGameOver}
            transparent
            animationType="fade"
            onRequestClose={onCloseClick}
        >
            <View style={styles.overlay}>
                <View style={styles.dialog}>
                    <Text style={styles.title}>{outcome}</Text>
                    <Text style={styles.score}>
                        {t.whiteName} {whiteCount} · {t.blackName} {blackCount}
                    </Text>
                    <Pressable
                        accessibilityRole="button"
                        onPress={onResetClick}
                        style={({ pressed }) => [
                            styles.button,
                            styles.primary,
                            pressed && styles.pressed,
                        ]}
                    >
                        <Text style={[styles.label, styles.primaryLabel]}>
                            {t.newGame}
                        </Text>
                    </Pressable>
                    <Pressable
                        accessibilityRole="button"
                        onPress={onCloseClick}
                        style={({ pressed }) => [
                            styles.button,
                            pressed && styles.pressed,
                        ]}
                    >
                        <Text style={styles.label}>{t.viewBoard}</Text>
                    </Pressable>
                </View>
            </View>
        </Modal>
    );
}
