'use client';

import { X } from 'lucide-react';
import { useEffect, useState } from 'react';

import { AUTO_SWITCH_HASH, DEFAULT_LOCALE } from '@/i18n/config.ts';
import { Link, usePathname } from '@/i18n/navigation.ts';
import { track } from '@/lib/analytics.ts';
import { saveLocaleChoice } from '@/lib/localeCookie.ts';

export interface LanguageSuggestionText {
  /** "Showing in Français" in the current language. */
  showing: string;
  /** "Switch back to English" in the current language. */
  switchBack: string;
  /** The same two strings in English, for visitors who can't read the current language. */
  showingEn: string;
  switchBackEn: string;
  dismiss: string;
}

/** Small dismissible bar shown once after an automatic language switch. */
export function LanguageSuggestion({ text }: { text: LanguageSuggestionText }) {
  const [visible, setVisible] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (window.location.hash !== AUTO_SWITCH_HASH) return;
    history.replaceState(null, '', window.location.pathname + window.location.search);
    // The proxy switched an unprefixed (English) URL to the visitor's language.
    track({
      name: 'language_changed',
      props: { from: DEFAULT_LOCALE, to: document.documentElement.lang, method: 'auto' },
    });
    // Reading the URL fragment is only possible after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVisible(true);
  }, []);

  if (!visible) return null;

  const backLink = (label: string, lang?: string) => (
    <Link
      href={pathname}
      locale={DEFAULT_LOCALE}
      hrefLang={DEFAULT_LOCALE}
      lang={lang}
      onClick={() => saveLocaleChoice(DEFAULT_LOCALE)}
      className="font-medium underline underline-offset-2 hover:no-underline"
    >
      {label}
    </Link>
  );

  return (
    <div
      role="status"
      className="border-b border-indigo-200 bg-indigo-50 text-sm text-indigo-950 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-100"
    >
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-2">
        <p className="flex-1">
          {text.showing} · {backLink(text.switchBack)}
          <span
            lang="en"
            dir="ltr"
            className="block text-indigo-800 sm:ms-2 sm:inline dark:text-indigo-300"
          >
            ({text.showingEn} · {backLink(text.switchBackEn, 'en')})
          </span>
        </p>
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label={text.dismiss}
          className="flex size-11 shrink-0 items-center justify-center rounded-lg hover:bg-indigo-100 focus-visible:outline-2 focus-visible:outline-accent dark:hover:bg-indigo-900"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
