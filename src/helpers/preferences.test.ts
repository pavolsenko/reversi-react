import {
    readPreferences,
    deviceLanguage,
    materials,
    discDesigns,
    colorThemes,
} from '@/helpers/preferences';
import { translations } from '@/translations';

it('defaults missing and invalid appearance options while preserving the mode', () => {
    for (const saved of [
        { theme: 'dark' },
        { theme: 'dark', discs: 'sun' },
        {
            theme: 'dark',
            colorTheme: 'unknown',
            material: 123,
            discs: null,
            reducedMotion: 'false',
        },
    ]) {
        expect(readPreferences(JSON.stringify(saved))).toMatchObject({
            theme: 'dark',
            colorTheme: 'forest',
            material: 'green',
            discs: 'classic',
            reducedMotion: false,
        });
    }
});

it('labels every appearance option in each language', () => {
    for (const t of Object.values(translations)) {
        expect(t.materialNames).toHaveLength(materials.length);
        expect(t.discNames).toHaveLength(discDesigns.length);
        expect(t.themeNames).toHaveLength(colorThemes.length);
    }
});

it('falls back to English without a supported locale', () => {
    expect(
        deviceLanguage([{ languageCode: null }, { languageCode: 'xx' }]),
    ).toBe('en');
});
