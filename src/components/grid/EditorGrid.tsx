import { Pressable, View } from 'react-native';

import { Board, WHITE, BLACK, VOID } from '@/interfaces/game';
import { useAppearance } from '@/theme';

import { editorStyles } from '@/components/editor/editorStyles';

interface EditorGridProps {
    board: Board;
    onPaint: (x: number, y: number) => void;
}

export function EditorGrid(props: EditorGridProps) {
    const { colors, t } = useAppearance();
    const styles = editorStyles(colors);
    const ratio = props.board.length / props.board[0].length;
    return (
        <View
            style={[
                styles.grid,
                {
                    width: ratio >= 1 ? '100%' : `${ratio * 100}%`,
                    aspectRatio: ratio,
                },
            ]}
        >
            {props.board[0].map((_, y) => (
                <View
                    key={y}
                    style={styles.line}
                >
                    {props.board.map((column, x) => {
                        const field = column[y];
                        return (
                            <Pressable
                                key={x}
                                accessibilityRole="button"
                                accessibilityLabel={
                                    String.fromCharCode(65 + x) +
                                    (y + 1) +
                                    ', ' +
                                    t[field]
                                }
                                style={[
                                    styles.cell,
                                    field === VOID && styles.hole,
                                ]}
                                onPress={() => props.onPaint(x, y)}
                            >
                                {(field === WHITE || field === BLACK) && (
                                    <View
                                        style={[styles.disc, styles[field]]}
                                    />
                                )}
                            </Pressable>
                        );
                    })}
                </View>
            ))}
        </View>
    );
}
