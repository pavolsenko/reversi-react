import { StyleSheet } from 'react-native';

import { directionProperty, LayoutDirection } from '@/constants/layout';
import { fonts } from '@/fonts';
import { cornerRadius, themedStyles } from '@/theme';

import { logo } from '@/components/home/logoStyles';

export const homeStyles = themedStyles((colors) =>
    StyleSheet.create({
        page: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 24,
            paddingVertical: 16,
            gap: 24,
        },
        actions: { width: '100%', maxWidth: 340, gap: 12 },
        compactPage: { paddingVertical: 6, paddingHorizontal: 12, gap: 12 },
        landscape: { flexDirection: 'row' },
        brand: { flexShrink: 1, alignItems: 'center', gap: 12, width: '100%' },
        side: { flex: 1, maxWidth: 340, maxHeight: '100%' },
        tight: { gap: 6 },
        button: {
            [directionProperty]: LayoutDirection.LTR,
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
        row: { flexDirection: 'row', gap: 10 },
        half: { flex: 1, paddingHorizontal: 8, gap: 6 },
        compactButton: {
            minHeight: 48,
            paddingVertical: 4,
            paddingHorizontal: 8,
            gap: 6,
        },
        shortLabel: { fontSize: 16 },
        smallTitle: { fontSize: 32, letterSpacing: -1 },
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
        },
        center: {
            flexShrink: 1,
            width: logo.size,
            height: logo.size,
            maxWidth: '85%',
            marginVertical: 6,
            transform: [{ rotate: '-8deg' }],
        },
    }),
);
