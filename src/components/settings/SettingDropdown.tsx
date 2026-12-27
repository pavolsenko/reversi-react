import { Pressable, Text, View } from 'react-native';

import { SettingOption } from '@/components/settings/SettingOption';
import { useAppearance } from '@/theme';

import { settingsStyles } from '@/components/settings/settingsStyles';

interface SettingDropdownProps<T extends string> {
    open: boolean;
    title: string;
    value: T;
    values: readonly T[];
    labels: readonly string[];
    swatches?: string[];
    onToggle: () => void;
    onSelect: (value: T) => void;
}

export function SettingDropdown<T extends string>(
    props: SettingDropdownProps<T>,
) {
    const { colors } = useAppearance();

    const styles = settingsStyles(colors);

    const label = props.labels[props.values.indexOf(props.value)];

    return (
        <View style={styles.group}>
            <Text style={styles.label}>{props.title}</Text>
            <View style={styles.dropdown}>
                <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded: props.open }}
                    accessibilityLabel={props.title + ', ' + label}
                    onPress={props.onToggle}
                    style={styles.row}
                >
                    <Text style={styles.text}>{label}</Text>
                    <Text style={styles.text}>{props.open ? '▴' : '▾'}</Text>
                </Pressable>
                {props.open &&
                    props.values.map((code, index) => (
                        <SettingOption
                            key={code}
                            dropdown
                            label={props.labels[index]}
                            swatch={props.swatches?.[index]}
                            selected={props.value === code}
                            onPress={() => props.onSelect(code)}
                        />
                    ))}
            </View>
        </View>
    );
}
