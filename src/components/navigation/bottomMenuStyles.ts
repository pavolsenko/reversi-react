import { StyleSheet } from 'react-native';

import { cornerRadius, themedStyles } from '@/theme';

export const iconSize = 23;

export const bottomMenuStyles = themedStyles((colors) =>
    StyleSheet.create({
        bar: {
            flexDirection: 'row',
            justifyContent: 'center',
        },
        background: {
            ...StyleSheet.absoluteFill,
            top: 22,
            backgroundColor: colors.surface,
            borderTopWidth: 1,
            borderColor: colors.border,
        },
        action: {
            flex: 1.2,
            maxWidth: 160,
            alignItems: 'center',
            paddingBottom: 10,
        },
        play: {
            width: 64,
            height: 64,
            borderRadius: 32,
            borderWidth: 4,
            borderColor: colors.surface,
            backgroundColor: colors.accent,
            alignItems: 'center',
            justifyContent: 'center',
        },
        tab: {
            flex: 1,
            maxWidth: 200,
            alignItems: 'center',
            paddingTop: 22,
            justifyContent: 'center',
            minHeight: 82,
        },
        icon: {
            paddingHorizontal: 12,
            paddingVertical: 7,
            borderRadius: cornerRadius,
        },
        highlight: { backgroundColor: colors.track },
    }),
);
