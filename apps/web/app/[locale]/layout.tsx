import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { Footer } from '@/components/Footer.tsx';
import { Header } from '@/components/Header.tsx';
import { JsonLd } from '@/components/JsonLd.tsx';
import { LanguageSuggestion } from '@/components/LanguageSuggestion.tsx';
import { Telemetry } from '@/components/Telemetry.tsx';
import {
  DEFAULT_LOCALE,
  LOCALE_CODES,
  type Locale,
  getLocaleConfig,
  isLocale,
} from '@/i18n/config.ts';
import { BRAND } from '@/lib/brand.ts';
import { isIndexable, publicEnv } from '@/lib/env.ts';
import { inter, jetbrainsMono, notoSansArabic } from '@/lib/fonts.ts';
import { organization } from '@/lib/seo/jsonld.ts';
import { THEME_INIT_SCRIPT } from '@/lib/theme.ts';

/** Unknown locales call notFound() in the layout. */
export function generateStaticParams() {
  return LOCALE_CODES.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#09090b' },
  ],
};

export async function generateMetadata({ params }: LayoutProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return {
    metadataBase: new URL(publicEnv.NEXT_PUBLIC_SITE_URL),
    title: { default: `${BRAND.name} — ${t('metadata.title')}`, template: `%s | ${BRAND.name}` },
    description: t('metadata.description'),
    applicationName: BRAND.name,
    robots: isIndexable ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      type: 'website',
      siteName: BRAND.name,
      title: t('metadata.title'),
      description: t('metadata.description'),
      locale: getLocaleConfig(locale as Locale).intl.replace('-', '_'),
      images: [{ url: '/og.png', width: 1200, height: 630, alt: BRAND.name }],
    },
    twitter: { card: 'summary_large_image', images: ['/og.png'] },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const { dir, nativeName, englishName } = getLocaleConfig(locale);
  const t = await getTranslations({ locale });
  const tEn = await getTranslations({ locale: DEFAULT_LOCALE });
  const english = getLocaleConfig(DEFAULT_LOCALE).nativeName;

  const fontClasses = [inter.variable, jetbrainsMono.variable];
  if (locale === 'ar') fontClasses.push(notoSansArabic.variable);

  return (
    <html lang={locale} dir={dir} className={fontClasses.join(' ')} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <JsonLd data={organization(tEn('metadata.description'))} />
      </head>
      <body className="flex min-h-dvh flex-col bg-white font-sans text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100">
        <NextIntlClientProvider>
          <a
            href="#main"
            className="sr-only z-50 rounded-lg bg-accent px-4 py-2 text-white focus:not-sr-only focus:absolute focus:start-4 focus:top-4"
          >
            {t('a11y.skipToContent')}
          </a>
          <LanguageSuggestion
            text={{
              showing: t('language.suggestion.showing', { language: nativeName }),
              switchBack: t('language.suggestion.switchBack', { language: english }),
              showingEn: tEn('language.suggestion.showing', { language: englishName }),
              switchBackEn: tEn('language.suggestion.switchBack', { language: english }),
              dismiss: t('language.suggestion.dismiss'),
            }}
          />
          <Header />
          <main id="main" className="flex flex-1 flex-col">
            {children}
          </main>
          <Footer />
          <Telemetry />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
