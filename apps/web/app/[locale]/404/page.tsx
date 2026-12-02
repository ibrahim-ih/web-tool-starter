import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import type { Locale } from '@/i18n/config.ts';

import NotFound from '../not-found.tsx';

/**
 * The localized "page not found", exported as /<locale>/404.html: Cloudflare Pages serves the
 * nearest 404.html for a missing URL (scripts/pages-build.ts), so /de/nope gets the German page.
 */
export async function generateMetadata({ params }: PageProps<'/[locale]/404'>): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as Locale });
  return { title: t('notFound.title'), robots: { index: false, follow: true } };
}

export default async function NotFoundPage({ params }: PageProps<'/[locale]/404'>) {
  setRequestLocale((await params).locale as Locale);
  return <NotFound />;
}
