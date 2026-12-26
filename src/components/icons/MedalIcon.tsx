import Svg, { Path, Circle } from 'react-native-svg';

import { Difficulty } from '@/interfaces/game';

interface MedalIconProps {
    level: Difficulty;
    size: number;
}

const colors = ['#be713b', '#99a8b7', '#e7ab1b'];

export function MedalIcon(props: MedalIconProps) {
    return (
        <Svg
            aria-hidden={true}
            width={props.size}
            height={props.size}
            viewBox="0 0 24 24"
        >
            <Path
                d="M3 1H10L12 6L14 1H21L15 12H9Z"
                fill="#418a78"
            />
            <Circle
                cx={12}
                cy={15}
                r={8}
                fill={colors[props.level]}
            />
            <Circle
                cx={12}
                cy={15}
                r={5}
                stroke="#fff9df"
                fill="none"
            />
        </Svg>
    );
}
