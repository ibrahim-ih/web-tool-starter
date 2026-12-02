# Deploying the web app on Cloudflare Pages

By default the site is fully static: the tool runs in the browser, and server features are off
(`NEXT_PUBLIC_CLOUD_ENABLED=false`). It runs on the free plan of Cloudflare Pages; the only cost
is the domain. Below, `example.com` stands for your domain and `your-name/my-tool` for your
repository.

## What the build produces

`pnpm --filter @starter/web build` runs `next build` (static export, `output: 'export'`), then
`scripts/pages-build.ts`, which turns `apps/web/out/` into a Pages site:

| File                         | Role                                                                                                                                                                         |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `*.html`, `_next/`, `og.png` | The pages (English at the root, other languages under `/fr`, `/es`…), assets and the Open Graph image.                                                                       |
| `<locale>/404.html`          | "Page not found" in each language. Pages serves the nearest one.                                                                                                             |
| `_headers`                   | Security headers from `lib/security.ts` (CSP, HSTS, `nosniff`, referrer and permissions policies, no framing). Outside production it adds `X-Robots-Tag: noindex, nofollow`. |
| `_redirects`                 | `/en` and `/en/*` → the unprefixed English URLs (301).                                                                                                                       |
| `_routes.json`               | Runs the language Function on unprefixed pages only.                                                                                                                         |
| `functions/_middleware.ts`   | The Pages Function: redirects a first visit to the browser language (or the saved choice) on unprefixed URLs. Crawlers are never redirected.                                 |

To check it locally like Pages does: `pnpm --filter @starter/web start` (serves `out/` with
the same rules and runs the Function). The e2e tests and Lighthouse use the same server.

## 1. Connect the repository

In the Cloudflare dashboard: **Workers & Pages → Create → Pages → Connect to Git**, choose
`your-name/my-tool`.

| Setting                | Value                                                                                               |
| ---------------------- | --------------------------------------------------------------------------------------------------- |
| Production branch      | `main`                                                                                              |
| Framework preset       | None                                                                                                |
| Root directory         | `apps/web`                                                                                          |
| Build command          | `cd ../.. && corepack enable && pnpm install --frozen-lockfile && pnpm --filter @starter/web build` |
| Build output directory | `out`                                                                                               |

The root directory makes Pages find `functions/` (the language redirect) next to `out/`.

### Environment variables

Set them under **Settings → Environment variables**, separately for Production and Preview.

| Variable                     | Production                | Preview (staging)     |
| ---------------------------- | ------------------------- | --------------------- |
| `NODE_VERSION`               | `24`                      | `24`                  |
| `NEXT_PUBLIC_ENV`            | `production`              | `staging`             |
| `NEXT_PUBLIC_SITE_URL`       | `https://example.com`     | `https://example.com` |
| `NEXT_PUBLIC_CLOUD_ENABLED`  | `false`                   | `false`               |
| `NEXT_PUBLIC_RELEASE`        | the release tag, optional | optional              |
| `NEXT_PUBLIC_BRAND_NAME`     | your product name         | same                  |
| `NEXT_PUBLIC_CONTACT_EMAIL`  | `contact@example.com`     | same                  |
| `NEXT_PUBLIC_REPOSITORY_URL` | your public repository    | same                  |

The brand variables have placeholders in `apps/web/lib/brand.ts`; set them here or change the
defaults in that file.

Analytics: see [section 6](#6-audience-measurement-umami-cloud). Sentry (`NEXT_PUBLIC_SENTRY_DSN`) stays empty until
it is set up; see `.env.example`.

## 2. Previews are staging

Every branch and pull request gets a preview URL (`<hash>.<project>.pages.dev`). Built with
`NEXT_PUBLIC_ENV=staging`, previews are never indexed:

- `X-Robots-Tag: noindex, nofollow` on every response;
- `<meta name="robots" content="noindex">` on every page;
- `robots.txt` disallows everything.

`develop` can be given a fixed preview alias in **Settings → Builds → Branch deployments**, to
serve as `staging`.

## 3. Domain

1. **Custom domains → Set up a domain**: `example.com`. When the domain is on Cloudflare, the
   DNS record is created automatically.
2. Add `www.example.com` the same way, then redirect it to the apex: **Rules → Redirect
   Rules** (zone `example.com`), "Redirect from WWW to root" template, 301, keep the query
   string.
3. **SSL/TLS**: mode Full (strict), "Always Use HTTPS" on. HSTS is already sent by `_headers`;
   don't turn on HSTS _preload_ without deciding it first (it can't easily be undone).

## 4. E-mail

`contact@example.com` (legal pages, privacy requests, `SECURITY.md`): **Email → Email
Routing**, free, forwards it to a personal address.

## 5. After the first production deploy

- Check the headers on https://securityheaders.com (expected: A).
- Submit `https://example.com/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
- Ping IndexNow on each release.

## 6. Audience measurement (Umami Cloud)

Visitors, page views, tool use and language changes, as aggregated numbers: no cookie, no
identifier, no user content. Events go straight from the browser to Umami's API
(`https://cloud.umami.is/api/send`): no Umami script is loaded, and the CSP allows that origin
only when the three variables below are set.

1. In Umami Cloud: **Settings → Websites → (the site) → Edit**. The **Website ID** is the UUID shown
   there (the same as `data-website-id` in the tracking code).
2. In Cloudflare Pages: **Settings → Environment variables → Production** (not Preview, so
   staging visits don't count):

   | Variable                         | Value                    |
   | -------------------------------- | ------------------------ |
   | `NEXT_PUBLIC_ANALYTICS_PROVIDER` | `umami`                  |
   | `NEXT_PUBLIC_ANALYTICS_HOST`     | `https://cloud.umami.is` |
   | `NEXT_PUBLIC_ANALYTICS_SITE`     | the Website ID           |

3. Redeploy production (**Deployments → latest production deployment → Retry deployment**): the
   variables are read at build time.

With these set, the privacy policy lists Umami among the service providers automatically.

What arrives in Umami:

| Event              | Properties                                              | When                                                    |
| ------------------ | ------------------------------------------------------- | ------------------------------------------------------- |
| page view          | path, referrer (without query string), browser language | every page                                              |
| `language_changed` | `from`, `to`, `method` (`button` / `auto`)              | language menu, or the automatic redirect on first visit |
| `tool_used`        | `tool`                                                  | first use of the tool on a page                         |
| `cloud_job`        | `task`, `status` (`done` / `error`), `ms`               | a server job ends (server features on)                  |

Add your own events to the `AnalyticsEvent` type in `apps/web/lib/analytics.ts`: names, counts,
timings and codes only, never user content. In Umami: **Events** shows the counts per event;
click an event to break it down by property.

## Limits of the free plan (as of December 2026)

- 500 builds a month; 20,000 files and 25 MiB per file per deployment.
- Static requests are unlimited. The language Function counts toward the Workers free quota
  (100,000 requests a day): `_routes.json` keeps it off assets and prefixed pages, and the
  English pages redirect only on a first visit.

## Server features (API)

The API (`apps/api`, Docker image `docker/api.Dockerfile`) isn't deployed by default. To turn
server features on: deploy the API (any container host, with Redis for the BullMQ queue and a
random `SIGNING_SECRET`), set `NEXT_PUBLIC_CLOUD_ENABLED=true` and `NEXT_PUBLIC_API_URL` in
Pages, set the API's `CORS_ORIGINS` to the site's origin, and add the API host to
`apps/web/lib/legal.ts` (it is listed as "to be completed" until then).
