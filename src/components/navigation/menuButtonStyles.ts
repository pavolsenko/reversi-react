import { StyleSheet } from 'react-native';

import { cornerRadius, themedStyles } from '@/theme';

export const menuButtonStyles = themedStyles((colors) =>
    StyleSheet.create({
        button: {
            borderRadius: cornerRadius,
            backgroundColor: colors.track,
            width: 44,
            height: 44,
            alignItems: 'center',
            justifyContent: 'center',
        },
        disabled: { opacity: 0.45 },
        pressed: { opacity: 0.7 },
    }),
);
