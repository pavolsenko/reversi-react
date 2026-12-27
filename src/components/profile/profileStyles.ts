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
        panel: {
            width: '85%',
            maxWidth: 360,
            backgroundColor: colors.surface,
            borderRadius: cornerRadius,
            paddingVertical: 6,
        },
        metric: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            paddingHorizontal: 14,
            paddingVertical: 9,
        },
        entry: {
            padding: 14,
            gap: 8,
            borderTopWidth: StyleSheet.hairlineWidth,
            borderColor: colors.border,
        },
        line: { flexDirection: 'row', alignItems: 'center', gap: 10 },
        legend: {
            fontFamily: fonts.medium,
            fontSize: 14,
            color: colors.muted,
            paddingHorizontal: 14,
            paddingVertical: 10,
        },
        detail: { fontFamily: fonts.medium, fontSize: 14, color: colors.muted },
        track: { height: 6, backgroundColor: colors.track, borderRadius: 3 },
        bar: { height: 6, backgroundColor: colors.accent, borderRadius: 3 },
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
