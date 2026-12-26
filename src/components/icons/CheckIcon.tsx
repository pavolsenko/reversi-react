import Svg, { Path } from 'react-native-svg';

interface CheckIconProps {
    color: string;
}

export function CheckIcon(props: CheckIconProps) {
    return (
        <Svg
            width={16}
            height={16}
            viewBox="0 0 20 20"
        >
            <Path
                d="m3.5 10.5 4 4 9-9"
                fill="none"
                stroke={props.color}
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </Svg>
    );
}
