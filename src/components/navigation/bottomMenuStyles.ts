import { StyleSheet } from 'react-native';

import { fonts } from '@/fonts';
import { cornerRadius, themedStyles } from '@/theme';

export const iconSize = 23;

export const bottomMenuStyles = themedStyles((colors) =>
    StyleSheet.create({
        bar: {
            flexDirection: 'row',
            justifyContent: 'center',
            backgroundColor: colors.surface,
            borderTopWidth: 1,
            borderColor: colors.border,
        },
        tab: {
            flex: 1,
            maxWidth: 200,
            alignItems: 'center',
            gap: 4,
            paddingVertical: 10,
        },
        icon: {
            paddingHorizontal: 18,
            paddingVertical: 5,
            borderRadius: cornerRadius,
        },
        highlight: { backgroundColor: colors.track },
        label: { fontSize: 13, fontFamily: fonts.medium, color: colors.muted },
        selected: { fontFamily: fonts.bold, color: colors.accent },
    }),
);
