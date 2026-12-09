// GEARWORKS shots: take the four staged screenshots for the dossier, and
// report any page error or failed request. Uses the shared playwright-core
// install and the ms-playwright chromium on this VM.
import { chromium } from '/home/hatch/workspace/pinball-entry-v16/dev/node_modules/playwright-core/index.mjs';
import { writeFileSync } from 'node:fs';

const BASE = process.env.GEARWORKS_URL || 'http://localhost:8080/game/index.html';
const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium-1148/chrome-linux/chrome`;
const SHOTS = [
  { name: '1-cover.jpg', query: '?shot=cover&seed=7' },
  { name: '2-play.jpg', query: '?shot=play&seed=7' },
  { name: '3-burst.jpg', query: '?shot=burst&seed=7' },
  { name: '4-proof.jpg', query: '?shot=proof&seed=7' },
];

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 900, height: 1400 } });
const errors = [];
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(`console: ${m.text()}`);
});
page.on('requestfailed', (r) => errors.push(`requestfailed: ${r.url()}`));
for (const s of SHOTS) {
  await page.goto(BASE + s.query, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 10000 }).catch(() => errors.push(`shot not ready: ${s.name}`));
  const buf = await page.screenshot({ type: 'jpeg', quality: 82 });
  writeFileSync(`screenshots/${s.name}`, buf);
  console.log(s.name, buf.length, 'bytes');
}
console.log('errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
