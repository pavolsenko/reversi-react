import Svg, { Path, Circle } from 'react-native-svg';

import { useAppearance } from '@/theme';
import { boards, pieces } from '@/components/grid/finishes';
import { Board, WHITE, BLACK, VOID } from '@/interfaces/game';

interface BoardPreviewProps {
    board: Board;
    size: number;
}

export function BoardPreview(props: BoardPreviewProps) {
    const { material, discs } = useAppearance();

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

            path += 'M' + x * 10 + ' ' + y * 10 + 'h9v9h-9Z';
            if (field === WHITE || field === BLACK) {
                circles.push(
                    <Circle
                        key={x + '-' + y}
                        cx={x * 10 + 4.5}
                        cy={y * 10 + 4.5}
                        r={4}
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
            viewBox={'0 0 ' + (width * 10 - 1) + ' ' + (height * 10 - 1)}
        >
            <Path
                d={path}
                fill={boards[material].cell.backgroundColor}
            />
            {circles}
        </Svg>
    );
}
