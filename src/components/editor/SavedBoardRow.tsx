import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { BoardPreview } from '@/components/grid/BoardPreview';
import { TrashIcon } from '@/components/icons/TrashIcon';
import { ActionButton } from '@/components/navigation/ActionButton';
import type { Board } from '@/interfaces/game';
import { useAppearance } from '@/theme';

import { boardLibraryDialogStyles } from '@/components/editor/boardLibraryDialogStyles';
import { actionButtonStyles } from '@/components/navigation/actionButtonStyles';

const previewSize = 42;

interface SavedBoardRowProps {
    name: string;
    board: Board;
    busy: boolean;
    onLoad: () => void;
    onDelete: () => void;
}

export function SavedBoardRow(props: SavedBoardRowProps) {
    const { colors, t } = useAppearance();
    const [confirming, setConfirming] = useState(false);

    const styles = boardLibraryDialogStyles(colors);
    const controls = actionButtonStyles(colors);

    if (confirming) {
        return (
            <View style={styles.confirm}>
                <Text style={styles.name}>
                    {t.remove} · {props.name}
                </Text>
                <View style={controls.row}>
                    <ActionButton
                        label={t.no}
                        onPress={() => setConfirming(false)}
                    />
                    <ActionButton
                        label={t.yes}
                        disabled={props.busy}
                        onPress={props.onDelete}
                    />
                </View>
            </View>
        );
    }

    return (
        <View style={styles.row}>
            <BoardPreview
                board={props.board}
                size={previewSize}
            />
            <View style={styles.details}>
                <Text style={styles.name}>{props.name}</Text>
                <Text style={styles.note}>
                    {props.board.length} × {props.board[0].length}
                </Text>
            </View>
            <Pressable
                accessibilityRole="button"
                accessibilityLabel={t.remove + ', ' + props.name}
                disabled={props.busy}
                onPress={() => setConfirming(true)}
                style={styles.remove}
            >
                <TrashIcon color={colors.muted} />
            </Pressable>
            <Pressable
                accessibilityRole="button"
                accessibilityLabel={t.load + ', ' + props.name}
                disabled={props.busy}
                onPress={props.onLoad}
                style={styles.load}
            >
                <Text style={controls.label}>{t.load}</Text>
            </Pressable>
        </View>
    );
}
