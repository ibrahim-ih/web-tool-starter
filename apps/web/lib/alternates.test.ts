import { describe, expect, it } from 'vitest';

import { alternatesFor, localizedPath } from './alternates.ts';

describe('localizedPath', () => {
  it('has no prefix for English', () => {
    expect(localizedPath('en', '/')).toBe('/');
    expect(localizedPath('en', '/formats')).toBe('/formats');
    expect(localizedPath('ar', '/')).toBe('/ar');
    expect(localizedPath('fr', '/formats')).toBe('/fr/formats');
  });
});

describe('alternatesFor', () => {
  it('returns a self canonical and hreflang for every locale + x-default', () => {
    const alt = alternatesFor('de', '/formats');
    expect(alt?.canonical).toBe('/de/formats');
    expect(alt?.languages).toEqual({
      en: '/formats',
      fr: '/fr/formats',
      es: '/es/formats',
      de: '/de/formats',
      pt: '/pt/formats',
      ar: '/ar/formats',
      'x-default': '/formats',
    });
  });
});
