import { StyleSheet } from 'react-native';

import { fonts } from '@/fonts';
import { cornerRadius, themedStyles } from '@/theme';

export const homeStyles = themedStyles((colors) =>
    StyleSheet.create({
        page: {
            flexGrow: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 24,
            paddingVertical: 40,
        },
        actions: { width: '100%', maxWidth: 340, marginTop: 36, gap: 12 },
        button: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 22,
            paddingVertical: 12,
            minHeight: 70,
            gap: 16,
            backgroundColor: colors.surface,
            borderRadius: cornerRadius,
            borderWidth: 1,
            borderColor: colors.border,
        },
        primary: { backgroundColor: colors.accent, borderColor: colors.accent },
        pressed: { opacity: 0.75 },
        copy: { flex: 1, gap: 2 },
        label: { fontFamily: fonts.bold, fontSize: 19, color: colors.accent },
        small: { fontFamily: fonts.medium, fontSize: 14, color: colors.muted },
        light: { color: colors.onAccent },
        title: {
            fontSize: 46,
            textAlign: 'center',
            fontFamily: fonts.black,
            letterSpacing: -2.5,
            color: colors.text,
        },
        subtitle: { color: colors.accent },
        tagline: {
            fontFamily: fonts.medium,
            fontSize: 18,
            color: colors.muted,
            textAlign: 'center',
            marginTop: 12,
        },
        center: { marginTop: 32, transform: [{ rotate: '-8deg' }] },
    }),
);
