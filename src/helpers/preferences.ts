import { Language, languages } from '@/translations';
import { Difficulty } from '@/interfaces/game';

export const colorThemes = [
    'forest',
    'ocean',
    'plum',
    'amber',
    'ruby',
    'indigo',
    'graphite',
    'coral',
] as const;

export const materials = [
    'green',
    'walnut',
    'marble',
    'slate',
    'frost',
    'bamboo',
    'metal',
    'neon',
    'pastel',
] as const;

export const discDesigns = [
    'classic',
    'obsidian',
    'gold',
    'fire',
    'ceramic',
    'glass',
] as const;

export interface Preferences {
    colorTheme: (typeof colorThemes)[number];
    material: (typeof materials)[number];
    discs: (typeof discDesigns)[number];
    reducedMotion: boolean;
    language: Language | 'system';
    theme: 'system' | 'light' | 'dark';
    difficulty: Difficulty;
    showMoves: boolean;
    showLastMove: boolean;
}

export function readPreferences(raw: string | null): Preferences {
    const saved = raw ? JSON.parse(raw) : null;

    return {
        colorTheme:
            colorThemes.find((value) => value === saved?.colorTheme) ??
            'forest',
        material:
            materials.find((value) => value === saved?.material) ?? 'green',
        discs: discDesigns.find((value) => value === saved?.discs) ?? 'classic',
        reducedMotion: saved?.reducedMotion === true,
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
