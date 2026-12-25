import { Language, languages } from '@/translations';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { useEffect, useState } from 'react';
import { Difficulty } from '@/interfaces/game';

export interface Preferences {
    language: Language;
    theme: 'system' | 'light' | 'dark';
    difficulty: Difficulty;
    showMoves: boolean;
}
const key = 'reversi.preferences';
function readPreferences(raw: string | null): Preferences {
    const saved = raw ? JSON.parse(raw) : null;
    const deviceLanguage = getLocales()[0]?.languageCode;
    return {
        language:
            languages.find((code) => code === saved?.language) ??
            languages.find((code) => code === deviceLanguage) ??
            'en',
        theme:
            saved?.theme === 'light' || saved?.theme === 'dark'
                ? saved.theme
                : 'system',
        showMoves: saved?.showMoves !== false,
        difficulty: [
            Difficulty.EASY,
            Difficulty.MEDIUM,
            Difficulty.HARD,
        ].includes(saved?.difficulty)
            ? saved.difficulty
            : Difficulty.EASY,
    };
}
export function usePreferences() {
    const [preferences, setPreferences] = useState<Preferences | null>(null);
    useEffect(() => {
        AsyncStorage.getItem(key)
            .then(readPreferences)
            .catch(() => readPreferences(null))
            .then(setPreferences);
    }, []);
    function update(change: Partial<Preferences>) {
        if (!preferences) return;
        const next = { ...preferences, ...change };
        setPreferences(next);
        AsyncStorage.setItem(key, JSON.stringify(next)).catch(() =>
            console.warn('Unable to save preferences'),
        );
    }
    return { preferences, update };
}
