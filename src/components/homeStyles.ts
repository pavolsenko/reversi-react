import {fonts} from '@/fonts';
import { StyleSheet } from 'react-native';
import { cornerRadius, Palette } from '@/theme';
export const logo = {
    size: 192,
    green: '#228661',
    edge: '#10513f',
    white: '#fffdf3',
    rim: '#d7d6c7',
    black: '#192522',
    shadow: '#081410',
};
export const homeStyles = (colors: Palette) =>
    StyleSheet.create({
        page: {
            flexGrow: 1,
            alignItems: 'center',
            paddingHorizontal: 24,
            paddingVertical: 40,
        },
        title: {
            fontSize: 54,
            fontFamily: fonts.black,
            letterSpacing: -2.5,
            color: colors.text,
        },
        center: { flexGrow: 1, justifyContent: 'center', paddingVertical: 36 },
        play: {
            width: '100%',
            maxWidth: 340,
            borderRadius: cornerRadius,
            backgroundColor: colors.accent,
            alignItems: 'center',
            paddingVertical: 18,
        },
        pressed: { opacity: 0.8 },
        playText: { color: colors.onAccent, fontSize: 21, fontFamily: fonts.bold },
    });
