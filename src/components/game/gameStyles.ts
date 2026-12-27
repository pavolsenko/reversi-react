import { StyleSheet } from 'react-native';

import { fonts } from '@/fonts';
import { cornerRadius, themedStyles } from '@/theme';

export const footerHeight = 50;

export const footerGap = 8;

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
            gap: footerGap,
            width: '100%',
            maxWidth: 572,
            alignSelf: 'center',
            paddingHorizontal: 16,
            paddingBottom: 16,
        },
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

        hiddenStatus: { opacity: 0 },
        description: {
            height: footerHeight,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 12,
        },
        status: { textAlign: 'center', flexShrink: 1, lineHeight: 20 },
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
            minHeight: footerHeight - 8,
            paddingVertical: 10,
            alignItems: 'center',
            borderRadius: cornerRadius,
        },
        selected: { backgroundColor: colors.accent },
        active: { color: colors.onAccent },
    }),
);
