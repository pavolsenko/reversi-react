import { useEffect, useState } from 'react';
import { Animated, Easing, Platform } from 'react-native';

import { DevicePlatform } from '@/constants/platform';
import { useAppearance } from '@/theme';

const entrance = { durationMs: 180, offsetY: -6 } as const;

export function useDialogAnimation(visible: boolean) {
    const { reducedMotion } = useAppearance();
    const [progress] = useState(() => new Animated.Value(0));

    useEffect(() => {
        if (!visible || reducedMotion) {
            progress.setValue(0);
            return;
        }

        const animation = Animated.timing(progress, {
            toValue: 1,
            duration: entrance.durationMs,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: Platform.OS !== DevicePlatform.WEB,
        });
        animation.start();

        return () => {
            animation.stop();
        };
    }, [progress, reducedMotion, visible]);

    if (reducedMotion) {
        return {};
    }

    const translateY = progress.interpolate({
        inputRange: [0, 1],
        outputRange: [entrance.offsetY, 0],
    });

    return {
        overlay: { opacity: progress },
        panel: { transform: [{ translateY }] },
    };
}
