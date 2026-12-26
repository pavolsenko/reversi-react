import Svg, { Path } from 'react-native-svg';

interface PlayIconProps {
    color: string;
}

export function PlayIcon(props: PlayIconProps) {
    return (
        <Svg
            width={32}
            height={32}
            viewBox="0 0 24 24"
        >
            <Path
                fill={props.color}
                d="M6 4Q6 2 8 3L21 11Q22.5 12 21 13L8 21Q6 22 6 20Z"
            />
        </Svg>
    );
}
