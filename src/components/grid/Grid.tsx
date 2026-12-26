import { View } from 'react-native';

import { Board, Move, Mode } from '@/interfaces/game';
import { GridRow } from '@/components/grid/GridRow';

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
    return (
        <View
            style={[
                gridStyles.board,
                { aspectRatio: props.board.length / props.board[0].length },
            ]}
        >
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
