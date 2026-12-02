import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { CharCounter } from '@/components/CharCounter.tsx';
import { JsonLd } from '@/components/JsonLd.tsx';
import { Faq } from '@/components/seo/Faq.tsx';
import { Section } from '@/components/seo/Prose.tsx';
import type { Locale } from '@/i18n/config.ts';
import { alternatesFor } from '@/lib/alternates.ts';
import { BRAND } from '@/lib/brand.ts';
import { faqPage, webApplication } from '@/lib/seo/jsonld.ts';

export async function generateMetadata({ params }: PageProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params;
  return { alternates: alternatesFor(locale as Locale, '/') };
}

/**
 * The home page is the tool: headline, the tool, then short answer-first content that search
 * engines and AI answers can quote (how it works, FAQ), crawlable without JavaScript.
 */
export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations();
  const steps = [t('home.how.step1'), t('home.how.step2'), t('home.how.step3')];
  const faq = [1, 2, 3].map((n) => ({ q: t(`home.faq.q${n}`), a: t(`home.faq.a${n}`) }));

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-5 px-4 py-6 sm:py-10">
      <JsonLd
        data={[
          webApplication(locale as Locale, '/', BRAND.name, t('metadata.description')),
          faqPage(faq, locale as Locale),
        ]}
      />
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
          {t('home.hero.title')}
        </h1>
        <p className="text-pretty text-zinc-600 dark:text-zinc-400">{t('home.hero.subtitle')}</p>
        <p className="text-sm font-medium text-indigo-900 dark:text-indigo-200">
          {t('home.hero.free')}
        </p>
      </div>
      <CharCounter />
      <div className="mt-10 flex w-full flex-col gap-10">
        <Section id="how-it-works" title={t('home.how.title')}>
          <ol className="flex list-decimal flex-col gap-2 ps-5">
            {steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </Section>
        <Faq title={t('home.faq.title')} items={faq} />
      </div>
    </div>
  );
}
