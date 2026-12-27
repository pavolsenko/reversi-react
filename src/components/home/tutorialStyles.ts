import { StyleSheet } from 'react-native';

import { fonts } from '@/fonts';
import { cornerRadius, themedStyles } from '@/theme';

export const tutorialStyles = themedStyles((colors) =>
    StyleSheet.create({
        page: {
            width: '100%',
            maxWidth: 420,
            alignSelf: 'center',
            padding: 20,
            gap: 16,
        },
        header: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
        },
        square: {
            width: 44,
            height: 44,
            borderRadius: 12,
            backgroundColor: colors.track,
            alignItems: 'center',
            justifyContent: 'center',
        },
        action: { fontFamily: fonts.bold, fontSize: 16, color: colors.accent },
        title: {
            flex: 1,
            textAlign: 'center',
            fontFamily: fonts.black,
            fontSize: 24,
            color: colors.text,
        },
        message: {
            fontFamily: fonts.medium,
            fontSize: 17,
            lineHeight: 24,
            minHeight: 120,
            color: colors.text,
        },
        button: {
            backgroundColor: colors.accent,
            borderRadius: cornerRadius,
            padding: 16,
            alignItems: 'center',
        },
        buttonText: {
            fontFamily: fonts.bold,
            fontSize: 18,
            color: colors.onAccent,
        },
    }),
);
