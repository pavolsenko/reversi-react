import { en } from '@/translations/en';
import { de } from '@/translations/de';
import { es } from '@/translations/es';
import { ja } from '@/translations/ja';
import { zh } from '@/translations/zh';
import { nl } from '@/translations/nl';
import { it } from '@/translations/it';
import { sk } from '@/translations/sk';
import { pt } from '@/translations/pt';
import { fr } from '@/translations/fr';
import { hu } from '@/translations/hu';
import { cs } from '@/translations/cs';
import { pl } from '@/translations/pl';
import { da } from '@/translations/da';
import { nb } from '@/translations/nb';
import { is } from '@/translations/is';
import { uk } from '@/translations/uk';
import { hr } from '@/translations/hr';
import { el } from '@/translations/el';
import { hi } from '@/translations/hi';
import { bg } from '@/translations/bg';
import { ro } from '@/translations/ro';
import { tr } from '@/translations/tr';
import { ar } from '@/translations/ar';
import { fa } from '@/translations/fa';

export const translations = {
    en,
    de,
    es,
    nl,
    it,
    sk,
    ja,
    zh,
    pt,
    fr,
    hu,
    cs,
    pl,
    da,
    nb,
    is,
    uk,
    hr,
    el,
    hi,
    bg,
    ro,
    tr,
    ar,
    fa,
};

export type Language = keyof typeof translations;

export const languageNames: Record<Language, string> = {
    en: 'English',
    de: 'Deutsch',
    es: 'Español',
    ja: '日本語',
    zh: '简体中文',
    nl: 'Nederlands',
    it: 'Italiano',
    sk: 'Slovenčina',
    pt: 'Português',
    fr: 'Français',
    hu: 'Magyar',
    cs: 'Čeština',
    pl: 'Polski',
    da: 'Dansk',
    nb: 'Norsk bokmål',
    is: 'Íslenska',
    uk: 'Українська',
    hr: 'Hrvatski',
    el: 'Ελληνικά',
    hi: 'हिन्दी',
    bg: 'Български',
    ro: 'Română',
    tr: 'Türkçe',
    ar: 'العربية',
    fa: 'فارسی',
};

const rightToLeftLanguages = new Set(['ar', 'fa']);

export function isRTL(language: string) {
    return rightToLeftLanguages.has(language);
}

const collator = new Intl.Collator('en', { sensitivity: 'base' });

export const languages = (Object.keys(languageNames) as Language[]).sort(
    (a, b) => collator.compare(languageNames[a], languageNames[b]),
);
