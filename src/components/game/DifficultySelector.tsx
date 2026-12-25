import { Pressable, Text, View } from 'react-native';

import { Difficulty } from '@/interfaces/game';
import { useAppearance } from '@/theme';

import { gameStyles } from '@/components/game/gameStyles';

const levels = [Difficulty.EASY, Difficulty.MEDIUM, Difficulty.HARD];

interface DifficultySelectorProps {
    difficulty: Difficulty;
    setDifficulty: (level: Difficulty) => void;
    isMoveInProgress: boolean;
    compact: boolean;
}

export function DifficultySelector(props: DifficultySelectorProps) {
    const { t, colors } = useAppearance();

    const styles = gameStyles(colors);

    return (
        <View style={[styles.footer, props.compact && styles.compactFooter]}>
            <View
                accessibilityLabel={t.difficulty}
                style={[styles.levels, props.compact && styles.vertical]}
            >
                {levels.map((level) => {
                    const selected = props.difficulty === level;

                    return (
                        <Pressable
                            key={level}
                            accessibilityRole="button"
                            accessibilityState={{ selected }}
                            disabled={props.isMoveInProgress}
                            onPress={() => props.setDifficulty(level)}
                            style={[
                                styles.level,
                                props.compact && { flexBasis: 'auto' },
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
    );
}
