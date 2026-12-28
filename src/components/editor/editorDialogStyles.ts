import { StyleSheet } from 'react-native';

import { directionProperty, LayoutDirection } from '@/constants/layout';
import { fonts } from '@/fonts';
import { cornerRadius, themedStyles } from '@/theme';

export const editorDialogStyles = themedStyles((colors) =>
    StyleSheet.create({
        overlay: { flex: 1, backgroundColor: '#08141099' },
        center: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            padding: 20,
        },
        dialog: {
            width: '100%',
            maxWidth: 420,
            maxHeight: '100%',
            backgroundColor: colors.background,
            borderRadius: cornerRadius,
            paddingTop: 10,
        },
        scroll: { flexGrow: 0 },
        content: { padding: 16, paddingTop: 10, gap: 12 },
        header: {
            paddingHorizontal: 16,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
        },
        title: {
            fontFamily: fonts.black,
            fontSize: 22,
            color: colors.text,
            flexShrink: 1,
        },
        close: { minHeight: 44, minWidth: 44, justifyContent: 'center' },
        code: {
            [directionProperty]: LayoutDirection.LTR,
            textAlign: 'left',
            textAlignVertical: 'top',
            fontSize: 16,
            lineHeight: 22,
            minHeight: 116,
        },
        message: { fontFamily: fonts.medium, fontSize: 15, color: colors.text },
    }),
);
