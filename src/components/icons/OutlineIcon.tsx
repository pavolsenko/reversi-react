import Svg, { Path } from 'react-native-svg';

interface OutlineIconProps {
    color: string;
    path: string;
    size: number;
}

export function OutlineIcon(props: OutlineIconProps) {
    return (
        <Svg
            accessible={false}
            width={props.size}
            height={props.size}
            viewBox="0 0 24 24"
        >
            <Path
                d={props.path}
                fill="none"
                stroke={props.color}
                strokeWidth={1.9}
                strokeLinejoin="round"
                strokeLinecap="round"
            />
        </Svg>
    );
}
