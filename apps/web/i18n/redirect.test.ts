import { describe, expect, it } from 'vitest';

import { languageRedirect, readCookie } from './redirect.ts';

const CHROME = 'Mozilla/5.0 (Macintosh) AppleWebKit/537.36 Chrome/131.0 Safari/537.36';
const get = (path: string, headers: Record<string, string> = {}) =>
  languageRedirect(
    new Request(`https://example.com${path}`, { headers: { 'user-agent': CHROME, ...headers } }),
  );

describe('language redirect (Pages Function)', () => {
  it('redirects a first visit to the browser language, once, without caching', () => {
    const res = get('/privacy?x=1', { 'accept-language': 'fr-FR,fr;q=0.9' });
    expect(res?.status).toBe(307);
    expect(res?.headers.get('location')).toBe('/fr/privacy?x=1#lang-auto');
    expect(res?.headers.get('vary')).toBe('Accept-Language, Cookie');
    expect(res?.headers.get('cache-control')).toBe('private, no-store');
    expect(res?.headers.get('set-cookie')).toContain('NEXT_LOCALE=fr;');
    expect(get('/', { 'accept-language': 'de' })?.headers.get('location')).toBe('/de#lang-auto');
  });

  it('follows the saved choice, without the suggestion bar', () => {
    const res = get('/', { cookie: 'a=1; NEXT_LOCALE=es', 'accept-language': 'fr' });
    expect(res?.headers.get('location')).toBe('/es');
    expect(res?.headers.get('set-cookie')).toBeNull();
    expect(get('/', { cookie: 'NEXT_LOCALE=en', 'accept-language': 'fr' })).toBeNull();
  });

  it('never redirects crawlers, prefixed pages, files or English visitors', () => {
    expect(
      languageRedirect(
        new Request('https://example.com/', {
          headers: { 'user-agent': 'Googlebot/2.1', 'accept-language': 'fr' },
        }),
      ),
    ).toBeNull();
    expect(get('/fr/privacy', { 'accept-language': 'de' })).toBeNull();
    expect(get('/sitemap.xml', { 'accept-language': 'de' })).toBeNull();
    expect(get('/privacy.txt', { 'accept-language': 'de' })).toBeNull();
    expect(get('/', { 'accept-language': 'en-GB' })).toBeNull();
  });

  it('reads cookies', () => {
    expect(readCookie('a=1; NEXT_LOCALE=pt; b=2', 'NEXT_LOCALE')).toBe('pt');
    expect(readCookie(null, 'NEXT_LOCALE')).toBeNull();
  });
});
