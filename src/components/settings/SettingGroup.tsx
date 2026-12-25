import { Text, View } from 'react-native';

import { SettingOption } from '@/components/settings/SettingOption';
import { useAppearance } from '@/theme';

import { settingsStyles } from '@/components/settings/settingsStyles';

interface SettingGroupProps<T> {
    title: string;
    value: T;
    values: T[];
    labels: string[];
    onSelect: (value: T) => void;
}

export function SettingGroup<T extends string | number | boolean>(
    props: SettingGroupProps<T>,
) {
    const { colors } = useAppearance();

    const styles = settingsStyles(colors);

    return (
        <View style={styles.group}>
            <Text style={styles.label}>{props.title}</Text>
            <View
                accessibilityRole="radiogroup"
                accessibilityLabel={props.title}
                style={styles.options}
            >
                {props.values.map((value, index) => (
                    <SettingOption
                        key={String(value)}
                        label={props.labels[index]}
                        selected={props.value === value}
                        onPress={() => props.onSelect(value)}
                    />
                ))}
            </View>
        </View>
    );
}
