import { StyleSheet } from 'react-native';

import { cornerRadius, themedStyles } from '@/theme';
import { fonts } from '@/fonts';

export const gameDialogStyles = themedStyles((colors) =>
    StyleSheet.create({
        medal: { alignItems: 'center', gap: 4 },
        overlay: {
            flexGrow: 1,
            paddingVertical: 20,
            backgroundColor: '#08141099',
            alignItems: 'center',
            justifyContent: 'center',
        },
        dialog: {
            backgroundColor: colors.surface,
            padding: 28,
            borderRadius: cornerRadius,
            gap: 16,
            width: '85%',
            maxWidth: 360,
        },
        button: {
            borderRadius: cornerRadius,
            padding: 14,
            backgroundColor: colors.track,
        },
        primary: { backgroundColor: colors.accent },
        pressed: { opacity: 0.75 },
        label: {
            fontSize: 17,
            fontFamily: fonts.bold,
            textAlign: 'center',
            color: colors.accent,
        },
        primaryLabel: { color: colors.onAccent },
        title: {
            color: colors.text,
            fontFamily: fonts.black,
            fontSize: 26,
            textAlign: 'center',
        },
        score: {
            fontFamily: fonts.medium,
            color: colors.text,
            textAlign: 'center',
            fontSize: 18,
        },
    }),
);
