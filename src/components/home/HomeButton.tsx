import { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useAppearance } from '@/theme';

import { homeStyles } from '@/components/home/homeStyles';

interface HomeButtonProps {
    label: string;
    description?: string;
    accessibilityLabel?: string;
    icon: ReactNode;
    primary?: boolean;
    half?: boolean;
    compact: boolean;
    onPress?: () => void;
}

export function HomeButton(props: HomeButtonProps) {
    const { colors } = useAppearance();
    const styles = homeStyles(colors);

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={props.accessibilityLabel ?? props.label}
            disabled={!props.onPress}
            onPress={props.onPress}
            style={({ pressed }) => [
                styles.button,
                props.primary && styles.primary,
                props.half && styles.half,
                props.compact && styles.compactButton,
                pressed && styles.pressed,
            ]}
        >
            {props.icon}
            <View style={styles.copy}>
                <Text
                    adjustsFontSizeToFit
                    numberOfLines={2}
                    style={[
                        styles.label,
                        (props.compact || props.half) && styles.shortLabel,
                        props.primary && styles.light,
                    ]}
                >
                    {props.label}
                </Text>
                {props.description && (
                    <Text
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        style={[styles.small, props.primary && styles.light]}
                    >
                        {props.description}
                    </Text>
                )}
            </View>
        </Pressable>
    );
}
