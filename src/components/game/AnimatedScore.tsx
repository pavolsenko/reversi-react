import { useEffect, useRef, useState } from 'react';
import { Animated, Platform } from 'react-native';

import { DevicePlatform } from '@/constants/platform';
import { useAppearance } from '@/theme';

import { gameStyles } from '@/components/game/gameStyles';

const scoreAnimation = { gain: 1.22, loss: 0.84, durationMs: 240 } as const;

interface AnimatedScoreProps {
    count: number;
}

export function AnimatedScore(props: AnimatedScoreProps) {
    const { colors, reducedMotion } = useAppearance();
    const [scale] = useState(() => new Animated.Value(1));
    const previous = useRef(props.count);

    useEffect(() => {
        if (reducedMotion) {
            previous.current = props.count;
            scale.setValue(1);
            return;
        }
        if (previous.current === props.count) {
            return;
        }

        scale.setValue(
            props.count > previous.current
                ? scoreAnimation.gain
                : scoreAnimation.loss,
        );
        previous.current = props.count;

        const animation = Animated.timing(scale, {
            toValue: 1,
            duration: scoreAnimation.durationMs,
            useNativeDriver: Platform.OS !== DevicePlatform.WEB,
        });

        animation.start();

        return () => animation.stop();
    }, [props.count, scale, reducedMotion]);

    return (
        <Animated.Text
            style={[gameStyles(colors).score, { transform: [{ scale }] }]}
        >
            {props.count}
        </Animated.Text>
    );
}
