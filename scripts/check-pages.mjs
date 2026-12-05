// Visits every built page in headless Chrome and reports:
//   - uncaught page errors and console errors
//   - Mermaid diagrams that failed to render
//   - KaTeX math that failed to parse
//   - internal links pointing at pages that don't exist
// Usage: npm run build && npm run preview  (in another terminal)  then  npm run check:pages
// Uses your installed Google Chrome via playwright-core (no browser download).
import { chromium } from 'playwright-core';
import { readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const BASE = process.env.CHECK_URL || 'http://localhost:4321';
// Set BASE to the same base path used for the build (e.g. /cse-recall) when checking a subpath build.
const BASE_PATH = (process.env.BASE || '').replace(/\/$/, '');
const dist = new URL('../dist/', import.meta.url).pathname;

const pages = [];
const walk = (d) => readdirSync(d).forEach((f) => {
  const p = join(d, f);
  if (statSync(p).isDirectory()) { if (f !== 'pagefind' && f !== '_astro') walk(p); }
  else if (f === 'index.html') pages.push('/' + relative(dist, d).replace(/\\/g, '/'));
});
walk(dist);

const exists = (path) => {
  if (BASE_PATH && !path.startsWith(BASE_PATH + '/') && path !== BASE_PATH) return false;
  const clean = decodeURI(path.slice(BASE_PATH.length).split('#')[0].split('?')[0]).replace(/\/$/, '');
  return existsSync(join(dist, clean, 'index.html')) || existsSync(join(dist, clean)) || clean === '';
};

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();
let current = '';
const problems = [];
page.on('pageerror', (e) => problems.push(`${current}  page error: ${e.message}`));
page.on('console', (m) => m.type() === 'error' && problems.push(`${current}  console: ${m.text().slice(0, 200)}`));

for (const p of pages.sort()) {
  current = p.replace(/\/$/, '') || '/';
  await page.goto(BASE + BASE_PATH + current, { waitUntil: 'networkidle' });
  const hasMermaid = await page.locator('pre.mermaid').count();
  if (hasMermaid) await page.waitForTimeout(1500);
  const r = await page.evaluate(() => ({
    mermaid: [...document.querySelectorAll('pre.mermaid[data-error]')].map((n) => n.dataset.error.split('\n')[0]),
    katex: [...document.querySelectorAll('.katex-error')].map((n) => n.textContent),
    links: [...document.querySelectorAll('a[href^="/"]')].map((a) => a.getAttribute('href')),
  }));
  r.mermaid.forEach((m) => problems.push(`${current}  mermaid: ${m}`));
  r.katex.forEach((k) => problems.push(`${current}  katex: ${k}`));
  [...new Set(r.links)].filter((h) => !exists(h)).forEach((h) => problems.push(`${current}  broken link: ${h}`));
}
await browser.close();

console.log(`Checked ${pages.length} pages.`);
if (problems.length) {
  console.log(problems.join('\n'));
  process.exit(1);
}
console.log('No problems found.');
