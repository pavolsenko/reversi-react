import { View } from 'react-native';

import { Board, Move } from '@/interfaces/game';
import { GridRow } from '@/components/grid/GridRow';

import { gridStyles } from '@/components/grid/gridStyles';

export interface GridProps {
    board: Board;
    moves: Move[];
    lastMove: Move | null;
    showMoves: boolean;
    onMove: (x: number, y: number) => void;
}

export function Grid(props: GridProps) {
    return (
        <View style={gridStyles.board}>
            {props.board[0].map((_, y) => (
                <GridRow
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
