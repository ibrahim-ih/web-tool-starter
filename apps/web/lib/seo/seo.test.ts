import { describe, expect, it } from 'vitest';

import { alternatesFor } from '../alternates.ts';
import {
  breadcrumbs,
  faqPage,
  howTo,
  organization,
  serializeJsonLd,
  webApplication,
} from './jsonld.ts';
import { sitemapEntries, sitemapPages } from './sitemap.ts';

describe('JSON-LD', () => {
  it('builds valid Schema.org objects', () => {
    const steps = ['Drop', 'Pick', 'Download'];
    expect(howTo('How to', steps, 'fr', '/guide')).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      inLanguage: 'fr',
      url: 'http://localhost:3000/fr/guide',
      step: [
        { '@type': 'HowToStep', position: 1, text: 'Drop' },
        { '@type': 'HowToStep', position: 2 },
        { '@type': 'HowToStep', position: 3, url: 'http://localhost:3000/fr/guide#step-3' },
      ],
    });
    expect(faqPage([{ q: 'Is it free?', a: 'Yes.' }], 'en')).toMatchObject({
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Is it free?',
          acceptedAnswer: { '@type': 'Answer', text: 'Yes.' },
        },
      ],
    });
    expect(
      breadcrumbs('ar', [
        { name: 'Home', path: '/' },
        { name: 'X', path: '/x' },
      ]),
    ).toMatchObject({
      itemListElement: [
        { position: 1, item: 'http://localhost:3000/ar' },
        { position: 2, item: 'http://localhost:3000/ar/x' },
      ],
    });
    expect(webApplication('en', '/', 'My Tool', 'd')).toMatchObject({
      '@type': 'WebApplication',
      isAccessibleForFree: true,
      offers: { price: '0' },
    });
    expect(organization('d')).toMatchObject({
      '@type': 'Organization',
      sameAs: [expect.stringContaining('github.com')],
    });
  });

  it('can never close the script tag it lives in', () => {
    expect(serializeJsonLd({ text: '</script><script>alert(1)</script>' })).not.toContain(
      '</script>',
    );
  });
});

describe('hreflang and sitemap', () => {
  it('declares only the languages the page exists in, with x-default', () => {
    expect(alternatesFor('en', '/guide', ['en', 'fr'])).toEqual({
      canonical: '/guide',
      languages: { en: '/guide', fr: '/fr/guide', 'x-default': '/guide' },
    });
    expect(alternatesFor('fr', '/', ['fr'])).toEqual({
      canonical: '/fr',
      languages: { fr: '/fr' },
    });
  });

  it('lists every page with lastmod and its alternates', async () => {
    const pages = await sitemapPages();
    const paths = pages.map((p) => p.path);
    expect(paths).toEqual(['/', '/privacy', '/terms', '/legal']);
    const entries = sitemapEntries(pages);
    const home = entries.filter((e) => /^http:\/\/localhost:3000\/(fr|es|de|pt|ar)?$/.test(e.url));
    expect(home).toHaveLength(6);
    expect(home[0]?.alternates.languages).toMatchObject({
      en: 'http://localhost:3000/',
      ar: 'http://localhost:3000/ar',
      'x-default': 'http://localhost:3000/',
    });
    expect(entries).toHaveLength(4 * 6);
    for (const entry of entries) expect(entry.lastModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
