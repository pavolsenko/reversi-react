import { useAppearance } from '@/theme';
import { Pressable, View } from 'react-native';
import { isValidMove } from '@/helpers/board';
import { Board, EMPTY, WHITE } from '@/interfaces/game';
import { gridStyles } from './gridStyles';

interface GridProps {
    board: Board;
    enabled: boolean;
    showMoves: boolean;
    onMove: (x: number, y: number) => void;
}

export function Grid({ board, enabled, showMoves, onMove }: GridProps) {
    const { t } = useAppearance();
    return (
        <View style={gridStyles.board}>
            {board[0].map((_, y) => (
                <View
                    key={y}
                    style={gridStyles.row}
                >
                    {board.map((column, x) => {
                        const field = column[y];
                        const legal =
                            enabled && isValidMove(board, { x, y }, WHITE);
                        const hint = showMoves && legal;
                        const label = String.fromCharCode(65 + x) + (y + 1);
                        return (
                            <Pressable
                                key={x}
                                accessibilityRole="button"
                                accessibilityLabel={
                                    label + ', ' + (hint ? t.legal : t[field])
                                }
                                disabled={!legal}
                                onPress={() => onMove(x, y)}
                                style={({ pressed }) => [
                                    gridStyles.cell,
                                    pressed && legal && gridStyles.pressed,
                                ]}
                            >
                                {field !== EMPTY ? (
                                    <View
                                        style={[
                                            gridStyles.disc,
                                            field === WHITE
                                                ? gridStyles.white
                                                : gridStyles.black,
                                        ]}
                                    />
                                ) : (
                                    hint && <View style={gridStyles.hint} />
                                )}
                            </Pressable>
                        );
                    })}
                </View>
            ))}
        </View>
    );
}
