import { Pressable, Text } from 'react-native';

import { useAppearance } from '@/theme';

import { settingsStyles } from '@/components/settings/settingsStyles';

interface SettingOptionProps {
    label: string;
    selected: boolean;
    onPress: () => void;
    dropdown?: boolean;
}

export function SettingOption(props: SettingOptionProps) {
    const { colors } = useAppearance();

    const styles = settingsStyles(colors);

    const active = props.selected && !props.dropdown;

    return (
        <Pressable
            accessibilityRole="radio"
            accessibilityState={{ checked: props.selected }}
            accessibilityLabel={props.label}
            onPress={props.onPress}
            style={
                props.dropdown
                    ? [styles.row, styles.item]
                    : [styles.option, active && styles.selected]
            }
        >
            <Text style={[styles.text, active && styles.active]}>
                {props.label}
            </Text>
            {props.dropdown && props.selected && (
                <Text style={styles.text}>✓</Text>
            )}
        </Pressable>
    );
}
