import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import type { Block, LegalDoc } from '@/content/legal/types.ts';
import { fillTokens } from '@/content/legal/index.ts';
import { analyticsEnabled } from '@/lib/analytics.ts';
import { CLOUD_ENABLED } from '@/lib/flags.ts';
import { LEGAL, PENDING } from '@/lib/legal.ts';

/** The repository URL and the contact address become links; the rest stays text. */
function linkify(text: string): ReactNode[] {
  const targets = [LEGAL.repository, LEGAL.email];
  return text
    .split(
      new RegExp(`(${targets.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`),
    )
    .map((part, i) =>
      targets.includes(part as (typeof targets)[number]) ? (
        <a
          key={i}
          href={part.includes('@') ? `mailto:${part}` : part}
          className="underline underline-offset-2"
        >
          {part}
        </a>
      ) : (
        part
      ),
    );
}

/** A legal page (privacy policy, terms of use) rendered from its written content. */
export async function LegalArticle({ doc, date }: { doc: LegalDoc; date: string }) {
  const t = await getTranslations();
  const pending = `[${t('legal.pending')}]`;
  const fill = (text: string) => linkify(fillTokens(text, pending, date));
  const show = (value: string) => (value === PENDING ? pending : value);
  const roles = {
    webHost: t('legal.roles.webHost'),
    apiHost: t('legal.roles.apiHost'),
    cdn: t('legal.roles.cdn'),
    analytics: t('legal.roles.analytics'),
    errors: t('legal.roles.errors'),
  };

  const block = (b: Block, key: string) =>
    typeof b === 'string' ? (
      <p key={key}>{fill(b)}</p>
    ) : (
      <ul key={key} className="flex list-disc flex-col gap-1 ps-5">
        {b.list.map((item) => (
          <li key={item}>{fill(item)}</li>
        ))}
      </ul>
    );

  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold tracking-tight text-balance">{doc.title}</h1>
        <p className="text-lg text-pretty text-zinc-700 dark:text-zinc-300">{fill(doc.intro)}</p>
      </header>
      {doc.sections.map((section, i) => (
        <section key={section.heading} aria-labelledby={`s${i}`} className="flex flex-col gap-3">
          <h2 id={`s${i}`} className="text-xl font-semibold">
            {section.heading}
          </h2>
          <div className="flex flex-col gap-3 text-zinc-700 dark:text-zinc-300">
            {section.body.map((b, j) => block(b, `${i}-${j}`))}
          </div>
          {section.processors && (
            <div
              role="region"
              aria-label={section.heading}
              tabIndex={0}
              className="overflow-x-auto rounded-(--radius-card) border border-zinc-200 dark:border-zinc-800"
            >
              <table className="w-full text-sm">
                <thead className="bg-zinc-50 dark:bg-zinc-900">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-start font-medium">
                      {t('legal.processor')}
                    </th>
                    <th scope="col" className="px-4 py-3 text-start font-medium">
                      {t('legal.role')}
                    </th>
                    <th scope="col" className="px-4 py-3 text-start font-medium">
                      {t('legal.country')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {LEGAL.processors
                    // Server features off: no API server (lib/flags.ts).
                    .filter((p) => CLOUD_ENABLED || p.role !== 'apiHost')
                    // Analytics: only when switched on in the build environment.
                    .filter((p) => analyticsEnabled() || p.role !== 'analytics')
                    .map((p) => (
                      <tr key={p.role}>
                        <td className="px-4 py-3">
                          {p.url ? (
                            <a href={p.url} className="underline underline-offset-2">
                              {show(p.name)}
                            </a>
                          ) : (
                            show(p.name)
                          )}
                        </td>
                        <td className="px-4 py-3">{roles[p.role]}</td>
                        <td className="px-4 py-3">{show(p.country)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ))}
    </article>
  );
}
