import Svg, { Rect, Path } from 'react-native-svg';

import { ViewDisc } from '@/components/home/ViewDisc';
import { cornerRadius } from '@/theme';

import { logo } from '@/components/home/logoStyles';

export function Logo() {
    return (
        <Svg
            width={logo.size}
            height={logo.size}
            viewBox="0 0 200 200"
        >
            <Rect
                x="2"
                y="6"
                width="196"
                height="192"
                rx={cornerRadius}
                fill={logo.edge}
            />
            <Rect
                x="2"
                y="2"
                width="196"
                height="192"
                rx={cornerRadius}
                fill={logo.green}
            />
            <Path
                d="M100 2V194 M2 98H198"
                stroke={logo.edge}
                strokeWidth={3}
            />
            {[0, 1, 2, 3].map((i) => {
                const x = i % 2 ? 149 : 51;
                const y = i < 2 ? 50 : 146;
                const white = i === 0 || i === 3;

                return (
                    <ViewDisc
                        key={i}
                        x={x}
                        y={y}
                        white={white}
                    />
                );
            })}
        </Svg>
    );
}
