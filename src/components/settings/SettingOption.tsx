import { Pressable, View, Text } from 'react-native';

import { useAppearance } from '@/theme';

import { settingsStyles } from '@/components/settings/settingsStyles';

interface SettingOptionProps {
    label: string;
    selected: boolean;
    onPress: () => void;
    swatch?: string;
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
            {props.swatch && (
                <View
                    style={[styles.swatch, { backgroundColor: props.swatch }]}
                />
            )}
            <Text
                style={[
                    styles.text,
                    props.swatch ? styles.swatchLabel : undefined,
                    active && styles.active,
                ]}
            >
                {props.label}
            </Text>
            {props.dropdown && props.selected && (
                <Text style={styles.text}>✓</Text>
            )}
        </Pressable>
    );
}
