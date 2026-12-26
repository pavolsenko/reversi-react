import { StyleSheet } from 'react-native';

import { cornerRadius } from '@/theme';

export const gridStyles = StyleSheet.create({
    board: {
        width: '100%',
        borderRadius: cornerRadius,
        overflow: 'hidden',
    },
    hole: { backgroundColor: 'transparent', borderColor: 'transparent' },
    row: { flex: 1, flexDirection: 'row' },
    cell: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#218362',
        borderWidth: 1,
        borderColor: '#104735',
    },
    pressed: { backgroundColor: '#49a681' },
    disc: { width: '80%', aspectRatio: 1 },
    face: {
        ...StyleSheet.absoluteFill,
        borderRadius: 999,
        borderBottomWidth: 3,
    },
    white: { backgroundColor: '#fffdf3', borderColor: '#d8d5c7' },
    black: { backgroundColor: '#192522', borderColor: '#081410' },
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
        width: '17%',
        aspectRatio: 1,
        borderRadius: 999,
    },
});
