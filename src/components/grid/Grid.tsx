import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Board, Move, Mode, VOID } from '@/interfaces/game';
import { boards } from '@/components/grid/finishes';
import { GridRow } from '@/components/grid/GridRow';
import { useAppearance } from '@/theme';

import { gridStyles } from '@/components/grid/gridStyles';

export interface GridProps {
    mode?: Mode;
    board: Board;
    moves: Move[];
    lastMove: Move | null;
    showMoves: boolean;
    onMove: (x: number, y: number) => void;
}

export function Grid(props: GridProps) {
    const { material } = useAppearance();

    const columns = props.board.length;
    const rows = props.board[0].length;
    const lineColor = boards[material].cell.borderColor;
    const holes = props.board
        .map((column, x) =>
            column
                .map((field, y) => (field === VOID ? `M${x} ${y}h1v1h-1Z` : ''))
                .join(''),
        )
        .join('');

    return (
        <View
            style={[
                gridStyles.board,
                { aspectRatio: columns / rows },
                !holes && { backgroundColor: lineColor },
            ]}
        >
            {holes ? (
                <Svg
                    aria-hidden={true}
                    pointerEvents="none"
                    style={StyleSheet.absoluteFill}
                    width="100%"
                    height="100%"
                    viewBox={`0 0 ${columns} ${rows}`}
                    preserveAspectRatio="none"
                >
                    <Path
                        d={`M0 0H${columns}V${rows}H0Z${holes}`}
                        fill={lineColor}
                        fillRule="evenodd"
                    />
                </Svg>
            ) : null}
            {props.board[0].map((_, y) => (
                <GridRow
                    mode={props.mode}
                    key={y}
                    y={y}
                    board={props.board}
                    moves={props.moves}
                    lastMove={props.lastMove}
                    showMoves={props.showMoves}
                    onMove={props.onMove}
                />
            ))}
        </View>
    );
}
