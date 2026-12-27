import { Pressable } from 'react-native';

import { BackIcon } from '@/components/icons/BackIcon';
import { UndoIcon } from '@/components/icons/UndoIcon';
import { RestartIcon } from '@/components/icons/RestartIcon';
import { useAppearance } from '@/theme';

import { menuButtonStyles } from '@/components/navigation/menuButtonStyles';

const icons = { back: BackIcon, undo: UndoIcon, newGame: RestartIcon };

interface MenuButtonProps {
    action: keyof typeof icons;
    onPress: () => void;
    disabled?: boolean;
}

export function MenuButton(props: MenuButtonProps) {
    const { colors, t } = useAppearance();
    const styles = menuButtonStyles(colors);
    const Icon = icons[props.action];

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={t[props.action]}
            disabled={props.disabled}
            onPress={props.onPress}
            style={({ pressed }) => [
                styles.button,
                props.disabled && styles.disabled,
                pressed && styles.pressed,
            ]}
        >
            <Icon
                size={24}
                color={colors.accent}
            />
        </Pressable>
    );
}
