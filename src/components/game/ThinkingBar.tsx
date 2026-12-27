import { useEffect, useState } from 'react';
import {
    Animated,
    Easing,
    StyleSheet,
    Platform,
    useWindowDimensions,
    View,
} from 'react-native';

import { useAppearance } from '@/theme';

export function ThinkingBar() {
    const { colors, t, reducedMotion } = useAppearance();
    const { width } = useWindowDimensions();
    const [progress] = useState(() => new Animated.Value(0));

    useEffect(() => {
        if (reducedMotion) return;

        const animation = Animated.loop(
            Animated.timing(progress, {
                toValue: 1,
                duration: 1100,
                easing: Easing.linear,
                useNativeDriver: Platform.OS !== 'web',
            }),
        );

        animation.start();

        return () => animation.stop();
    }, [progress, reducedMotion]);

    const translateX = progress.interpolate({
        inputRange: [0, 1],
        outputRange: [-width / 3, width],
    });

    return (
        <View
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={t.thinking}
            pointerEvents="none"
            style={[styles.track, { backgroundColor: colors.track }]}
        >
            <Animated.View
                style={{
                    flex: 1,
                    width: reducedMotion ? '100%' : width / 3,
                    backgroundColor: colors.accent,
                    transform: reducedMotion ? undefined : [{ translateX }],
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    track: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 4,
        overflow: 'hidden',
    },
});
