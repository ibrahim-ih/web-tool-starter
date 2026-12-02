import type en from '../messages/en.json';
import type { Locale } from './config.ts';

export type Messages = typeof en;

type Tree = { [key: string]: string | Tree };

/** Deep merge: keys missing in `override` keep the English value (never a raw key at runtime). */
export function withFallback(base: Tree, override: Tree): Tree {
  const out: Tree = { ...base };
  for (const [key, value] of Object.entries(override)) {
    const baseValue = base[key];
    out[key] =
      typeof value === 'object' && typeof baseValue === 'object'
        ? withFallback(baseValue, value)
        : value;
  }
  return out;
}

export async function loadMessages(locale: Locale): Promise<Messages> {
  const en = (await import('../messages/en.json')).default as Tree;
  if (locale === 'en') return en as unknown as Messages;
  const local = (await import(`../messages/${locale}.json`)).default as Tree;
  return withFallback(en, local) as unknown as Messages;
}
