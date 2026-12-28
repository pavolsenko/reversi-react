import { StyleSheet } from 'react-native';

import { fonts } from '@/fonts';
import { cornerRadius, themedStyles } from '@/theme';

export const actionButtonStyles = themedStyles((colors) =>
    StyleSheet.create({
        row: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 6,
        },
        label: {
            fontFamily: fonts.bold,
            color: colors.accent,
            textAlign: 'center',
            flexShrink: 1,
        },
        button: {
            backgroundColor: colors.surface,
            borderRadius: cornerRadius,
            borderWidth: 1,
            borderColor: colors.border,
            minHeight: 42,
            minWidth: 40,
            paddingHorizontal: 10,
            justifyContent: 'center',
            flexGrow: 1,
            maxWidth: '100%',
        },
        withIcon: {
            flexDirection: 'row',
            alignItems: 'center',
            minHeight: 52,
            gap: 10,
        },
        active: { backgroundColor: colors.accent },
        light: { color: colors.onAccent },
        dim: { opacity: 0.45 },
        input: {
            backgroundColor: colors.surface,
            color: colors.text,
            fontFamily: fonts.medium,
            padding: 12,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: cornerRadius,
            minHeight: 46,
        },
    }),
);
