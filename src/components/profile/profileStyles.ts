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
