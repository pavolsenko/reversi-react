import { StyleSheet } from 'react-native';

import { fonts } from '@/fonts';
import { cornerRadius, themedStyles } from '@/theme';

export const settingsStyles = themedStyles((colors) =>
    StyleSheet.create({
        page: {
            alignItems: 'center',
            paddingHorizontal: 20,
            paddingVertical: 36,
        },
        content: { width: '100%', maxWidth: 540, gap: 32 },
        heading: {
            fontFamily: fonts.black,
            fontSize: 34,
            letterSpacing: -1,
            color: colors.text,
        },
        group: { gap: 12 },
        dropdown: {
            backgroundColor: colors.track,
            borderRadius: cornerRadius,
            overflow: 'hidden',
        },
        item: {
            backgroundColor: colors.surface,
            borderTopWidth: 1,
            borderColor: colors.border,
        },
        row: {
            paddingHorizontal: 16,
            minHeight: 48,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
        },
        label: {
            flexShrink: 1,
            fontSize: 18,
            fontFamily: fonts.bold,
            color: colors.text,
        },
        options: {
            flexDirection: 'row',
            backgroundColor: colors.track,
            padding: 4,
            borderRadius: cornerRadius,
        },
        option: {
            flex: 1,
            paddingVertical: 14,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: cornerRadius,
        },
        selected: { backgroundColor: colors.accent },
        text: {
            fontSize: 16,
            fontFamily: fonts.medium,
            color: colors.text,
            textAlign: 'center',
        },
        active: { color: colors.onAccent },
    }),
);
