# Starting a new project from this template

A checklist, in order. `my-tool`, `My Tool` and `example.com` stand for your project's slug,
name and domain.

## 1. Create the repository

- On GitHub: **Use this template → Create a new repository** (public or private), or
  `gh repo create your-name/my-tool --template ibrahim-ih/web-tool-starter --public --clone`.
- Locally: `nvm use && corepack enable && pnpm install`, then `cp .env.example .env`.
- Create the `develop` branch from `main` and push it: `git switch -c develop && git push -u origin develop`.

## 2. Rename

- Root `package.json`: `name`, `description`. Keep `version` at `0.1.0` until the first release.
- Package scope: replace `@starter/` everywhere (`apps/*/package.json`, `packages/*/package.json`,
  imports, `.github/workflows/ci.yml`, `docker/api.Dockerfile`, `next.config.ts`), then
  `pnpm install` to refresh the lockfile. A quick way:
  `grep -rl '@starter/' --exclude-dir=node_modules . | xargs sed -i '' 's#@starter/#@my-tool/#g'`.
- Docker: image and compose names (`web-tool-api`, `web-tool`) in `docker/` and the CI workflow;
  the jobs folder `/var/lib/web-tool/jobs`; the Redis key prefix `web-tool` in `apps/api/src/app.ts`.
- `README.md`, `CHANGELOG.md` (keep the format), `LICENSE` (holder and year).

## 3. Brand

- `apps/web/lib/brand.ts`: name, short name, tagline, contact e-mail, repository URL, theme color.
  Either change the defaults there or set `NEXT_PUBLIC_BRAND_*`, `NEXT_PUBLIC_CONTACT_EMAIL` and
  `NEXT_PUBLIC_REPOSITORY_URL` in `.env` and in Cloudflare Pages.
- Logo: replace `apps/web/app/icon.svg` (keep it small: no metadata, under 1 KB), and copy the same
  markup into `LOGO_SVG` (`lib/brand.ts`) and `components/Logo.tsx`. `lib/brand.test.ts` checks
  that the first two match.
- Raster icons: regenerate `public/icons/icon-192.png`, `icon-512.png`, `maskable-512.png`
  (full-bleed background, mark inside the central 80 %), `app/apple-icon.png` (180 px) and
  `app/favicon.ico` (16, 32, 48 px) from the new logo.
- Accent color: `--color-accent` in `app/globals.css` (and `themeColor` in `lib/brand.ts`).

## 4. The tool

- Replace `components/CharCounter.tsx` and `lib/textStats.ts` with your tool, and the
  `tool.*`, `home.*` and `metadata.*` messages in `apps/web/messages/*.json` (all six languages;
  `pnpm i18n:check` lists what is missing).
- Server work, if any: add a task in `apps/api/src/lib/tasks.ts` and call it with `runJob()` from
  `lib/cloud/client.ts`. Keep `NEXT_PUBLIC_CLOUD_ENABLED=false` until the API is deployed.
- New pages: add them to `lib/seo/sitemap.ts`, `scripts/js-budget.js` (if they carry the tool) and
  `e2e/a11y.spec.ts`.
- Update the tests that name the example (`e2e/seo.spec.ts`, `e2e/security.spec.ts`,
  `e2e/a11y.spec.ts`, `lib/textStats.test.ts`).

## 5. Legal pages

- `apps/web/lib/legal.ts`: host and processors (Cloudflare and Umami are filled in), the API host
  once server features ship, and `updated` whenever the texts change.
- Read `content/legal/en.ts` and adapt what your tool does with user data; mirror the change in
  the five other languages (`lib/legal.test.ts` checks the structure and the length of titles).
- `/legal` (mentions légales) is written for a private individual publishing a non-commercial
  project (LCEN art. 6-III-2: identity given to the host only). Change it if a company publishes
  the site.

## 6. Domain and Cloudflare Pages

Follow [`deploy.md`](deploy.md): connect the repository (production branch `main`, root
directory `apps/web`), set the environment variables (`NEXT_PUBLIC_SITE_URL=https://example.com`,
`NEXT_PUBLIC_ENV=production` for Production and `staging` for Preview, the brand variables),
add the custom domain and the `www` redirect, and Email Routing for the contact address.

## 7. Analytics (Umami)

Create the website in Umami Cloud, then set `NEXT_PUBLIC_ANALYTICS_PROVIDER=umami`,
`NEXT_PUBLIC_ANALYTICS_HOST=https://cloud.umami.is` and `NEXT_PUBLIC_ANALYTICS_SITE=<website id>`
in the **Production** variables of Pages only, then redeploy. The privacy policy lists Umami as
soon as these are set. Details: [`deploy.md`](deploy.md#6-audience-measurement-umami-cloud).

## 8. GitHub settings

Run `scripts/github-setup.sh your-name/my-tool` (needs `gh` with admin rights). It:

- sets `develop` as the default branch, allows merge commits and squash merges (no rebase), and
  deletes merged branches;
- creates the labels of `.github/labels.json` (`type:*`, `area:*`, `priority:*`);
- creates the milestones (edit the list in the script first);
- protects `main` and `develop`: pull request required, the `ci` check must pass on an up-to-date
  branch, no force-push, no deletion, conversations resolved.

Run it after the first CI run on `develop`, so the `ci` check exists. If branch protection is not
available on your plan for a private repository, the script stops at that step: the rest is done.

Then, in **Settings**: enable private vulnerability reporting (**Security → Private vulnerability
reporting**) and Dependabot alerts.

## 9. First release

When the tool is ready: `release/1.0.0` from `develop`, bump the versions, move the
`[Unreleased]` notes of `CHANGELOG.md` under `[1.0.0]`, merge into `main`, tag `v1.0.0`, and merge
`main` back into `develop`.
