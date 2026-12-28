import type { ReactNode } from 'react';
import {
    Keyboard,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    Text,
    View,
} from 'react-native';

import { useAppearance } from '@/theme';

import { editorDialogStyles } from '@/components/editor/editorDialogStyles';
import { actionButtonStyles } from '@/components/navigation/actionButtonStyles';

interface EditorDialogProps {
    title: string;
    children: ReactNode;
    onClose: () => void;
}

export function EditorDialog(props: EditorDialogProps) {
    const { colors, t } = useAppearance();

    const styles = editorDialogStyles(colors);
    const controls = actionButtonStyles(colors);

    function close() {
        Keyboard.dismiss();
        props.onClose();
    }

    return (
        <Modal
            transparent
            onRequestClose={close}
        >
            <KeyboardAvoidingView
                behavior={Platform.select({ ios: 'padding' as const })}
                style={styles.overlay}
            >
                <View style={styles.center}>
                    <View style={styles.dialog}>
                        <View style={styles.header}>
                            <Text
                                accessibilityRole="header"
                                style={styles.title}
                            >
                                {props.title}
                            </Text>
                            <Pressable
                                accessibilityRole="button"
                                onPress={close}
                                style={styles.close}
                            >
                                <Text style={controls.label}>{t.close}</Text>
                            </Pressable>
                        </View>
                        <ScrollView
                            style={styles.scroll}
                            contentContainerStyle={styles.content}
                            keyboardDismissMode="on-drag"
                            keyboardShouldPersistTaps="handled"
                        >
                            {props.children}
                        </ScrollView>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}
