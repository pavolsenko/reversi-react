import {
    getIpAddressAsync,
    getNetworkStateAsync,
    NetworkStateType,
} from 'expo-network';
import { useEffect, useRef, useState } from 'react';
import { NativeModules, Platform } from 'react-native';

import { DevicePlatform } from '@/constants/platform';
import { Room } from '@/helpers/room';
import { roomKey } from '@/helpers/roomKey';
import { openRoom, WifiState } from '@/helpers/wifi';

export const supportsWifi =
    (Platform.OS === DevicePlatform.IOS ||
        Platform.OS === DevicePlatform.ANDROID) &&
    Boolean(NativeModules.TcpSockets);

export function useWifi(room: Room) {
    const [attempt, setAttempt] = useState(0);
    const [state, setState] = useState<WifiState | null>(null);
    const [failed, setFailed] = useState(false);
    const connection = useRef<ReturnType<typeof openRoom> | null>(null);

    useEffect(() => {
        let disposed = false;

        async function connect() {
            if (!supportsWifi) {
                throw new Error();
            }
            const current = await getNetworkStateAsync();
            if (current.type !== NetworkStateType.WIFI) {
                throw new Error();
            }
            const address = await getIpAddressAsync();
            if (disposed) {
                return;
            }
            const { default: tcp } = await import('react-native-tcp-socket');
            const key = await roomKey(room, address);
            if (disposed) {
                return;
            }
            connection.current = openRoom(tcp, room, key, setState);
        }

        connect().catch(() => {
            if (!disposed) {
                setFailed(true);
            }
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
