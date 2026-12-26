import { StyleSheet } from 'react-native';

import { fonts } from '@/fonts';
import { themedStyles, cornerRadius } from '@/theme';

export const dailyChallengesStyles = themedStyles((colors) =>
    StyleSheet.create({
        page: {
            alignItems: 'center',
            paddingHorizontal: 12,
            paddingTop: 36,
            paddingBottom: 48,
            gap: 28,
        },
        title: {
            fontFamily: fonts.black,
            fontSize: 32,
            color: colors.text,
            textAlign: 'center',
        },
        card: {
            width: '100%',
            maxWidth: 500,
            padding: 12,
            borderRadius: 20,
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
        },
        row: { flexDirection: 'row', alignItems: 'center' },
        month: {
            flex: 1,
            fontSize: 20,
            fontFamily: fonts.bold,
            textAlign: 'center',
            color: colors.text,
        },
        arrow: {
            width: 44,
            height: 44,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.track,
            borderRadius: cornerRadius,
        },
        future: { opacity: 0.35 },
        grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 16 },
        weekday: {
            width: '14.2857%',
            fontFamily: fonts.medium,
            fontSize: 12,
            color: colors.muted,
            textAlign: 'center',
            marginBottom: 10,
        },
        cell: { width: '14.2857%', aspectRatio: 1, padding: 2 },
        tile: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.background,
            borderRadius: cornerRadius,
        },
        today: { backgroundColor: colors.accent },
        number: { fontFamily: fonts.medium, fontSize: 16, color: colors.text },
        active: { fontFamily: fonts.bold, color: colors.onAccent },
    }),
);
