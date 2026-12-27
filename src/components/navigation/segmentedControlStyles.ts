import { StyleSheet } from 'react-native';

import { fonts } from '@/fonts';
import { cornerRadius, themedStyles } from '@/theme';

const padding = 4;

const optionHeight = 48;

export const controlHeight = optionHeight + padding * 2;

export const segmentedControlStyles = themedStyles((colors) =>
    StyleSheet.create({
        track: {
            flexDirection: 'row',
            backgroundColor: colors.track,
            padding,
            borderRadius: cornerRadius,
        },
        vertical: { flexDirection: 'column' },
        wrap: { flexWrap: 'wrap' },
        option: {
            flexGrow: 1,
            flexBasis: 0,
            minHeight: optionHeight,
            paddingVertical: 14,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: cornerRadius,
        },
        stacked: { flexBasis: 'auto' },
        wrapped: { flexBasis: 96 },
        selected: { backgroundColor: colors.accent },
        disabled: { opacity: 0.45 },
        text: {
            fontSize: 16,
            fontFamily: fonts.medium,
            color: colors.text,
            textAlign: 'center',
        },
        active: { color: colors.onAccent },
    }),
);
