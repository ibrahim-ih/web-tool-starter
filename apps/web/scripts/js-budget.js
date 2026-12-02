#!/usr/bin/env node
// Checks the initial JavaScript of the landing pages against the budget: sums the gzipped size
// of every script a prerendered page loads. Run after `next build`. Code loaded on demand
// (dynamic import(), workers) is not part of this budget.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const BUDGET_KB = 220;
// Landing pages: the home page (the tool) in 3 languages, and a content page. Add your own.
const PAGES = ['en.html', 'fr.html', 'ar.html', 'en/privacy.html'];

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appDir = path.join(root, '.next/server/app');

let worst = 0;
for (const page of PAGES) {
  const html = await readFile(path.join(appDir, page), 'utf8').catch(() => {
    console.error(`js-budget: ${page} not found. Run \`pnpm build\` first.`);
    process.exit(1);
  });
  const scripts = [
    ...new Set([...html.matchAll(/\/_next\/(static\/[^"'\s]+?\.js)/g)].map((m) => m[1])),
  ];
  let total = 0;
  for (const src of scripts) {
    const file = await readFile(path.join(root, '.next', src));
    total += gzipSync(file, { level: 9 }).length;
  }
  const kb = total / 1024;
  worst = Math.max(worst, kb);
  console.warn(`${page.padEnd(22)} ${scripts.length} scripts, ${kb.toFixed(1)} KB gzipped`);
}

if (worst > BUDGET_KB) {
  console.error(`js-budget: ${worst.toFixed(1)} KB is over the ${BUDGET_KB} KB budget.`);
  process.exit(1);
}
console.warn(`js-budget OK: ${worst.toFixed(1)} / ${BUDGET_KB} KB`);
