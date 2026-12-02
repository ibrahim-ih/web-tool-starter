import { expect, test } from '@playwright/test';

import { CLOUD } from './flags.ts';

const LOCALES = ['', '/fr', '/es', '/de', '/pt', '/ar'];

test('the legal pages exist in every language', async ({ request }) => {
  for (const prefix of LOCALES) {
    for (const page of ['/privacy', '/terms', '/legal']) {
      expect((await request.get(`${prefix}${page}`)).status(), `${prefix}${page}`).toBe(200);
    }
  }
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('<loc>http://localhost:3000/privacy</loc>');
  expect(sitemap).toContain('<loc>http://localhost:3000/ar/terms</loc>');
});

test('the footer links to them, and the privacy policy says what happens to data', async ({
  page,
}) => {
  await page.goto('/fr');
  await page
    .getByRole('navigation', { name: 'Informations légales' })
    .getByRole('link', {
      name: 'Confidentialité',
    })
    .click();
  await expect(page).toHaveURL(/\/fr\/privacy$/);
  await expect(page).toHaveTitle('Politique de confidentialité | My Tool');
  await expect(page.getByText(/un seul cookie, NEXT_LOCALE/)).toBeVisible();
  await expect(page.getByRole('cell', { name: 'Cloudflare, Inc.' }).first()).toBeVisible();
  if (CLOUD) {
    await expect(page.getByText(/supprimé au bout de 60 minutes au plus/)).toBeVisible();
    await expect(page.getByText(/20 traitements serveur par jour/)).toBeVisible();
  } else {
    // Server features off: nothing is sent, and the policy says so.
    await expect(page.getByText(/ne nous est jamais envoyé/)).toBeVisible();
    await expect(page.getByText(/60 minutes/)).toHaveCount(0);
    await expect(page.getByRole('cell', { name: 'Hébergement du serveur applicatif' })).toHaveCount(
      0,
    );
  }
});

test('the legal notice is in French on every language version', async ({ page }) => {
  await page.goto('/de/legal');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Impressum');
  await expect(page.getByText(/französische Recht/)).toBeVisible();
  const notice = page.locator('[lang="fr"]');
  await expect(notice.getByRole('heading', { name: 'Éditeur du site' })).toBeVisible();
  // Non-professional publisher (LCEN art. 6-III-2), contact and host known: nothing left to fill.
  await expect(notice.getByText(/article 6, III, 2/)).toBeVisible();
  await expect(notice.getByRole('link', { name: 'contact@example.com' }).first()).toHaveAttribute(
    'href',
    'mailto:contact@example.com',
  );
  await expect(notice.getByText(/Cloudflare, Inc\., 101 Townsend St/)).toBeVisible();
  const placeholders = page.getByText(/à compléter/);
  if (CLOUD) {
    // Only the API host is still undecided (lib/legal.ts), and only its line says so.
    await expect(placeholders).toHaveCount(1);
    await expect(placeholders).toHaveText(/^Le serveur applicatif est hébergé par/);
  } else {
    await expect(placeholders).toHaveCount(0);
  }
  await expect(notice.getByRole('heading', { name: 'Hébergement' })).toBeVisible();
  await expect(notice.getByRole('link', { name: 'politique de confidentialité' })).toHaveAttribute(
    'href',
    '/fr/privacy',
  );
});
