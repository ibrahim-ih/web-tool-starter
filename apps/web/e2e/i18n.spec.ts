import { type BrowserContext, expect, test } from '@playwright/test';

import { LOCALES } from '../i18n/config.ts';

const CHROME_UA =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';

async function localeCookie(context: BrowserContext) {
  return (await context.cookies()).find((c) => c.name === 'NEXT_LOCALE')?.value;
}

test.describe('automatic language detection', () => {
  test.use({ locale: 'fr-FR', extraHTTPHeaders: { 'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.8' } });

  test('redirects once to the visitor language and shows the suggestion bar', async ({
    page,
    context,
  }) => {
    await page.goto('/privacy');
    await expect(page).toHaveURL(/\/fr\/privacy$/); // hash removed after reading it
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    const bar = page.getByRole('status');
    await expect(bar).toContainText('Affiché en Français');
    await expect(bar).toContainText('Showing in French');
    expect(await localeCookie(context)).toBe('fr');

    // Next visit to an unprefixed URL: saved choice, no suggestion bar this time.
    await page.goto('/');
    await expect(page).toHaveURL(/\/fr$/);
    await expect(page.getByRole('status')).toHaveCount(0);
  });

  test('"Switch back to English" goes to the same page in English and saves it', async ({
    page,
    context,
  }) => {
    await page.goto('/privacy');
    await page.getByRole('status').getByRole('link', { name: 'Switch back to English' }).click();
    await expect(page).toHaveURL(/\/privacy$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    expect(await localeCookie(context)).toBe('en');
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('never redirects a prefixed URL', async ({ page }) => {
    await page.goto('/es/privacy');
    await expect(page).toHaveURL(/\/es\/privacy$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  });
});

test('never redirects crawlers', async ({ request }) => {
  for (const ua of [
    'Mozilla/5.0 (compatible; Googlebot/2.1)',
    'Mozilla/5.0 (compatible; OAI-SearchBot/1.0)',
  ]) {
    const res = await request.get('/privacy', {
      headers: { 'User-Agent': ua, 'Accept-Language': 'fr' },
      maxRedirects: 0,
    });
    expect(res.status(), ua).toBe(200);
  }
});

test('redirect responses are never cached by a CDN', async ({ request }) => {
  const res = await request.get('/', {
    headers: { 'User-Agent': CHROME_UA, 'Accept-Language': 'de' },
    maxRedirects: 0,
  });
  expect(res.status()).toBe(307);
  expect(res.headers()['location']).toBe('/de#lang-auto');
  expect(res.headers()['vary']).toContain('Accept-Language');
  expect(res.headers()['cache-control']).toBe('private, no-store');
});

test('the language button keeps the same page and saves the choice', async ({ page, context }) => {
  await page.goto('/privacy');
  const header = page.getByRole('banner');
  await header.getByLabel(/Language: English/).click();
  await header.getByRole('link', { name: 'Deutsch' }).click();
  await expect(page).toHaveURL(/\/de\/privacy$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Datenschutzerklärung');
  expect(await localeCookie(context)).toBe('de');
  await page.goto('/');
  await expect(page).toHaveURL(/\/de$/);
});

test('Arabic is right-to-left without horizontal overflow', async ({ page }) => {
  for (const path of ['/ar', '/ar/privacy']) {
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

for (const { code, dir } of LOCALES) {
  test(`home page renders in ${code}`, async ({ page }) => {
    await page.goto(code === 'en' ? '/' : `/${code}`);
    await expect(page.locator('html')).toHaveAttribute('lang', code);
    await expect(page.locator('html')).toHaveAttribute('dir', dir);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    // Language links are plain links in the HTML (crawlable, work without JavaScript).
    await expect(page.locator('header a[hreflang]')).toHaveCount(LOCALES.length);
  });
}
