import Link from 'next/link';

import { BRAND } from '@/lib/brand.ts';
import { inter } from '@/lib/fonts.ts';

/** Fallback for paths outside any locale. Locale 404s use app/[locale]/not-found.tsx. */
export default function GlobalNotFound() {
  return (
    <html lang="en" className={inter.variable}>
      <body className="flex min-h-dvh items-center justify-center bg-white font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
        <main className="text-center">
          <h1 className="text-2xl font-semibold">Page not found</h1>
          <p className="mt-4">
            <Link href="/" className="text-accent underline">
              Back to {BRAND.name}
            </Link>
          </p>
        </main>
      </body>
    </html>
  );
}
