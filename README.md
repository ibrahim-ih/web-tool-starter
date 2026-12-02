# Web tool starter

A starter for small, local-first web tools: the tool runs in the browser, the site is a static
export on Cloudflare Pages, and an optional API handles the work a browser can't do, behind a
feature flag. Six languages, SEO, security headers, legal pages and CI are already in place, so a
new project starts with its tool, not its plumbing.

The example tool is a character counter (`apps/web/components/CharCounter.tsx`). Replace it with
yours.

Starting a new project from this template: [`docs/new-project.md`](docs/new-project.md).

## What's included

- **Web** (`apps/web`): Next.js 16 static export, React 19, Tailwind CSS 4, light and dark theme.
- **Languages**: English (default, no URL prefix), French, Spanish, German, Portuguese and Arabic
  (right-to-left), with a language switcher, a Cloudflare Pages Function that redirects a first
  visit to the browser language (never crawlers), and `pnpm i18n:check` in CI.
- **SEO**: sitemap with hreflang alternates, canonical URLs, `robots.txt`, JSON-LD, `llms.txt`,
  web app manifest, Open Graph image, noindex on staging and previews, Lighthouse in CI.
- **Security**: strict content security policy, HSTS, `nosniff`, no framing, permissions policy.
- **Privacy**: no cookie banner needed (one functional cookie), cookieless analytics with Umami or
  Plausible (off until configured), optional Sentry error reports with scrubbing.
- **Legal pages**: privacy policy, terms and legal notice for a personal, non-commercial
  open-source project, in every language, with the name and contact as variables.
- **API** (`apps/api`): Fastify 5 with a job queue (in-process, or BullMQ on Redis), daily
  quotas per hashed IP, rate limits, signed expiring downloads, automatic cleanup and a Docker
  image. Off in the web app until `NEXT_PUBLIC_CLOUD_ENABLED=true`; until then the UI says server
  features are coming soon.
- **Quality**: TypeScript 6 strict, ESLint 9 (with an RTL-safe Tailwind rule), Prettier,
  Vitest with coverage thresholds, Playwright e2e and axe accessibility checks, a 220 KB gzipped
  JS budget, Husky, commitlint and lint-staged.
- **GitHub**: CI workflow, Dependabot, issue and pull request templates, labels and a setup script
  (`scripts/github-setup.sh`).

## Quick start

```bash
nvm use && corepack enable && pnpm install
cp .env.example .env
pnpm dev            # web → http://localhost:3000 · api → http://localhost:4000/v1/health
```

## Scripts

| Script                         | What it does                                                                        |
| ------------------------------ | ----------------------------------------------------------------------------------- |
| `pnpm dev`                     | Runs the web app (:3000) and the API (:4000) in watch mode                          |
| `pnpm build`                   | Builds every package (static site in `apps/web/out`, API bundle in `apps/api/dist`) |
| `pnpm lint`                    | ESLint on the whole repo (fails on warnings)                                        |
| `pnpm format` / `format:check` | Prettier write / check                                                              |
| `pnpm typecheck`               | `tsc --noEmit` in every package                                                     |
| `pnpm test`                    | Vitest unit and API integration tests (`test:coverage` with thresholds)             |
| `pnpm i18n:check`              | Same keys and arguments in every language, no unused key                            |
| `pnpm js-budget`               | Initial JavaScript of the landing pages under 220 KB gzipped (after `build`)        |
| `pnpm test:e2e`                | Playwright on the built site, served like Cloudflare Pages (after `build`)          |

Deployment (Cloudflare Pages, static export): [`docs/deploy.md`](docs/deploy.md).

## Project structure

```
apps/
  web/        Next.js app (static export) and the Pages Function for languages
  api/        Fastify API (src/app.ts builds the app, src/server.ts listens)
packages/
  types/      shared API types and error codes
  config/     tsconfig and ESLint presets
docker/       API image, local compose stack and smoke test
docs/         deployment and new-project checklist
```

## Conventions

- **Git Flow**: `develop` is the default branch; work happens on `feature/<issue>-<slug>`
  branches merged into `develop` by pull request; releases go through `release/<version>` into
  `main`, tagged `v<version>`.
- **Commits and PR titles** follow [Conventional Commits](https://www.conventionalcommits.org/)
  (`feat(web): …`), checked by commitlint in a Git hook and in CI.
- **RTL-safe styles**: ESLint rejects physical Tailwind utilities (`ml-*`, `pr-*`, `left-*`…) in
  the web app; use logical ones (`ms-*`, `pe-*`, `start-*`).
- **Languages**: UI strings live in `apps/web/messages/*.json`; `en.json` is the source of truth.
  Use `t('full.key')` from `useTranslations()` / `getTranslations()` without a namespace so
  `i18n:check` can find unused keys.
- **Install scripts**: pnpm only runs the build scripts of packages listed under `allowBuilds` in
  `pnpm-workspace.yaml`.

## License

[MIT](./LICENSE).
