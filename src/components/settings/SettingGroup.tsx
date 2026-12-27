import { Text, View } from 'react-native';

import { SegmentedControl } from '@/components/navigation/SegmentedControl';
import { useAppearance } from '@/theme';

import { settingsStyles } from '@/components/settings/settingsStyles';

interface SettingGroupProps<T> {
    title: string;
    value: T;
    values: readonly T[];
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
            <SegmentedControl
                radio
                label={props.title}
                values={props.values}
                value={props.value}
                labels={props.labels}
                onSelect={props.onSelect}
            />
        </View>
    );
}
