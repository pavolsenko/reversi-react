import {fonts} from '@/fonts';
import { StyleSheet } from 'react-native';
import { cornerRadius, Palette } from '@/theme';
export const icon = { size: 23, stroke: 1.9 };
export const bottomMenuStyles = (colors: Palette) =>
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
    });
