import { Pressable, Modal, Text, View } from 'react-native';

import { useAppearance } from '@/theme';

import { gameDialogStyles } from '@/components/game/gameDialogStyles';

interface GameDialogProps {
    mode: 'restart' | 'result' | null;
    whiteCount: number;
    blackCount: number;
    onCloseClick: () => void;
    onResetClick: () => void;
}

export function GameDialog(props: GameDialogProps) {
    const { t, colors } = useAppearance();

    const styles = gameDialogStyles(colors);

    const confirming = props.mode === 'restart';

    const outcome =
        props.whiteCount === props.blackCount
            ? t.draw
            : props.whiteCount > props.blackCount
              ? t.whiteWon
              : t.blackWon;

    return (
        <Modal
            visible={props.mode !== null}
            transparent
            animationType="fade"
            onRequestClose={props.onCloseClick}
        >
            <View style={styles.overlay}>
                <View
                    testID="game-dialog"
                    style={styles.dialog}
                >
                    <Text style={styles.title}>
                        {confirming ? t.restartQuestion : outcome}
                    </Text>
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
                            {confirming ? t.yes : t.newGame}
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
                </View>
            </View>
        </Modal>
    );
}
