# @starter/web

Next.js app (App Router), every page under `app/[locale]`. From the repo root: `pnpm dev`, or `pnpm --filter @starter/web dev` to run it alone on :3000.

## Languages

- `i18n/config.ts`: the 6 locales (code, native name, direction, `Intl` locale). Adding one = an entry here + `messages/<code>.json`.
- The site is a static export (Cloudflare Pages, see `docs/deploy.md`). The language of an unprefixed URL is chosen by a Pages Function (`functions/_middleware.ts` → `i18n/redirect.ts`): crawlers are never redirected, then the `NEXT_LOCALE` cookie, then `Accept-Language` on a first visit (one 307 redirect, `Vary: Accept-Language, Cookie`, `Cache-Control: private, no-store`). Prefixed URLs are never redirected. The rules are in `i18n/detect.ts` with unit tests. `next dev` serves English unprefixed through a rewrite, without the redirect.
- After an automatic redirect, the URL carries `#lang-auto` so `LanguageSuggestion` shows once. A fragment keeps static pages cacheable and needs no extra cookie.
- `LanguageSwitcher` renders plain links (crawlable, works without JavaScript); with JavaScript it also saves the choice in `NEXT_LOCALE`.
- Missing translations fall back to English at runtime (`i18n/messages.ts`); `pnpm i18n:check` catches them in CI.

## Theme

`lib/theme.ts` holds an inline script that applies the saved theme (or the system one) before the first paint, so there is no flash. Tailwind's `dark:` variant follows the `dark` class on `<html>`.

## RTL

Use logical utilities (`ms-*`, `pe-*`, `start-*`, `text-start`…). ESLint rejects `ml-*`, `pr-*`, `left-*` and friends. Wrap file names, sizes and numbers in `<bdi>`.

## Tests

- Unit (Vitest): `i18n/*.test.ts`, `lib/*.test.ts`, run by `pnpm test` at the root.
- E2E (Playwright, `e2e/`): `pnpm build && pnpm test:e2e`, against `out/` served like Cloudflare Pages (`scripts/pages-serve.ts`, also `pnpm start`). Covers language detection, crawlers, the language button, RTL overflow, the theme and axe accessibility checks (WCAG 2.2 AA) in light and dark mode, on desktop and mobile.
- Lighthouse (SEO 100, accessibility and best practices ≥ 95 on the main page types): `NEXT_PUBLIC_ENV=production pnpm build && pnpm lighthouse` (a staging build is noindex, so it cannot score 100). Reports go to `.lighthouseci/`; CI runs it in the `lighthouse` job.

## The tool

- The home page (`app/[locale]/page.tsx`) is the tool: a headline, the tool itself, then short
  answer-first content (how it works, FAQ) with `WebApplication` and `FAQPage` JSON-LD.
- `components/CharCounter.tsx` is the example tool, a character counter: a client component
  that works entirely in the browser (`lib/textStats.ts`). Replace it with your own; keep the
  pattern: no upload, results as the user types, `track({ name: 'tool_used' })` once.
- Heavy code (WebAssembly, workers, large libraries) belongs in `import()` calls made on first
  use, so it stays out of the JS budget (`pnpm js-budget`, 220 KB gzipped).

## Server features (cloud flag)

- `NEXT_PUBLIC_CLOUD_ENABLED` (`lib/flags.ts`, default `false`). Off: the tool shows
  `CloudNotice` ("server features are coming soon"), the API is never called and the CSP
  doesn't allow it, and the legal pages use their device-only wording (`local` sections of
  `content/legal/<locale>.ts`).
- On: `CharCounter` shows a "Check on the server" button that runs the API task `text-stats`
  through `lib/cloud/client.ts` (loaded on demand): `POST /jobs`, status over SSE with a polling
  fallback, download of the signed result, then `DELETE`. API base: `NEXT_PUBLIC_API_URL`
  (default `http://localhost:4000/v1`).
- Tests: the e2e suite reads the same variable (`e2e/flags.ts`); CI runs it with the flag off
  (`ci`) and on (`e2e-cloud`). Playwright starts the API (`apps/api/test/e2e-server.ts`) on :4000.

## Brand, SEO and legal pages

- `lib/brand.ts`: name, tagline, contact e-mail, repository and logo, from `NEXT_PUBLIC_BRAND_*`,
  `NEXT_PUBLIC_CONTACT_EMAIL` and `NEXT_PUBLIC_REPOSITORY_URL` (placeholders when empty). The logo
  is `app/icon.svg` (same drawing in `components/Logo.tsx` and `LOGO_SVG`); the PNG icons live in
  `public/icons/` and `app/apple-icon.png`, `app/favicon.ico`.
- SEO: `sitemap.xml` (`lib/seo/sitemap.ts`, add your pages there), hreflang alternates and
  canonical URLs (`lib/alternates.ts`), `robots.txt` (`lib/seo/crawlers.ts`), JSON-LD helpers
  (`lib/seo/jsonld.ts`), `llms.txt`, the web app manifest and one Open Graph image (`/og.png`,
  built at build time). Staging and previews are always noindex.
- Legal pages: `/privacy` and `/terms` from `content/legal/<locale>.ts` (tokens filled from
  `lib/legal.ts`), `/legal` (mentions légales, in French). Written for a personal, non-commercial
  open-source project published by a private individual (LCEN art. 6-III-2).

## Security headers

- `lib/security.ts` builds the headers that `next.config.ts` sends with every response: CSP, HSTS (staging and production only), `nosniff`, `Referrer-Policy`, `Permissions-Policy`, framing denied.
- The CSP only allows scripts from our origin. `'unsafe-inline'` stays in `script-src` because the pages are static and Next.js writes its RSC payload in inline scripts (nonces would force dynamic rendering). `'wasm-unsafe-eval'` lets tools use WebAssembly. `connect-src` lists the API origin from `NEXT_PUBLIC_API_URL`.
- No `eval` in production code: Zod runs `jitless` (`lib/env.ts`). `e2e/security.spec.ts` fails on any CSP violation while using the tool, locally and on the server.

## Analytics and error reports

- `lib/analytics.ts`: cookieless measurement with Umami or Plausible, configured by `NEXT_PUBLIC_ANALYTICS_PROVIDER`, `_HOST` and `_SITE` (see `.env.example`), off when empty. Events go to the provider's HTTP API with `fetch` (no third-party script). The provider origin is added to the CSP `connect-src`.
- Events (`AnalyticsEvent` in `lib/analytics.ts`: `language_changed`, `tool_used`, `cloud_job`) are sent where they happen. Properties are names, counts, timings and codes, never user content.
- `lib/monitoring.ts`: Sentry for browser errors when `NEXT_PUBLIC_SENTRY_DSN` is set. Only a small listener ships with the page; `@sentry/browser` is imported on the first error. No breadcrumbs, no PII, e-mail addresses scrubbed.
- `components/Telemetry.tsx` wires both in the layout.
