import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import { Preferences, readPreferences } from '@/helpers/preferences';

const key = 'reversi.preferences';

export function usePreferences() {
    const [preferences, setPreferences] = useState<Preferences | null>(null);

    useEffect(() => {
        AsyncStorage.getItem(key)
            .then(readPreferences)
            .catch(() => readPreferences(null))
            .then(setPreferences);
    }, []);

    function update(change: Partial<Preferences>) {
        if (!preferences) {
            return;
        }

        const next = { ...preferences, ...change };
        setPreferences(next);
        AsyncStorage.setItem(key, JSON.stringify(next)).catch(() =>
            console.warn('Unable to save preferences'),
        );
    }

    return { preferences, update };
}
