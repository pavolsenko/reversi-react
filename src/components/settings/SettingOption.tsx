import { Pressable, View, Text } from 'react-native';

import { useAppearance } from '@/theme';

import { settingsStyles } from '@/components/settings/settingsStyles';

interface SettingOptionProps {
    label: string;
    selected: boolean;
    onPress: () => void;
    swatch?: string;
}

export function SettingOption(props: SettingOptionProps) {
    const { colors } = useAppearance();

    const styles = settingsStyles(colors);

    return (
        <Pressable
            accessibilityRole="radio"
            accessibilityState={{ checked: props.selected }}
            accessibilityLabel={props.label}
            onPress={props.onPress}
            style={[styles.row, styles.item]}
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
                ]}
            >
                {props.label}
            </Text>
            {props.selected && <Text style={styles.text}>✓</Text>}
        </Pressable>
    );
}
