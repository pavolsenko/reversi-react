import type { ReactElement } from 'react';
import { Pressable, Text } from 'react-native';

import { useAppearance } from '@/theme';

import { actionButtonStyles } from '@/components/navigation/actionButtonStyles';

interface ActionButtonProps {
    label: string;
    icon?: ReactElement;
    symbol?: string;
    selected?: boolean;
    primary?: boolean;
    disabled?: boolean;
    onPress: (() => void) | undefined;
}

export function ActionButton(props: ActionButtonProps) {
    const { colors } = useAppearance();
    const styles = actionButtonStyles(colors);
    const active = props.selected || props.primary;
    const disabled = !props.onPress || (props.disabled ?? false);

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={props.label}
            accessibilityState={{
                selected: props.selected,
                disabled,
            }}
            disabled={disabled}
            onPress={props.onPress}
            style={({ pressed }) => [
                styles.button,
                props.icon && styles.withIcon,
                active && styles.active,
                (pressed || disabled) && styles.dim,
            ]}
        >
            {props.icon}
            <Text style={[styles.label, active && styles.light]}>
                {props.symbol ?? props.label}
            </Text>
        </Pressable>
    );
}
