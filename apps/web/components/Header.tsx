import { getTranslations } from 'next-intl/server';

import { Link } from '@/i18n/navigation.ts';
import { BRAND } from '@/lib/brand.ts';

import { LanguageSwitcher } from './LanguageSwitcher.tsx';
import { Logo } from './Logo.tsx';
import { ThemeToggle } from './ThemeToggle.tsx';

/** Minimal header: logo and name, language button, theme toggle. */
export async function Header() {
  const t = await getTranslations();
  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto flex max-w-5xl items-center gap-1 px-4 py-2 sm:gap-2">
        <Link
          href="/"
          className="me-auto flex min-h-11 items-center gap-2 rounded-lg pe-2 font-semibold focus-visible:outline-2 focus-visible:outline-accent"
          aria-label={t('header.home', { name: BRAND.name })}
        >
          <Logo className="size-8" />
          <span className="hidden text-lg tracking-tight sm:inline">{BRAND.name}</span>
        </Link>
        <LanguageSwitcher />
        <ThemeToggle />
      </div>
    </header>
  );
}
