import { memo } from 'react';
import { Pressable, View, Text } from 'react-native';

import { squareLabel } from '@/helpers/board';
import { CellMarksIcon } from '@/components/icons/CellMarksIcon';
import { boards } from '@/components/grid/finishes';
import { BoardGrain } from '@/components/grid/BoardGrain';
import { Disc } from '@/components/grid/Disc';
import { EMPTY, VOID, WHITE, Field, Move } from '@/interfaces/game';
import { useAppearance } from '@/theme';

import { gridStyles } from '@/components/grid/gridStyles';

interface GridCellProps extends Move {
    value?: number;
    target?: boolean;
    field: Field;
    legal: boolean;
    lastMove: boolean;
    showMoves: boolean;
    onMove: (x: number, y: number) => void;
}

export const GridCell = memo(function GridCell(props: GridCellProps) {
    const { t, material } = useAppearance();

    if (props.field === VOID) {
        return <View style={[gridStyles.cell, gridStyles.hole]} />;
    }

    const hint = props.showMoves && props.legal;
    const numbered = (props.value ?? 0) > 1;
    const board = boards[material];
    const darkMarks =
        props.field === WHITE || (props.field === EMPTY && board.pale);
    const label = squareLabel(props.x, props.y);

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={
                label +
                ', ' +
                (hint ? t.legal : t[props.field]) +
                (props.value ? ', +' + props.value : '') +
                (props.lastMove ? ', ' + t.lastMove : '')
            }
            disabled={!props.legal}
            onPress={() => props.onMove(props.x, props.y)}
            style={({ pressed }) => [
                gridStyles.cell,
                { backgroundColor: board.cell.borderColor },
                pressed && props.legal && gridStyles.pressed,
            ]}
        >
            <View
                pointerEvents="none"
                style={[
                    gridStyles.surface,
                    { backgroundColor: board.cell.backgroundColor },
                ]}
            >
                <BoardGrain material={material} />
            </View>
            {props.field !== EMPTY && <Disc player={props.field} />}
            {numbered && (
                <Text
                    accessible={false}
                    allowFontScaling={false}
                    style={[
                        gridStyles.value,
                        darkMarks && gridStyles.darkValue,
                    ]}
                >
                    {props.value}
                </Text>
            )}
            {props.lastMove && (
                <View
                    style={[
                        gridStyles.marker,
                        numbered && gridStyles.offsetMarker,
                    ]}
                />
            )}
            {(hint || props.target) && (
                <View
                    pointerEvents="none"
                    style={gridStyles.marks}
                >
                    <CellMarksIcon
                        target={props.target ?? false}
                        hint={hint}
                        numbered={numbered}
                        darkMarks={darkMarks}
                    />
                </View>
            )}
        </Pressable>
    );
});
