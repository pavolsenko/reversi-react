import { useEffect, useRef, useState } from 'react';
import { Animated, Platform } from 'react-native';

import { useAppearance } from '@/theme';

import { gameStyles } from '@/components/game/gameStyles';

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
        if (previous.current === props.count) return;

        scale.setValue(props.count > previous.current ? 1.22 : 0.84);
        previous.current = props.count;

        const animation = Animated.timing(scale, {
            toValue: 1,
            duration: 240,
            useNativeDriver: Platform.OS !== 'web',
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
