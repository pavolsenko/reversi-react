import { createContext, useContext } from 'react';

import { translations } from '@/translations';

export const cornerRadius = 8;

export const light = {
    background: '#f7f6ef',
    text: '#122f29',
    accent: '#10634c',
    onAccent: '#ffffff',
    surface: '#ffffff',
    muted: '#526962',
    track: '#e6ece5',
    border: '#dce4db',
};

export const dark: typeof light = {
    background: '#0e1c19',
    text: '#f4f6ed',
    accent: '#82e1b5',
    onAccent: '#08291e',
    surface: '#182c26',
    muted: '#adc6bc',
    track: '#233d34',
    border: '#2e493f',
};

export type Palette = typeof light;

export const AppearanceContext = createContext({
    colors: light,
    language: 'en',
    t: translations.en,
});

export function useAppearance() {
    return useContext(AppearanceContext);
}

export function themedStyles<T extends object>(
    create: (palette: Palette) => T,
) {
    const cache = new WeakMap<Palette, T>();

    return (palette: Palette) => {
        let styles = cache.get(palette);

        if (!styles) {
            styles = create(palette);
            cache.set(palette, styles);
        }

        return styles;
    };
}
