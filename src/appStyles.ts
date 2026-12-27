import { StyleSheet } from 'react-native';

import { directionProperty, LayoutDirection } from '@/constants/layout';
import { themedStyles } from '@/theme';

export const appStyles = themedStyles((colors) =>
    StyleSheet.create({
        container: { flex: 1, backgroundColor: colors.surface },
        screen: {
            flex: 1,
            backgroundColor: colors.background,
            [directionProperty]: LayoutDirection.LTR,
        },
        rtl: { [directionProperty]: LayoutDirection.RTL },
    }),
);

export const statusBarStyles = { dark: 'light', light: 'dark' } as const;

export const screenStyles = StyleSheet.create({ content: { flex: 1 } });
