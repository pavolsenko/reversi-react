import { createContext, useContext } from 'react';

import { ThemeMode } from '@/constants/appearance';
import type { Preferences } from '@/helpers/preferences';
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

export const themes: Record<
    Preferences['colorTheme'],
    Record<typeof ThemeMode.LIGHT | typeof ThemeMode.DARK, Palette>
> = {
    amber: {
        light: {
            background: '#fff8ea',
            text: '#39270c',
            accent: '#8b5500',
            onAccent: '#ffffff',
            surface: '#ffffff',
            muted: '#755f3c',
            track: '#f5e9cf',
            border: '#e8d8b8',
        },
        dark: {
            background: '#211a0d',
            text: '#fff7e7',
            accent: '#ffc35b',
            onAccent: '#372100',
            surface: '#332711',
            muted: '#cdbb97',
            track: '#49391c',
            border: '#604b26',
        },
    },
    ruby: {
        light: {
            background: '#fff3f6',
            text: '#421423',
            accent: '#a41942',
            onAccent: '#ffffff',
            surface: '#ffffff',
            muted: '#79505e',
            track: '#f7dfe7',
            border: '#ecc5d3',
        },
        dark: {
            background: '#230e17',
            text: '#fff2f5',
            accent: '#ff91af',
            onAccent: '#49051c',
            surface: '#381824',
            muted: '#dcb3c2',
            track: '#4e2132',
            border: '#662d42',
        },
    },
    indigo: {
        light: {
            background: '#f5f5ff',
            text: '#1e2051',
            accent: '#4643b2',
            onAccent: '#ffffff',
            surface: '#ffffff',
            muted: '#575b82',
            track: '#e6e6ff',
            border: '#cfcff1',
        },
        dark: {
            background: '#12132a',
            text: '#f3f2ff',
            accent: '#b0afff',
            onAccent: '#1b194a',
            surface: '#202044',
            muted: '#b7b9df',
            track: '#30305b',
            border: '#424275',
        },
    },
    graphite: {
        light: {
            background: '#f5f6f7',
            text: '#202227',
            accent: '#424852',
            onAccent: '#ffffff',
            surface: '#ffffff',
            muted: '#5a606b',
            track: '#e3e6e9',
            border: '#cfd3d8',
        },
        dark: {
            background: '#151619',
            text: '#f7f8fa',
            accent: '#d7dce5',
            onAccent: '#202227',
            surface: '#22252a',
            muted: '#b8bec9',
            track: '#343840',
            border: '#484e58',
        },
    },
    coral: {
        light: {
            background: '#fff5ef',
            text: '#441f17',
            accent: '#ad4026',
            onAccent: '#ffffff',
            surface: '#ffffff',
            muted: '#795347',
            track: '#f7e2d9',
            border: '#eecdbd',
        },
        dark: {
            background: '#271510',
            text: '#fff3ee',
            accent: '#ffaa8c',
            onAccent: '#421508',
            surface: '#3e211a',
            muted: '#dbb8aa',
            track: '#552e24',
            border: '#703e30',
        },
    },
    forest: { light, dark },
    ocean: {
        light: {
            background: '#eff6fb',
            text: '#122d47',
            accent: '#155e9b',
            onAccent: '#ffffff',
            surface: '#ffffff',
            muted: '#47647b',
            track: '#dceaf5',
            border: '#c5dbea',
        },
        dark: {
            background: '#0b1726',
            text: '#edf7ff',
            accent: '#80ceff',
            onAccent: '#062844',
            surface: '#122940',
            muted: '#aac5df',
            track: '#1b3853',
            border: '#294964',
        },
    },
    plum: {
        light: {
            background: '#fbf4fa',
            text: '#381a38',
            accent: '#853571',
            onAccent: '#ffffff',
            surface: '#ffffff',
            muted: '#73566f',
            track: '#f0e2ee',
            border: '#e4cfe0',
        },
        dark: {
            background: '#211422',
            text: '#fff1fb',
            accent: '#f2aadc',
            onAccent: '#391132',
            surface: '#341e34',
            muted: '#d6b7d1',
            track: '#492b48',
            border: '#603858',
        },
    },
};

export const AppearanceContext = createContext({
    mode: ThemeMode.LIGHT as typeof ThemeMode.LIGHT | typeof ThemeMode.DARK,
    colors: light,
    material: 'green' as Preferences['material'],
    discs: 'classic' as Preferences['discs'],
    reducedMotion: false,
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
