import Svg, { Path, Circle } from 'react-native-svg';

import { useAppearance } from '@/theme';
import { boards, pieces } from '@/components/grid/finishes';
import { Board, WHITE, BLACK, VOID } from '@/interfaces/game';

const tileSize = 10;

const lineWidth = 1;

const discRadius = 4;

interface BoardPreviewProps {
    board: Board;
    size: number;
}

export function BoardPreview(props: BoardPreviewProps) {
    const { material, discs } = useAppearance();

    const { backgroundColor, borderColor } = boards[material].cell;
    const width = props.board.length;
    const height = props.board[0].length;
    const circles = [];
    let path = '';

    for (let x = 0; x < width; x++) {
        for (let y = 0; y < height; y++) {
            const field = props.board[x][y];

            if (field === VOID) {
                continue;
            }

            const left = x * tileSize + lineWidth / 2;
            const top = y * tileSize + lineWidth / 2;
            path += `M${left} ${top}h${tileSize}v${tileSize}h-${tileSize}Z`;

            if (field === WHITE || field === BLACK) {
                circles.push(
                    <Circle
                        key={x + '-' + y}
                        cx={left + tileSize / 2}
                        cy={top + tileSize / 2}
                        r={discRadius}
                        fill={pieces[discs][field].backgroundColor}
                    />,
                );
            }
        }
    }

    return (
        <Svg
            aria-hidden={true}
            width={props.size}
            height={props.size}
            viewBox={`0 0 ${width * tileSize + lineWidth} ${height * tileSize + lineWidth}`}
        >
            <Path
                d={path}
                fill={backgroundColor}
                stroke={borderColor}
                strokeWidth={lineWidth}
            />
            {circles}
        </Svg>
    );
}
