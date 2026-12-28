import { StyleSheet } from 'react-native';

import { fonts } from '@/fonts';
import { cornerRadius, themedStyles } from '@/theme';

import { controlHeight } from '@/components/navigation/segmentedControlStyles';

export const scoreGap = 8;

export const compactHeight = 520;

const footerGap = 8;

export const gameStyles = themedStyles((colors) =>
    StyleSheet.create({
        landscape: {
            flex: 1,
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'stretch',
            padding: 8,
            gap: 12,
        },
        controls: { flex: 0.5, maxWidth: 320, justifyContent: 'center' },
        compactMenu: { flexDirection: 'column', alignItems: 'center' },
        compactFooter: { paddingBottom: 0 },
        page: {
            flex: 1,
            alignItems: 'center',
            paddingHorizontal: 16,
            gap: 8,
        },
        boardSpace: {
            flex: 1,
            width: '100%',
            maxWidth: 540,
            alignItems: 'center',
        },
        content: { gap: scoreGap, position: 'absolute' },
        footer: {
            gap: footerGap,
            width: '100%',
            maxWidth: 572,
            alignSelf: 'center',
            paddingBottom: 16,
        },
        menu: {
            paddingVertical: 8,
            gap: 8,
            width: '100%',
            maxWidth: 572,
            alignSelf: 'center',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },

        hiddenStatus: { opacity: 0 },
        description: {
            height: controlHeight,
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
        statusTrack: {
            flexDirection: 'row',
            padding: 4,
            borderRadius: cornerRadius,
            backgroundColor: colors.track,
        },
    }),
);
