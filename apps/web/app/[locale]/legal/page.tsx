import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { ReactNode } from 'react';

import type { Locale } from '@/i18n/config.ts';
import { Link } from '@/i18n/navigation.ts';
import { alternatesFor } from '@/lib/alternates.ts';
import { CLOUD_ENABLED } from '@/lib/flags.ts';
import { LEGAL, PENDING } from '@/lib/legal.ts';

/**
 * `/legal`: mentions légales (French law, LCEN art. 6). The notice itself is written in
 * French, the language of the law it follows; the title and introduction are translated.
 */
export async function generateMetadata({
  params,
}: PageProps<'/[locale]/legal'>): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale });
  return {
    title: t('legal.notice.title'),
    description: t('legal.notice.description', { name: LEGAL.name }),
    alternates: alternatesFor(locale, '/legal'),
  };
}

function Part({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-2">
      <h2 id={id} className="text-xl font-semibold">
        {title}
      </h2>
      <div className="flex flex-col gap-2 text-zinc-700 dark:text-zinc-300">{children}</div>
    </section>
  );
}

export default async function LegalNoticePage({ params }: PageProps<'/[locale]/legal'>) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations();
  // The notice is French: an undecided value reads "à compléter" whatever the page language.
  const v = (value: string) => (value === PENDING ? '[à compléter]' : value);
  const { host, email, repository, site, name } = LEGAL;
  const linkClass = 'underline underline-offset-2';
  // Server features off: no API server to declare (lib/flags.ts).
  const apiHost = CLOUD_ENABLED ? LEGAL.processors.find((p) => p.role === 'apiHost') : undefined;

  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold tracking-tight">{t('legal.notice.title')}</h1>
        {locale !== 'fr' && (
          <p className="text-lg text-zinc-700 dark:text-zinc-300">{t('legal.notice.intro')}</p>
        )}
      </header>
      <div lang="fr" dir="ltr" className="flex flex-col gap-8">
        <Part id="editeur" title="Éditeur du site">
          <p>
            Le site {name} ({site}) est édité à titre non professionnel par une personne physique,
            dans le cadre d’un projet open source sans activité commerciale. Son code source est
            publié sous licence MIT :{' '}
            <a href={repository} className={linkClass}>
              {repository}
            </a>
            .
          </p>
          <p>
            Conformément à l’article 6, III, 2 de la loi n° 2004-575 du 21 juin 2004 pour la
            confiance dans l’économie numérique, l’éditeur, personne physique agissant à titre non
            professionnel, a choisi de ne pas rendre publique son identité. Ses coordonnées ont été
            communiquées à l’hébergeur mentionné ci-dessous.
          </p>
          <p>
            Contact :{' '}
            <a href={`mailto:${email}`} className={linkClass}>
              {email}
            </a>
            , ou par les tickets du dépôt.
          </p>
        </Part>
        <Part id="hebergement" title="Hébergement">
          <p>
            Le site est hébergé par {v(host.name)}, {v(host.address)}, téléphone : {v(host.phone)}.
          </p>
          {apiHost && (
            <p>
              Le serveur applicatif est hébergé par {v(apiHost.name)} ({v(apiHost.country)}).
            </p>
          )}
        </Part>
        <Part id="propriete" title="Propriété intellectuelle">
          <p>
            Le code source de {name} est publié sous licence MIT. Le nom, le logo et les textes du
            site restent la propriété de l’éditeur. Les contenus saisis par les utilisateurs restent
            leur propriété : l’éditeur ne revendique aucun droit sur eux.
          </p>
        </Part>
        <Part id="donnees" title="Données personnelles">
          <p>
            Le traitement des données est décrit dans la{' '}
            <Link href="/privacy" locale="fr" className="underline underline-offset-2">
              politique de confidentialité
            </Link>
            . Pour exercer vos droits, écrivez à{' '}
            <a href={`mailto:${email}`} className={linkClass}>
              {email}
            </a>
            . Vous pouvez aussi saisir la CNIL.
          </p>
        </Part>
      </div>
    </article>
  );
}
