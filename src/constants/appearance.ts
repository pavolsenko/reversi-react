export const ThemeMode = {
    SYSTEM: 'system',
    LIGHT: 'light',
    DARK: 'dark',
} as const;

export type ThemeModeValue = (typeof ThemeMode)[keyof typeof ThemeMode];
