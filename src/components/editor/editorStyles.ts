import { StyleSheet } from 'react-native';

import { directionProperty, LayoutDirection } from '@/constants/layout';
import { fonts } from '@/fonts';
import { themedStyles } from '@/theme';

export const editorStyles = themedStyles((colors) =>
    StyleSheet.create({
        page: {
            width: '100%',
            maxWidth: 540,
            alignSelf: 'center',
            padding: 16,
            gap: 12,
            paddingBottom: 40,
        },
        header: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
        },
        title: {
            fontFamily: fonts.black,
            fontSize: 23,
            textAlign: 'center',
            color: colors.text,
            flexShrink: 1,
        },
        text: { fontFamily: fonts.medium, fontSize: 15, color: colors.text },
        grid: {
            [directionProperty]: LayoutDirection.LTR,
            alignSelf: 'center',
            gap: 2,
        },
        line: { flex: 1, flexDirection: 'row', gap: 2 },
        cell: {
            flex: 1,
            backgroundColor: '#287459',
            borderWidth: 1,
            borderColor: 'transparent',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 3,
        },
        hole: {
            backgroundColor: colors.track,
            borderColor: colors.border,
            borderStyle: 'dashed',
        },
        disc: { width: '76%', aspectRatio: 1, borderRadius: 100 },
        white: { backgroundColor: '#fff' },
        black: { backgroundColor: '#131918' },
    }),
);
