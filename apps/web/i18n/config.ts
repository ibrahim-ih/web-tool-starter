/**
 * Supported languages. Adding a language = one entry here,
 * `messages/<code>.json` and its content files. Nothing else in the code needs to change.
 */
export const LOCALES = [
  { code: 'en', nativeName: 'English', englishName: 'English', dir: 'ltr', intl: 'en-US' },
  { code: 'fr', nativeName: 'Français', englishName: 'French', dir: 'ltr', intl: 'fr-FR' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish', dir: 'ltr', intl: 'es-ES' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German', dir: 'ltr', intl: 'de-DE' },
  { code: 'pt', nativeName: 'Português', englishName: 'Portuguese', dir: 'ltr', intl: 'pt-BR' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', dir: 'rtl', intl: 'ar' },
] as const;

export type LocaleConfig = (typeof LOCALES)[number];
export type Locale = LocaleConfig['code'];

export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_CODES = LOCALES.map((l) => l.code) as Locale[];

/** Functional cookie holding the visitor's chosen language (the only cookie we set). */
export const LOCALE_COOKIE = 'NEXT_LOCALE';
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** Fragment added to the automatic-redirect URL so the page shows `LanguageSuggestion`. */
export const AUTO_SWITCH_HASH = '#lang-auto';

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALE_CODES as string[]).includes(value);
}

export function getLocaleConfig(code: Locale): LocaleConfig {
  const config = LOCALES.find((l) => l.code === code);
  if (!config) throw new Error(`Unknown locale: ${code}`);
  return config;
}
