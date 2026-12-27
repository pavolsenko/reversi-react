import { useEffect, useRef, useState } from 'react';
import { NativeModules, Platform } from 'react-native';

import { Room } from '@/helpers/room';
import { openRoom, WifiState } from '@/helpers/wifi';

export const supportsWifi =
    (Platform.OS === 'ios' || Platform.OS === 'android') &&
    !!NativeModules.TcpSockets;

export function useWifi(room: Room) {
    const [attempt, setAttempt] = useState(0);
    const [state, setState] = useState<WifiState | null>(null);
    const [failed, setFailed] = useState(false);
    const connection = useRef<ReturnType<typeof openRoom> | null>(null);

    useEffect(() => {
        let disposed = false;

        async function connect() {
            const { default: tcp } = await import('react-native-tcp-socket');
            const network = await import('expo-network');
            const current = await network.getNetworkStateAsync();
            if (current.type !== network.NetworkStateType.WIFI)
                throw new Error();
            const address =
                'board' in room ? await network.getIpAddressAsync() : '';
            const { roomKey } = await import('@/helpers/roomKey');
            if (disposed) return;
            const key = await roomKey(room, address);
            if (disposed) return;
            connection.current = openRoom(tcp, room, key, setState);
        }

        connect().catch(() => {
            if (!disposed) setFailed(true);
        });
        return () => {
            disposed = true;
            connection.current?.close();
            connection.current = null;
        };
    }, [room, attempt]);

    function retry() {
        setFailed(false);
        setState(null);
        setAttempt((value) => value + 1);
    }

    return { state, failed, retry, connection };
}
