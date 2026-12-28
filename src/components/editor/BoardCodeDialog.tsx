import { setStringAsync } from 'expo-clipboard';
import { useState } from 'react';
import {
    Keyboard,
    Platform,
    Text,
    TextInput,
    type TextInputKeyPressEvent,
    View,
} from 'react-native';

import { EditorDialog } from '@/components/editor/EditorDialog';
import { ActionButton } from '@/components/navigation/ActionButton';
import { MAX_BOARD_CODE_LENGTH } from '@/constants/game';
import { DevicePlatform } from '@/constants/platform';
import { decode } from '@/helpers/editor';
import type { Board } from '@/interfaces/game';
import { useAppearance } from '@/theme';

import { editorDialogStyles } from '@/components/editor/editorDialogStyles';
import { actionButtonStyles } from '@/components/navigation/actionButtonStyles';

const SUBMIT_BEHAVIOR = 'blurAndSubmit';

const ENTER_KEY = 'Enter';

function handleWebKeyPress(event: TextInputKeyPressEvent) {
    const key = event.nativeEvent;
    if (
        key instanceof KeyboardEvent &&
        key.key === ENTER_KEY &&
        !key.shiftKey &&
        !key.isComposing
    ) {
        event.preventDefault();
        Keyboard.dismiss();
    }
}

interface BoardCodeDialogProps {
    code: string;
    onImport: (board: Board) => void;
    onClose: () => void;
}

export function BoardCodeDialog(props: BoardCodeDialogProps) {
    const { colors, t } = useAppearance();
    const [input, setInput] = useState(props.code);
    const [copied, setCopied] = useState<boolean | null>(null);

    const styles = editorDialogStyles(colors);
    const controls = actionButtonStyles(colors);
    const code = input.trim();
    const changed = code !== props.code && code.length > 0;
    const imported = changed ? decode(code) : null;

    function changeCode(value: string) {
        setInput(value);
        setCopied(null);
    }

    async function copyCode() {
        Keyboard.dismiss();
        setCopied(await setStringAsync(code).catch(() => false));
    }

    function importBoard(board: Board) {
        Keyboard.dismiss();
        props.onImport(board);
    }

    return (
        <EditorDialog
            title={t.boardCode}
            onClose={props.onClose}
        >
            <TextInput
                accessibilityLabel={t.boardCode}
                style={[controls.input, styles.code]}
                value={input}
                onChangeText={changeCode}
                maxLength={MAX_BOARD_CODE_LENGTH}
                selectTextOnFocus
                autoCapitalize="none"
                autoCorrect={false}
                multiline
                returnKeyType="done"
                submitBehavior={SUBMIT_BEHAVIOR}
                onKeyPress={
                    Platform.OS === DevicePlatform.WEB
                        ? handleWebKeyPress
                        : undefined
                }
                onSubmitEditing={Keyboard.dismiss}
            />
            {changed && !imported && (
                <Text
                    accessibilityRole="alert"
                    style={styles.message}
                >
                    {t.invalidBoardCode}
                </Text>
            )}
            {copied === false && (
                <Text
                    accessibilityRole="alert"
                    style={styles.message}
                >
                    {t.copyFailed}
                </Text>
            )}
            <View style={controls.row}>
                <ActionButton
                    label={copied ? t.copied : t.copy}
                    disabled={!code}
                    onPress={copyCode}
                />
                <ActionButton
                    primary
                    label={t.importBoard}
                    onPress={imported ? () => importBoard(imported) : undefined}
                />
            </View>
        </EditorDialog>
    );
}
