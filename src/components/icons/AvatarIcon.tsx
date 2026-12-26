import Svg, { Circle, Path } from 'react-native-svg';

interface AvatarIconProps {
    size: number;
    color: string;
}

export function AvatarIcon(props: AvatarIconProps) {
    return (
        <Svg
            aria-hidden={true}
            width={props.size}
            height={props.size}
            viewBox="0 0 24 24"
            fill={props.color}
        >
            <Circle
                cx="12"
                cy="7"
                r="4.5"
            />
            <Path d="M3 21a9 7.5 0 0 1 18 0Z" />
        </Svg>
    );
}
