import type { Locale } from '@/i18n/config.ts';
import { CLOUD_ENABLED } from '@/lib/flags.ts';
import { LEGAL, PENDING } from '@/lib/legal.ts';

import ar from './ar.ts';
import de from './de.ts';
import en from './en.ts';
import es from './es.ts';
import fr from './fr.ts';
import pt from './pt.ts';
import type { Block, LegalContent, LegalDoc } from './types.ts';

/** Legal pages per language. Server components only: none of it ships as JavaScript. */
const CONTENT: Record<Locale, LegalContent> = { en, fr, es, de, pt, ar };

/** The legal texts as published: with server features off, the device-only versions. */
export function legalContent(
  locale: Locale,
  cloud = CLOUD_ENABLED,
): Pick<LegalContent, 'privacy' | 'terms'> {
  const content = CONTENT[locale];
  if (cloud) return content;
  const patch = (doc: LegalDoc, bodies: Record<number, Block[]>): LegalDoc => ({
    ...doc,
    sections: doc.sections.map((section, i) => ({ ...section, body: bodies[i] ?? section.body })),
  });
  return {
    privacy: patch(content.privacy, content.local.privacy),
    terms: patch(content.terms, content.local.terms),
  };
}

/**
 * Fills the {tokens} of a legal text from lib/legal.ts. A value still PENDING shows as `pending`
 * (the localized "to be completed").
 */
export function fillTokens(text: string, pending: string, date: string): string {
  const show = (value: string) => (value === PENDING ? pending : value);
  const values: Record<string, string> = {
    name: LEGAL.name,
    email: show(LEGAL.email),
    repo: LEGAL.repository,
    ttl: String(LEGAL.fileTtlMinutes),
    quota: String(LEGAL.freeDailyJobs),
    updated: date,
  };
  return text.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}
