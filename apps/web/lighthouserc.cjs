// Lighthouse CI: SEO must score 100 on the main page types.
// Run against a production build made with NEXT_PUBLIC_ENV=production, otherwise every page is
// (rightly) noindex and the crawlability audit fails: `pnpm --filter @starter/web lighthouse`.
// Chrome is the Chromium that Playwright already installs for the e2e tests.
// lhci loads its config with require(), hence CommonJS here.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { chromium } = require('@playwright/test');

const PORT = 3100;
const PAGES = ['/', '/ar', '/fr/privacy', '/terms'];

module.exports = {
  ci: {
    collect: {
      startServerCommand: `pnpm start --port ${PORT}`,
      startServerReadyPattern: 'pages-serve',
      url: PAGES.map((path) => `http://localhost:${PORT}${path}`),
      numberOfRuns: 1,
      chromePath: process.env.CHROME_PATH || chromium.executablePath(),
      settings: {
        onlyCategories: ['seo', 'accessibility', 'best-practices'],
        chromeFlags: '--headless=new --no-sandbox',
      },
    },
    assert: {
      assertions: {
        'categories:seo': ['error', { minScore: 1 }],
        'categories:accessibility': ['error', { minScore: 0.95 }],
        'categories:best-practices': ['error', { minScore: 0.95 }],
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: '.lighthouseci',
    },
  },
};
