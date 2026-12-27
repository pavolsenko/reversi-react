import { useEffect, useRef, useState } from 'react';
import { Animated, Platform } from 'react-native';

import { DevicePlatform } from '@/constants/platform';
import { useAppearance } from '@/theme';
import { pieces } from '@/components/grid/finishes';
import { Player, WHITE } from '@/interfaces/game';

import { gridStyles } from '@/components/grid/gridStyles';

const flipDurationMs = 150;

const flipTransition = [0.49, 0.51];

interface DiscProps {
    player: Player;
}

export function Disc(props: DiscProps) {
    const { discs, reducedMotion } = useAppearance();
    const previous = useRef(props.player);
    const [flip] = useState(
        () => new Animated.Value(props.player === WHITE ? 0 : 1),
    );

    useEffect(() => {
        if (reducedMotion) {
            previous.current = props.player;
            flip.setValue(props.player === WHITE ? 0 : 1);
            return;
        }
        if (previous.current === props.player) {
            return;
        }

        previous.current = props.player;

        const animation = Animated.timing(flip, {
            toValue: props.player === WHITE ? 0 : 1,
            duration: flipDurationMs,
            useNativeDriver: Platform.OS !== DevicePlatform.WEB,
        });

        animation.start();

        return () => animation.stop();
    }, [flip, props.player, reducedMotion]);

    const scaleX = flip.interpolate({
        inputRange: [0, 0.5, 1],
        outputRange: [1, 0, 1],
    });

    const opacity = flip.interpolate({
        inputRange: flipTransition,
        outputRange: [0, 1],
        extrapolate: 'clamp',
    });

    const lightOpacity = flip.interpolate({
        inputRange: flipTransition,
        outputRange: [1, 0],
        extrapolate: 'clamp',
    });

    return (
        <Animated.View style={[gridStyles.disc, { transform: [{ scaleX }] }]}>
            <Animated.View
                style={[
                    gridStyles.face,
                    pieces[discs].white,
                    { opacity: lightOpacity },
                ]}
            />
            <Animated.View
                style={[gridStyles.face, pieces[discs].black, { opacity }]}
            />
        </Animated.View>
    );
}
