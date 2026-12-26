import Svg, { Path } from 'react-native-svg';

interface HeartIconProps {
    color: string;
    filled: boolean;
}

export function HeartIcon(props: HeartIconProps) {
    return (
        <Svg
            aria-hidden={true}
            width={21}
            height={21}
            viewBox="0 0 24 24"
        >
            <Path
                d="M12 21L4 13C-2 6 6 0 12 6C18 0 26 6 20 13Z"
                stroke={props.color}
                strokeWidth={2}
                strokeLinejoin="round"
                fill={props.filled ? props.color : 'none'}
            />
        </Svg>
    );
}
