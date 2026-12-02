import { getTranslations } from 'next-intl/server';

import { Link } from '@/i18n/navigation.ts';

export default async function NotFound() {
  const t = await getTranslations();
  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <h1 className="text-3xl font-bold">{t('notFound.title')}</h1>
      <p className="text-zinc-600 dark:text-zinc-400">{t('notFound.text')}</p>
      <Link
        href="/"
        className="min-h-11 content-center font-medium text-accent underline underline-offset-2 dark:text-indigo-300"
      >
        {t('notFound.back')}
      </Link>
    </div>
  );
}
