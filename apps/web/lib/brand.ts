/**
 * Everything that names the product, in one place: change these (or set the variables in
 * .env / the hosting dashboard) when starting a new project from the template. Read directly from
 * `process.env` (inlined at build) so client components can import this file without Zod.
 */
const env = (value: string | undefined, fallback: string) => value?.trim() || fallback;

export const BRAND = {
  /** Product name: header, titles, manifest, structured data, legal pages. */
  name: env(process.env.NEXT_PUBLIC_BRAND_NAME, 'My Tool'),
  /** Short name for the home screen icon (12 characters or fewer). */
  shortName: env(process.env.NEXT_PUBLIC_BRAND_SHORT_NAME, 'My Tool'),
  /** One English sentence: web app manifest, llms.txt, Open Graph image. */
  tagline: env(
    process.env.NEXT_PUBLIC_BRAND_TAGLINE,
    'A small, private tool that runs in your browser.',
  ),
  /** Public source code (footer, legal pages, structured data). */
  repository: env(process.env.NEXT_PUBLIC_REPOSITORY_URL, 'https://github.com/your-name/my-tool'),
  /** Contact address for privacy requests, legal notices and security reports. */
  email: env(process.env.NEXT_PUBLIC_CONTACT_EMAIL, 'contact@example.com'),
  /** Accent color of the manifest and the Open Graph image (Tailwind's `--color-accent`). */
  themeColor: '#4f46e5',
} as const;

/**
 * The logo, as served at /icon.svg (app/icon.svg). Inlined where a file can't be read at render
 * time (Open Graph image). lib/brand.test.ts keeps the two identical.
 */
export const LOGO_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#4f46e5"/><rect x="16" y="16" width="32" height="32" rx="8" fill="none" stroke="#fff" stroke-width="4"/><circle cx="32" cy="32" r="5" fill="#fff"/></svg>';
