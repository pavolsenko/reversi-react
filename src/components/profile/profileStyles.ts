import { StyleSheet } from 'react-native';

import { fonts } from '@/fonts';
import { cornerRadius, themedStyles } from '@/theme';

export const iconSize = 58;

export const profileStyles = themedStyles((colors) =>
    StyleSheet.create({
        page: { alignItems: 'center', paddingVertical: 36, gap: 16 },
        row: {
            width: '85%',
            maxWidth: 360,
            flexDirection: 'row',
            justifyContent: 'space-between',
            padding: 14,
            backgroundColor: colors.surface,
            borderRadius: cornerRadius,
        },
        heading: {
            fontSize: 21,
            fontFamily: fonts.bold,
            color: colors.text,
            marginTop: 8,
            textAlign: 'center',
        },
        medalCard: { flexDirection: 'column', padding: 0 },
        medalRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            padding: 14,
        },
        tier: { flex: 1 },
        arrow: { width: 24 },
        expanded: { transform: [{ rotate: '90deg' }] },
        board: {
            borderTopWidth: StyleSheet.hairlineWidth,
            borderColor: colors.border,
            paddingVertical: 11,
            paddingLeft: 58,
            paddingRight: 14,
            fontSize: 14,
            fontFamily: fonts.medium,
            color: colors.muted,
            lineHeight: 20,
        },
        label: { fontSize: 18, fontFamily: fonts.medium, color: colors.text },
        value: { fontSize: 18, fontFamily: fonts.bold, color: colors.accent },
        avatar: {
            width: 108,
            height: 108,
            borderRadius: 54,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.track,
        },
        name: { fontSize: 24, fontFamily: fonts.bold, color: colors.text },
    }),
);
