import { Language, languages } from '@/translations';
import { Difficulty } from '@/interfaces/game';

export interface Preferences {
    language: Language | 'system';
    theme: 'system' | 'light' | 'dark';
    difficulty: Difficulty;
    showMoves: boolean;
    showLastMove: boolean;
}

export function readPreferences(raw: string | null): Preferences {
    const saved = raw ? JSON.parse(raw) : null;

    return {
        language:
            languages.find((code) => code === saved?.language) ?? 'system',
        theme:
            saved?.theme === 'light' || saved?.theme === 'dark'
                ? saved.theme
                : 'system',
        showMoves: saved?.showMoves !== false,
        showLastMove: saved?.showLastMove !== false,
        difficulty: [
            Difficulty.EASY,
            Difficulty.MEDIUM,
            Difficulty.HARD,
        ].includes(saved?.difficulty)
            ? saved.difficulty
            : Difficulty.EASY,
    };
}

export function deviceLanguage(
    locales: readonly { languageCode: string | null }[],
): Language {
    for (const locale of locales) {
        const code = locale.languageCode === 'no' ? 'nb' : locale.languageCode;
        const match = languages.find((language) => language === code);
        if (match) return match;
    }

    return 'en';
}
