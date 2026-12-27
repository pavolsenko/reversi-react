import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';

import { restoreGame, serializeGame, Session } from '@/helpers/session';

const key = 'reversi.game';

export function useSavedGame() {
    const [initial, setInitial] = useState<Session | null>(null);

    useEffect(() => {
        AsyncStorage.getItem(key)
            .then(restoreGame)
            .catch(() => restoreGame(null))
            .then(setInitial);
    }, []);

    return initial;
}

export function useSaveGame(session: Session) {
    const previous = useRef(session);

    useEffect(() => {
        if (previous.current === session) {
            return;
        }

        previous.current = session;
        AsyncStorage.setItem(key, serializeGame(session)).catch(() =>
            console.warn('Unable to save game'),
        );
    }, [session]);
}
