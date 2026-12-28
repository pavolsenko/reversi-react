import { Keyboard, Text, TextInput, View } from 'react-native';

import { EditorDialog } from '@/components/editor/EditorDialog';
import { SavedBoardRow } from '@/components/editor/SavedBoardRow';
import { ActionButton } from '@/components/navigation/ActionButton';
import { encode } from '@/helpers/editor';
import type { useBoards } from '@/hooks/useBoards';
import type { Board } from '@/interfaces/game';
import { useAppearance } from '@/theme';

import { boardLibraryDialogStyles } from '@/components/editor/boardLibraryDialogStyles';
import { actionButtonStyles } from '@/components/navigation/actionButtonStyles';

const maxBoardNameLength = 40;

interface BoardLibraryDialogProps {
    library: ReturnType<typeof useBoards>;
    board: Board;
    valid: boolean;
    name: string;
    onNameChange: (name: string) => void;
    onLoad: (board: Board, title: string) => void;
    onClose: () => void;
}

export function BoardLibraryDialog(props: BoardLibraryDialogProps) {
    const { colors, t } = useAppearance();

    const styles = boardLibraryDialogStyles(colors);
    const controls = actionButtonStyles(colors);
    const library = props.library;
    const saved = library.saved;
    const title = props.name.trim();
    const existing = saved?.get(title);
    const unchanged = existing && encode(existing) === encode(props.board);
    const saveLabel = unchanged ? t.saved : existing ? t.overwrite : t.save;

    function save() {
        Keyboard.dismiss();
        props.onNameChange(title);
        void library.persist(title, props.board);
    }

    function load(board: Board, name: string) {
        Keyboard.dismiss();
        props.onLoad(board, name);
    }

    return (
        <EditorDialog
            title={t.loadSave}
            onClose={props.onClose}
        >
            <View style={controls.row}>
                <TextInput
                    style={[controls.input, styles.nameInput]}
                    placeholderTextColor={colors.muted}
                    placeholder={t.boardName}
                    accessibilityLabel={t.boardName}
                    value={props.name}
                    onChangeText={props.onNameChange}
                    maxLength={maxBoardNameLength}
                    selectTextOnFocus
                    returnKeyType="done"
                    onSubmitEditing={Keyboard.dismiss}
                />
                <ActionButton
                    primary
                    label={saveLabel}
                    disabled={
                        !saved ||
                        library.busy ||
                        !title ||
                        !props.valid ||
                        unchanged
                    }
                    onPress={save}
                />
            </View>
            {!props.valid && <Text style={styles.note}>{t.noMoves}</Text>}
            {library.error && (
                <Text
                    accessibilityRole="alert"
                    style={styles.note}
                >
                    {t.storageError}
                </Text>
            )}
            <Text style={styles.section}>{t.savedBoards}</Text>
            {saved?.size === 0 && (
                <Text style={styles.note}>{t.noSavedBoards}</Text>
            )}
            {saved &&
                Array.from(saved, ([name, board]) => (
                    <SavedBoardRow
                        key={name}
                        name={name}
                        board={board}
                        busy={library.busy}
                        onLoad={() => load(board, name)}
                        onDelete={() => library.persist(name, null)}
                    />
                ))}
        </EditorDialog>
    );
}
