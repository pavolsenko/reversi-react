import { StyleSheet } from 'react-native';

import { directionProperty, LayoutDirection } from '@/constants/layout';
import { cornerRadius } from '@/theme';

const cellInset = 1;

export const gridStyles = StyleSheet.create({
    board: {
        [directionProperty]: LayoutDirection.LTR,
        width: '100%',
        borderRadius: cornerRadius,
        overflow: 'hidden',
    },
    hole: { backgroundColor: 'transparent' },
    row: { flex: 1, flexDirection: 'row' },
    cell: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: cellInset,
    },
    surface: { ...StyleSheet.absoluteFill, margin: cellInset },
    pressed: { opacity: 0.7 },
    disc: { width: '80%', aspectRatio: 1 },
    face: {
        ...StyleSheet.absoluteFill,
        borderRadius: 999,
        borderBottomWidth: 3,
    },
    value: {
        position: 'absolute',
        fontSize: 20,
        lineHeight: 24,
        includeFontPadding: false,
        textAlign: 'center',
        fontWeight: 'bold',
        color: '#fffdf3',
        opacity: 0.48,
    },
    darkValue: { color: '#192522' },
    marks: StyleSheet.absoluteFill,
    offsetMarker: { right: '8%', bottom: '8%' },
    marker: {
        position: 'absolute',
        backgroundColor: '#ffce62',
        borderWidth: 1,
        borderColor: '#704612',
        width: '17%',
        aspectRatio: 1,
        borderRadius: 999,
    },
});
