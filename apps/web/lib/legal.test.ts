import { describe, expect, it } from 'vitest';

import { LOCALE_CODES } from '@/i18n/config.ts';
import { BRAND } from '@/lib/brand.ts';
import { LEGAL, PENDING, pendingFields } from '@/lib/legal.ts';

import { fillTokens, legalContent } from '@/content/legal/index.ts';
import type { LegalDoc } from '@/content/legal/types.ts';

const TOKENS = new Set(['name', 'email', 'repo', 'ttl', 'quota', 'updated']);
const text = (doc: LegalDoc) =>
  [
    doc.intro,
    ...doc.sections.flatMap((s) => s.body.flatMap((b) => (typeof b === 'string' ? [b] : b.list))),
  ].join('\n');
const filled = (value: string) => fillTokens(value, '', '');

describe.each(LOCALE_CODES)('legal pages in %s', (locale) => {
  // The full texts (server features on); the device-only versions are checked below.
  const { privacy, terms } = legalContent(locale, true);
  const en = legalContent('en', true);

  it('follow the English structure', () => {
    for (const [doc, ref] of [
      [privacy, en.privacy],
      [terms, en.terms],
    ] as const) {
      expect(doc.sections.map((s) => s.processors ?? false)).toEqual(
        ref.sections.map((s) => s.processors ?? false),
      );
      expect(`${filled(doc.title)} | ${BRAND.name}`.length).toBeLessThanOrEqual(60);
      expect(filled(doc.description).length).toBeLessThanOrEqual(155);
    }
  });

  it('state every fact the privacy policy must cover', () => {
    const p = text(privacy);
    for (const token of ['{ttl}', '{quota}', '{email}', '{updated}', '{repo}']) {
      expect(p).toContain(token);
    }
    expect(p).toContain('NEXT_LOCALE');
    expect(privacy.sections.some((s) => s.processors)).toBe(true);
    const t = text(terms);
    for (const token of ['{quota}', '{ttl}', '{email}', 'MIT']) expect(t).toContain(token);
  });

  it('describe a device-only service when server features are off', () => {
    const local = legalContent(locale, false);
    const p = text(local.privacy);
    for (const token of ['{ttl}', '{quota}']) {
      expect(p).not.toContain(token);
      expect(text(local.terms)).not.toContain(token);
    }
    expect(p).toContain('NEXT_LOCALE');
    expect(p).toContain('{email}');
    expect(local.privacy.sections.map((s) => s.heading)).toEqual(
      privacy.sections.map((s) => s.heading),
    );
  });

  it('only use known tokens', () => {
    for (const doc of [privacy, terms]) {
      const used = [...text(doc).matchAll(/\{(\w+)\}/g)].map(([, key]) => key);
      expect(used.filter((key) => !TOKENS.has(key ?? ''))).toEqual([]);
    }
  });
});

describe('legal facts', () => {
  it('fill the tokens from lib/legal.ts', () => {
    expect(fillTokens('{name}: {ttl} min, {quota}/day, {updated}', '?', '2 Dec')).toBe(
      `${BRAND.name}: ${LEGAL.fileTtlMinutes} min, ${LEGAL.freeDailyJobs}/day, 2 Dec`,
    );
    expect(fillTokens('{email} {repo}', '[pending]', '')).toBe(
      `${LEGAL.email} ${LEGAL.repository}`,
    );
  });

  it('match the API limits', async () => {
    const { loadEnv } = await import('../../api/src/env.ts');
    const env = loadEnv({ NODE_ENV: 'test' });
    expect(LEGAL.fileTtlMinutes * 60).toBe(env.FILE_TTL_SECONDS);
    expect(LEGAL.freeDailyJobs).toBe(env.FREE_DAILY_QUOTA);
  });

  it('take the publisher name and contact from the brand', () => {
    expect(LEGAL.name).toBe(BRAND.name);
    expect(LEGAL.email).toBe(BRAND.email);
    expect(LEGAL.repository).toBe(BRAND.repository);
    // Only the API host is undecided until server features ship.
    expect(pendingFields()).toEqual(['processors[2].name', 'processors[2].country']);
  });

  it('list what is still to be filled in before launch', () => {
    expect(pendingFields({ a: PENDING, b: [{ c: PENDING }], d: 'ok' })).toEqual(['a', 'b[0].c']);
  });
});
