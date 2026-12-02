'use client';

import { Moon, Sun } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { THEME_STORAGE_KEY } from '@/lib/theme.ts';

/** Light/dark switch. The initial theme (saved choice or system) is applied by THEME_INIT_SCRIPT. */
export function ThemeToggle() {
  const t = useTranslations();

  const toggle = () => {
    const root = document.documentElement;
    const dark = !root.classList.contains('dark');
    root.classList.toggle('dark', dark);
    root.style.colorScheme = dark ? 'dark' : 'light';
    try {
      localStorage.setItem(THEME_STORAGE_KEY, dark ? 'dark' : 'light');
    } catch {
      // Private mode or blocked storage: the theme still applies for this page view.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="flex size-11 items-center justify-center rounded-lg text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-accent dark:text-zinc-300 dark:hover:bg-zinc-800"
    >
      <Moon className="size-5 dark:hidden" aria-hidden="true" />
      <Sun className="hidden size-5 dark:block" aria-hidden="true" />
      <span className="sr-only dark:hidden">{t('theme.toDark')}</span>
      <span className="sr-only hidden dark:inline">{t('theme.toLight')}</span>
    </button>
  );
}
