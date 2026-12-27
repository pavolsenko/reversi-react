import { StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { boards } from '@/components/grid/finishes';
import type { Preferences } from '@/helpers/preferences';

interface BoardGrainProps {
    material: Preferences['material'];
}

export function BoardGrain(props: BoardGrainProps) {
    const board = boards[props.material];

    if (!board.grain) {
        return null;
    }

    return (
        <Svg
            aria-hidden={true}
            pointerEvents="none"
            style={StyleSheet.absoluteFill}
            width="100%"
            height="100%"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
        >
            <Path
                d={board.grain}
                fill="none"
                stroke={board.pale ? '#253442' : '#ffffff'}
                strokeOpacity={0.14}
                strokeWidth={2}
            />
        </Svg>
    );
}
