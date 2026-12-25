import { memo } from 'react';
import { Pressable, View } from 'react-native';

import { Disc } from '@/components/grid/Disc';
import { EMPTY, Field, Move } from '@/interfaces/game';
import { useAppearance } from '@/theme';

import { gridStyles } from '@/components/grid/gridStyles';

interface GridCellProps extends Move {
    field: Field;
    legal: boolean;
    lastMove: boolean;
    showMoves: boolean;
    onMove: (x: number, y: number) => void;
}

export const GridCell = memo(function GridCell(props: GridCellProps) {
    const { t } = useAppearance();

    const hint = props.showMoves && props.legal;

    const label = String.fromCharCode(65 + props.x) + (props.y + 1);

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={
                label +
                ', ' +
                (hint ? t.legal : t[props.field]) +
                (props.lastMove ? ', ' + t.lastMove : '')
            }
            disabled={!props.legal}
            onPress={() => props.onMove(props.x, props.y)}
            style={({ pressed }) => [
                gridStyles.cell,
                pressed && props.legal && gridStyles.pressed,
            ]}
        >
            {props.field !== EMPTY && <Disc player={props.field} />}
            {props.lastMove && <View style={gridStyles.marker} />}
            {hint && <View style={gridStyles.hint} />}
        </Pressable>
    );
});
