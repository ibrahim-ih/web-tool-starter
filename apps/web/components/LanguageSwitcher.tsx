'use client';

import { Check, ChevronDown, Globe } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';

import { LOCALES, type Locale } from '@/i18n/config.ts';
import { Link, usePathname } from '@/i18n/navigation.ts';
import { track } from '@/lib/analytics.ts';
import { saveLocaleChoice } from '@/lib/localeCookie.ts';

/**
 * Globe button + list of languages. Each option is a plain link to the same page in that
 * language, so it works without JavaScript and is crawlable; with JavaScript the choice is saved.
 */
export function LanguageSwitcher({ placement = 'down' }: { placement?: 'down' | 'up' }) {
  const t = useTranslations();
  const current = useLocale() as Locale;
  const pathname = usePathname();
  const ref = useRef<HTMLDetailsElement>(null);
  const currentName = LOCALES.find((l) => l.code === current)?.nativeName ?? current;

  useEffect(() => {
    const details = ref.current;
    if (!details) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && details.open) {
        details.open = false;
        details.querySelector('summary')?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (details.open && !details.contains(e.target as Node)) details.open = false;
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick);
    };
  }, []);

  return (
    <details ref={ref} className="group relative">
      <summary
        className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-accent dark:text-zinc-300 dark:hover:bg-zinc-800 [&::-webkit-details-marker]:hidden"
        aria-label={t('language.label', { language: currentName })}
      >
        <Globe className="size-4" aria-hidden="true" />
        <span>{currentName}</span>
        <ChevronDown
          className="size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none"
          aria-hidden="true"
        />
      </summary>
      <ul
        className={`absolute end-0 z-20 w-48 overflow-hidden rounded-xl border border-zinc-200 bg-white py-1 shadow-lg dark:border-zinc-800 dark:bg-zinc-900 ${placement === 'up' ? 'bottom-full mb-2' : 'top-full mt-2'}`}
      >
        {LOCALES.map((l) => (
          <li key={l.code}>
            <Link
              href={pathname}
              locale={l.code}
              lang={l.code}
              hrefLang={l.code}
              dir={l.dir}
              aria-current={l.code === current ? 'true' : undefined}
              onClick={() => {
                saveLocaleChoice(l.code);
                if (l.code !== current) {
                  track({
                    name: 'language_changed',
                    props: { from: current, to: l.code, method: 'button' },
                  });
                }
              }}
              className="flex min-h-11 items-center justify-between gap-2 px-4 text-sm text-zinc-700 hover:bg-zinc-100 focus-visible:bg-zinc-100 focus-visible:outline-none dark:text-zinc-200 dark:hover:bg-zinc-800 dark:focus-visible:bg-zinc-800"
            >
              <span>{l.nativeName}</span>
              {l.code === current && <Check className="size-4 text-accent" aria-hidden="true" />}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
