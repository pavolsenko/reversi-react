import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import { encode, readBoards, storageKey } from '@/helpers/editor';
import { Board } from '@/interfaces/game';

export function useBoards(active = true) {
    const [saved, setSaved] = useState<Map<string, Board> | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (!active) {
            return;
        }
        AsyncStorage.getItem(storageKey)
            .then(readBoards)
            .then(setSaved)
            .catch(() => setError(true));
    }, [active]);

    async function persist(name: string, board: Board | null) {
        if (!saved || busy || !name) {
            return;
        }
        const next = new Map(saved);
        if (board) {
            next.set(name, board);
        } else {
            next.delete(name);
        }

        setBusy(true);
        try {
            const entries = Array.from(next, ([title, value]) => [
                title,
                encode(value),
            ]);
            await AsyncStorage.setItem(storageKey, JSON.stringify(entries));
            setSaved(next);
            setError(false);
        } catch {
            setError(true);
        } finally {
            setBusy(false);
        }
    }

    return { saved, busy, error, persist };
}
