import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';

import { LegalArticle } from '@/components/legal/LegalArticle.tsx';
import { fillTokens, legalContent } from '@/content/legal/index.ts';
import { type Locale, getLocaleConfig } from '@/i18n/config.ts';
import { alternatesFor } from '@/lib/alternates.ts';
import { LEGAL } from '@/lib/legal.ts';
import { formatDate } from '@/lib/format.ts';

/** `/terms`, in every language. */
export async function generateMetadata({
  params,
}: PageProps<'/[locale]/terms'>): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const doc = legalContent(locale).terms;
  return {
    title: fillTokens(doc.title, '', ''),
    description: fillTokens(doc.description, '', ''),
    alternates: alternatesFor(locale, '/terms'),
  };
}

export default async function TermsPage({ params }: PageProps<'/[locale]/terms'>) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const date = formatDate(LEGAL.updated, getLocaleConfig(locale).intl);
  return <LegalArticle doc={legalContent(locale).terms} date={date} />;
}
