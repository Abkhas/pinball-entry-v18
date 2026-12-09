// GEARWORKS probe: sample the live game state every 2 s for N seconds so a
// stuck ball, a dead flipper or a silent drain can be seen, not guessed.
import { chromium } from '/home/hatch/workspace/pinball-entry-v16/dev/node_modules/playwright-core/index.mjs';

const BASE = process.env.GEARWORKS_URL || 'http://localhost:8080/game/index.html';
const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium-1148/chrome-linux/chrome`;
const SECONDS = Number(process.argv[2] ?? 30);

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 900, height: 1400 } });
const errors = [];
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(`console: ${m.text()}`);
});
await page.goto(`${BASE}?bot=1&seed=7`, { waitUntil: 'networkidle' });
for (let t = 0; t < SECONDS; t += 2) {
  await page.waitForTimeout(2000);
  const s = await page.evaluate(() => {
    const st = window.__gearworks?.state;
    if (!st) return { noHandle: true };
    return {
      t: Math.round(st.time * 10) / 10,
      screen: st.screen,
      score: st.score,
      balls: st.balls.map((b) => ({ x: Math.round(b.x), y: Math.round(b.y), vx: Math.round(b.vx), vy: Math.round(b.vy), served: b.served, rail: !!b.rail })),
      plunger: { charge: Math.round(st.plunger.charge * 100) / 100, charging: st.plunger.charging },
      flipL: Math.round(st.flippers.left.angle * 100) / 100,
      flipR: Math.round(st.flippers.right.angle * 100) / 100,
    };
  });
  console.log(JSON.stringify(s));
}
console.log('errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
