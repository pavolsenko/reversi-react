import { Pressable, Text, View } from 'react-native';

import { useAppearance } from '@/theme';

import { segmentedControlStyles } from '@/components/navigation/segmentedControlStyles';

interface SegmentedControlProps<T> {
    label?: string;
    values: readonly T[];
    value: T;
    labels: readonly string[];
    onSelect: (value: T) => void;
    radio?: boolean;
    vertical?: boolean;
    wrap?: boolean;
    disabled?: boolean;
    isDisabled?: (value: T) => boolean;
}

export function SegmentedControl<T extends string | number | boolean>(
    props: SegmentedControlProps<T>,
) {
    const { colors } = useAppearance();
    const styles = segmentedControlStyles(colors);
    return (
        <View
            accessibilityLabel={props.label}
            accessibilityRole={props.radio ? 'radiogroup' : undefined}
            style={[
                styles.track,
                props.vertical && styles.vertical,
                props.wrap && styles.wrap,
            ]}
        >
            {props.values.map((value, index) => {
                const selected = props.value === value;
                const disabled =
                    props.disabled || props.isDisabled?.(value) || false;
                const label = props.labels[index];
                return (
                    <Pressable
                        key={String(value)}
                        accessibilityRole={props.radio ? 'radio' : 'button'}
                        accessibilityLabel={label}
                        accessibilityState={
                            props.radio
                                ? { checked: selected, disabled }
                                : { selected, disabled }
                        }
                        disabled={disabled}
                        onPress={() => props.onSelect(value)}
                        style={[
                            styles.option,
                            props.vertical && styles.stacked,
                            props.wrap && styles.wrapped,
                            selected && styles.selected,
                            disabled && styles.disabled,
                        ]}
                    >
                        <Text style={[styles.text, selected && styles.active]}>
                            {label}
                        </Text>
                    </Pressable>
                );
            })}
        </View>
    );
}
