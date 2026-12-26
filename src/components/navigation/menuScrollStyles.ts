import { StyleSheet } from 'react-native';

export const fadeHeight = 52;

export const menuScrollStyles = StyleSheet.create({
    container: { flex: 1 },
    fade: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: fadeHeight,
    },
});
