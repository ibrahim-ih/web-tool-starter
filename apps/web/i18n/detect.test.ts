import { describe, expect, it } from 'vitest';

import { decideLocale, isBot, localeFromPath, matchAcceptLanguage } from './detect.ts';

const CHROME =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36';

describe('matchAcceptLanguage', () => {
  it.each([
    ['fr-CH, fr;q=0.9, en;q=0.8', 'fr'],
    ['pt-BR,pt;q=0.9', 'pt'],
    ['en-US,en;q=0.9,fr;q=0.8', 'en'],
    ['ja,de;q=0.5', 'de'],
    ['de;q=0.2, ar;q=0.9', 'ar'],
    ['ES', 'es'],
    ['it, nl', null],
    ['*', null],
    ['fr;q=0', null],
    ['', null],
    [null, null],
  ])('%s → %s', (header, expected) => {
    expect(matchAcceptLanguage(header)).toBe(expected);
  });
});

describe('isBot', () => {
  it.each([
    'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    'Mozilla/5.0 (compatible; bingbot/2.0)',
    'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0',
    'Mozilla/5.0 (compatible; ClaudeBot/1.0)',
    'Claude-User/1.0',
    'PerplexityBot/1.0',
    'DuckAssistBot/1.0',
    '',
  ])('detects %s', (ua) => {
    expect(isBot(ua)).toBe(true);
  });

  it('lets real browsers through', () => {
    expect(isBot(CHROME)).toBe(false);
    expect(isBot('Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) Safari/605.1.15')).toBe(
      false,
    );
  });
});

describe('localeFromPath', () => {
  it.each([
    ['/fr', 'fr'],
    ['/ar/privacy', 'ar'],
    ['/', null],
    ['/formats', null],
    ['/french', null],
    ['/en/formats', 'en'],
  ])('%s → %s', (path, expected) => {
    expect(localeFromPath(path)).toBe(expected);
  });
});

describe('decideLocale', () => {
  it('never redirects bots, even with a cookie or a language', () => {
    expect(
      decideLocale({ cookie: 'fr', acceptLanguage: 'fr', userAgent: 'Googlebot/2.1' }),
    ).toEqual({
      action: 'serve',
    });
  });

  it('uses the saved choice first', () => {
    expect(decideLocale({ cookie: 'de', acceptLanguage: 'fr', userAgent: CHROME })).toEqual({
      action: 'redirect',
      locale: 'de',
      auto: false,
    });
    expect(decideLocale({ cookie: 'en', acceptLanguage: 'fr', userAgent: CHROME })).toEqual({
      action: 'serve',
    });
  });

  it('detects the browser language on a first visit', () => {
    expect(decideLocale({ cookie: undefined, acceptLanguage: 'es-MX', userAgent: CHROME })).toEqual(
      {
        action: 'redirect',
        locale: 'es',
        auto: true,
      },
    );
  });

  it('ignores an invalid cookie', () => {
    expect(decideLocale({ cookie: 'xx', acceptLanguage: 'pt', userAgent: CHROME })).toMatchObject({
      locale: 'pt',
      auto: true,
    });
  });

  it('falls back to English', () => {
    expect(decideLocale({ cookie: null, acceptLanguage: 'en-GB', userAgent: CHROME })).toEqual({
      action: 'serve',
    });
    expect(decideLocale({ cookie: null, acceptLanguage: 'ja', userAgent: CHROME })).toEqual({
      action: 'serve',
    });
    expect(decideLocale({ cookie: null, acceptLanguage: null, userAgent: CHROME })).toEqual({
      action: 'serve',
    });
  });
});
