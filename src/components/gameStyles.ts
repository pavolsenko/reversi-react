import {fonts} from '@/fonts';
import { StyleSheet } from 'react-native';

import { cornerRadius, Palette } from '@/theme';
export const gameStyles = (colors: Palette) =>
    StyleSheet.create({
        page: {
            flexGrow: 1,
            alignItems: 'center',
            paddingHorizontal: 16,
            paddingBottom: 16,
            paddingTop: 8,
        },
        content: { width: '100%', maxWidth: 540, flexGrow: 1 },
        playArea: {
            flexGrow: 1,
            justifyContent: 'center',
            gap: 16,
            paddingTop: 16,
        },
        footer: {
            width: '100%',
            maxWidth: 572,
            alignSelf: 'center',
            paddingHorizontal: 16,
            paddingBottom: 16,
        },
        menuButton: {
            borderRadius: cornerRadius,
            backgroundColor: colors.track,
            paddingHorizontal: 14,
            paddingVertical: 11,
            flexShrink: 1,
        },
        pressed: { opacity: 0.7 },
        menu: {
            paddingVertical: 8,
            gap: 8,
            width: '100%',
            maxWidth: 572,
            alignSelf: 'center',
            paddingHorizontal: 16,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },

        menuText: {
            textAlign: 'center',
            color: colors.accent,
            fontFamily: fonts.bold,
            fontSize: 20,
        },
        disabled: { opacity: 0.45 },
        scoreboard: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
        },
        score: {
            fontSize: 30,
            fontFamily: fonts.black,
            color: colors.text,
            fontVariant: ['tabular-nums'],
            minWidth: 46,
        },
        leftScore: { textAlign: 'right' },
        separator: { fontSize: 26, fontFamily: fonts.bold, color: colors.muted },
        disc: {
            width: 32,
            height: 32,
            borderRadius: 16,
            borderWidth: 1,
            borderBottomWidth: 3,
        },
        white: { backgroundColor: '#fffdf3', borderColor: '#bfbeb1' },
        black: { backgroundColor: '#192522', borderColor: '#526962' },
        status: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
        },
        label: { fontSize: 16, fontFamily: fonts.medium, color: colors.text },
        levels: {
            flexDirection: 'row',
            padding: 4,
            borderRadius: cornerRadius,
            backgroundColor: colors.track,
        },
        level: {
            flex: 1,
            paddingVertical: 14,
            alignItems: 'center',
            borderRadius: cornerRadius,
        },
        selected: { backgroundColor: colors.accent },
        active: { color: colors.onAccent },
    });
