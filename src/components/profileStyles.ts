import {fonts} from '@/fonts';
import { StyleSheet } from 'react-native';
import { Palette } from '@/theme';

export const iconSize = 58;
export const profileStyles = (colors: Palette) =>
    StyleSheet.create({
        page: { alignItems: 'center', paddingTop: 48, gap: 16 },
        avatar: {
            width: 108,
            height: 108,
            borderRadius: 54,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.track,
        },
        name: { fontSize: 24, fontFamily: fonts.bold, color: colors.text },
    });
