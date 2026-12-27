import { View } from 'react-native';

import { GameMode } from '@/interfaces/game';
import { squareValue } from '@/helpers/game';
import type { GridProps } from '@/components/grid/Grid';
import { GridCell } from '@/components/grid/GridCell';

import { gridStyles } from '@/components/grid/gridStyles';

interface GridRowProps extends GridProps {
    y: number;
}

export function GridRow(props: GridRowProps) {
    return (
        <View style={gridStyles.row}>
            {props.board.map((column, x) => {
                const value =
                    props.mode === GameMode.TERRITORY ||
                    props.mode === GameMode.DOMINATION
                        ? squareValue(props.board, x, props.y, props.mode)
                        : 0;

                return (
                    <GridCell
                        key={x}
                        value={value}
                        target={
                            props.mode === GameMode.DOMINATION && value === 1
                        }
                        x={x}
                        y={props.y}
                        field={column[props.y]}
                        legal={props.moves.some(
                            (move) => move.x === x && move.y === props.y,
                        )}
                        lastMove={
                            props.lastMove?.x === x &&
                            props.lastMove.y === props.y
                        }
                        showMoves={props.showMoves}
                        onMove={props.onMove}
                    />
                );
            })}
        </View>
    );
}
