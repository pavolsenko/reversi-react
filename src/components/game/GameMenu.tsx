import { Pressable, View } from 'react-native';

import { BackIcon } from '@/components/icons/BackIcon';
import { UndoIcon } from '@/components/icons/UndoIcon';
import { RestartIcon } from '@/components/icons/RestartIcon';
import { useAppearance } from '@/theme';

import { gameStyles, menuIconSize } from '@/components/game/gameStyles';

interface GameMenuProps {
    onHome: () => void;
    onRestart: () => void;
    onUndo: () => void;
    canUndo: boolean;
    resetDisabled: boolean;
    compact: boolean;
}

export function GameMenu(props: GameMenuProps) {
    const { t, colors } = useAppearance();

    const styles = gameStyles(colors);

    const actions = [
        {
            label: t.home,
            Icon: BackIcon,
            onPress: props.onHome,
            disabled: false,
        },
        {
            label: t.undo,
            Icon: UndoIcon,
            onPress: props.onUndo,
            disabled: !props.canUndo,
        },
        {
            label: t.newGame,
            Icon: RestartIcon,
            onPress: props.onRestart,
            disabled: props.resetDisabled,
        },
    ];

    return (
        <View style={[styles.menu, props.compact && styles.compactMenu]}>
            {actions.map((action) => (
                <Pressable
                    key={action.label}
                    accessibilityRole="button"
                    accessibilityLabel={action.label}
                    onPress={action.onPress}
                    disabled={action.disabled}
                    style={({ pressed }) => [
                        styles.menuButton,
                        action.disabled && styles.disabled,
                        pressed && styles.pressed,
                    ]}
                >
                    <action.Icon
                        size={menuIconSize}
                        color={colors.accent}
                    />
                </Pressable>
            ))}
        </View>
    );
}
