import { StyleSheet } from 'react-native';

import { fonts } from '@/fonts';
import { cornerRadius, themedStyles } from '@/theme';

export const boardLibraryDialogStyles = themedStyles((colors) =>
    StyleSheet.create({
        nameInput: { flexGrow: 4, flexBasis: 140, fontSize: 16 },
        section: {
            fontFamily: fonts.bold,
            fontSize: 16,
            color: colors.text,
            marginTop: 8,
        },
        note: { fontFamily: fonts.medium, fontSize: 14, color: colors.muted },
        name: { fontFamily: fonts.bold, fontSize: 16, color: colors.text },
        row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
        details: { flex: 1, gap: 3 },
        confirm: { gap: 6 },
        remove: {
            width: 44,
            height: 44,
            justifyContent: 'center',
            alignItems: 'center',
        },
        load: {
            justifyContent: 'center',
            minHeight: 44,
            paddingHorizontal: 12,
            borderRadius: cornerRadius,
            backgroundColor: colors.track,
            maxWidth: '40%',
        },
    }),
);
