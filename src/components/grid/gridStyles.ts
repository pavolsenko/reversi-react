import { StyleSheet } from 'react-native';

import { cornerRadius } from '@/theme';

export const gridStyles = StyleSheet.create({
    board: {
        width: '100%',
        aspectRatio: 1,
        backgroundColor: '#104735',
        padding: 6,
        borderRadius: cornerRadius,
        gap: 2,
        overflow: 'hidden',
    },
    row: { flex: 1, flexDirection: 'row', gap: 2 },
    cell: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#218362',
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
    marker: {
        position: 'absolute',
        backgroundColor: '#ffce62',
        width: '17%',
        aspectRatio: 1,
        borderRadius: 999,
    },
    hint: {
        width: '21%',
        aspectRatio: 1,
        borderRadius: 999,
        backgroundColor: '#c5f1c8',
    },
});
