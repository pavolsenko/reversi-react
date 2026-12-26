import Svg, { Circle } from 'react-native-svg';

interface CellMarksIconProps {
    target: boolean;
    hint: boolean;
    numbered: boolean;
    lightDisc: boolean;
}

export function CellMarksIcon(props: CellMarksIconProps) {
    return (
        <Svg
            aria-hidden={true}
            width="100%"
            height="100%"
            viewBox="0 0 100 100"
        >
            {props.target && (
                <Circle
                    testID="cell-mark"
                    cx={50}
                    cy={50}
                    r={19}
                    fill="none"
                    stroke={props.lightDisc ? '#192522' : '#fffdf3'}
                    strokeWidth={4}
                    opacity={0.48}
                />
            )}
            {props.hint && (
                <Circle
                    testID="cell-mark"
                    cx={50}
                    cy={50}
                    r={props.numbered ? 39 : 10.5}
                    fill={props.numbered ? 'none' : '#c5f1c8'}
                    stroke={props.numbered ? '#c5f1c8' : 'none'}
                    strokeWidth={4}
                />
            )}
        </Svg>
    );
}
