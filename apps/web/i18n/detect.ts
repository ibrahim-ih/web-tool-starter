import { DEFAULT_LOCALE, type Locale, isLocale } from './config.ts';

/**
 * Crawlers are never redirected, so every language URL gets indexed.
 * Search and AI crawlers from lib/seo/crawlers.ts, plus generic bot words.
 */
const BOT_PATTERN =
  /bot\b|crawler|spider|crawling|slurp|googlebot|bingbot|duckduckbot|duckassistbot|baiduspider|yandex|applebot|oai-searchbot|chatgpt-user|gptbot|claudebot|claude-user|claude-searchbot|perplexitybot|perplexity-user|google-extended|facebookexternalhit|lighthouse|headlesschrome/i;

export function isBot(userAgent: string | null | undefined): boolean {
  return !userAgent || BOT_PATTERN.test(userAgent);
}

/**
 * Best supported locale from an `Accept-Language` header ("fr-CH, fr;q=0.9, en;q=0.8").
 * Region subtags are ignored (pt-BR → pt). Returns null when nothing matches.
 */
export function matchAcceptLanguage(header: string | null | undefined): Locale | null {
  if (!header) return null;
  const ranked = header
    .split(',')
    .map((part, index) => {
      const [tag = '', ...params] = part.trim().split(';');
      const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
      const quality = q ? Number(q.slice(2)) : 1;
      return { lang: tag.trim().toLowerCase().split('-')[0] ?? '', quality, index };
    })
    .filter((x) => x.lang && x.lang !== '*' && Number.isFinite(x.quality) && x.quality > 0)
    .sort((a, b) => b.quality - a.quality || a.index - b.index);

  for (const { lang } of ranked) if (isLocale(lang)) return lang;
  return null;
}

/** Locale at the start of a path (`/fr/privacy` → fr), or null for an unprefixed path. */
export function localeFromPath(pathname: string): Locale | null {
  const first = pathname.split('/')[1] ?? '';
  return isLocale(first) ? first : null;
}

export type LocaleDecision =
  { action: 'serve' } | { action: 'redirect'; locale: Locale; auto: boolean };

/**
 * Section 14.3 for an unprefixed URL: bots get English, then the saved choice wins, then the
 * browser language on a first visit, otherwise English.
 */
export function decideLocale(input: {
  cookie: string | null | undefined;
  acceptLanguage: string | null | undefined;
  userAgent: string | null | undefined;
}): LocaleDecision {
  if (isBot(input.userAgent)) return { action: 'serve' };
  if (isLocale(input.cookie)) {
    return input.cookie === DEFAULT_LOCALE
      ? { action: 'serve' }
      : { action: 'redirect', locale: input.cookie, auto: false };
  }
  const detected = matchAcceptLanguage(input.acceptLanguage);
  if (detected && detected !== DEFAULT_LOCALE) {
    return { action: 'redirect', locale: detected, auto: true };
  }
  return { action: 'serve' };
}
