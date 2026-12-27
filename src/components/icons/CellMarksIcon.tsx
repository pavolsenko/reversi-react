import Svg, { Circle } from 'react-native-svg';

interface CellMarksIconProps {
    target: boolean;
    hint: boolean;
    numbered: boolean;
    darkMarks: boolean;
}

export function CellMarksIcon(props: CellMarksIconProps) {
    const hintColor = props.darkMarks ? '#18374b' : '#c5f1c8';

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
                    stroke={props.darkMarks ? '#192522' : '#fffdf3'}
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
                    fill={props.numbered ? 'none' : hintColor}
                    stroke={props.numbered ? hintColor : 'none'}
                    strokeWidth={4}
                />
            )}
        </Svg>
    );
}
