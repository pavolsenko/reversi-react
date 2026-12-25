import { useEffect, useRef, useState } from 'react';
import { Animated, Platform } from 'react-native';

import { Player, WHITE } from '@/interfaces/game';

import { gridStyles } from '@/components/grid/gridStyles';

interface DiscProps {
    player: Player;
}

export function Disc(props: DiscProps) {
    const previous = useRef(props.player);
    const [flip] = useState(
        () => new Animated.Value(props.player === WHITE ? 0 : 1),
    );

    useEffect(() => {
        if (previous.current === props.player) return;

        previous.current = props.player;

        const animation = Animated.timing(flip, {
            toValue: props.player === WHITE ? 0 : 1,
            duration: 150,
            useNativeDriver: Platform.OS !== 'web',
        });

        animation.start();

        return () => animation.stop();
    }, [flip, props.player]);

    const scaleX = flip.interpolate({
        inputRange: [0, 0.5, 1],
        outputRange: [1, 0, 1],
    });

    const opacity = flip.interpolate({
        inputRange: [0.49, 0.51],
        outputRange: [0, 1],
        extrapolate: 'clamp',
    });

    return (
        <Animated.View style={[gridStyles.disc, { transform: [{ scaleX }] }]}>
            <Animated.View style={[gridStyles.face, gridStyles.white]} />
            <Animated.View
                style={[gridStyles.face, gridStyles.black, { opacity }]}
            />
        </Animated.View>
    );
}
