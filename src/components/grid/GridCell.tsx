import { memo } from 'react';
import { Pressable, View, Text } from 'react-native';

import { CellMarksIcon } from '@/components/icons/CellMarksIcon';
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
    const { t } = useAppearance();

    if (props.field === VOID)
        return <View style={[gridStyles.cell, gridStyles.hole]} />;

    const hint = props.showMoves && props.legal;
    const numbered = (props.value ?? 0) > 1;
    const lightDisc = props.field === WHITE;
    const label = String.fromCharCode(65 + props.x) + (props.y + 1);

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
                pressed && props.legal && gridStyles.pressed,
            ]}
        >
            {props.field !== EMPTY && <Disc player={props.field} />}
            {numbered && (
                <Text
                    accessible={false}
                    allowFontScaling={false}
                    style={[
                        gridStyles.value,
                        lightDisc && gridStyles.darkValue,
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
                        target={!!props.target}
                        hint={hint}
                        numbered={numbered}
                        lightDisc={lightDisc}
                    />
                </View>
            )}
        </Pressable>
    );
});
