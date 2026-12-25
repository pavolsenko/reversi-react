import { Circle } from 'react-native-svg';

import { logo } from '@/components/home/logoStyles';

interface ViewDiscProps {
    x: number;
    y: number;
    white: boolean;
}

export function ViewDisc(props: ViewDiscProps) {
    return (
        <>
            <Circle
                cx={props.x}
                cy={props.y + 2}
                r={37}
                fill={props.white ? logo.rim : logo.shadow}
            />
            <Circle
                cx={props.x}
                cy={props.y - 2}
                r={37}
                fill={props.white ? logo.white : logo.black}
            />
        </>
    );
}
