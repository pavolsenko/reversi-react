import { StyleSheet } from 'react-native';

import { fonts } from '@/fonts';
import { cornerRadius, themedStyles } from '@/theme';

export const menuIconSize = 24;

export const gameStyles = themedStyles((colors) =>
    StyleSheet.create({
        landscape: {
            flexGrow: 1,
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            padding: 8,
            gap: 12,
        },
        controls: { flex: 1, maxWidth: 320 },
        compactMenu: { paddingVertical: 4 },
        compactFooter: { paddingBottom: 0 },
        vertical: { flexDirection: 'column', gap: 4 },
        page: {
            flexGrow: 1,
            alignItems: 'center',
            paddingHorizontal: 16,
            paddingBottom: 16,
            paddingTop: 8,
        },
        content: {
            width: '100%',
            maxWidth: 540,
            flexGrow: 1,
            justifyContent: 'center',
            gap: 8,
        },
        footer: {
            width: '100%',
            maxWidth: 572,
            alignSelf: 'center',
            paddingHorizontal: 16,
            paddingBottom: 16,
        },
        menuButton: {
            borderRadius: cornerRadius,
            backgroundColor: colors.track,
            width: 44,
            height: 44,
            alignItems: 'center',
            justifyContent: 'center',
        },
        pressed: { opacity: 0.7 },
        menu: {
            paddingVertical: 8,
            gap: 8,
            width: '100%',
            maxWidth: 572,
            alignSelf: 'center',
            paddingHorizontal: 16,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },

        disabled: { opacity: 0.45 },
        hiddenStatus: { opacity: 0 },
        status: {
            textAlign: 'center',
            color: colors.accent,
            fontFamily: fonts.bold,
            fontSize: 17,
        },
        scoreboard: {
            flexDirection: 'row',
            justifyContent: 'space-between',
        },
        scoreGroup: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
        },
        score: {
            fontSize: 30,
            fontFamily: fonts.black,
            color: colors.text,
            fontVariant: ['tabular-nums'],
        },
        disc: {
            width: 32,
            height: 32,
            borderRadius: 16,
            borderWidth: 1,
            borderBottomWidth: 3,
        },
        white: { backgroundColor: '#fffdf3', borderColor: '#bfbeb1' },
        black: { backgroundColor: '#192522', borderColor: '#526962' },
        label: { fontSize: 16, fontFamily: fonts.medium, color: colors.text },
        levels: {
            flexDirection: 'row',
            padding: 4,
            borderRadius: cornerRadius,
            backgroundColor: colors.track,
        },
        level: {
            flexGrow: 1,
            flexBasis: 0,
            minHeight: 42,
            paddingVertical: 10,
            alignItems: 'center',
            borderRadius: cornerRadius,
        },
        selected: { backgroundColor: colors.accent },
        active: { color: colors.onAccent },
    }),
);
