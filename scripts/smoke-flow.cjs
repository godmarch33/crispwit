/* eslint-disable @typescript-eslint/no-require-imports -- plain Node script */
const { chromium, devices } = require('playwright');
// Smoke test of the core loop on an iPhone viewport, light and dark.
// Usage: npm run build && PORT=3124 npm start, then npm run smoke (BASE_URL overrides the address)
// Screenshots go to SHOTS_DIR (default .smoke/); fails on console errors.
const path = require('node:path');
const fs = require('node:fs');
const BASE = process.env.BASE_URL || 'http://localhost:3124';
const OUT = (process.env.SHOTS_DIR || path.join(__dirname, '..', '.smoke')) + '/';
fs.mkdirSync(OUT, { recursive: true });
const ANSWER = { // prompt fragment -> correct text
  'coin lands heads': 'Exactly 50%', '$1,000 in an account': '$1,210', 'Headline': '3', '10,000 people take it': '100',
  'rule of 72': '12', '$100 stock': '75', 'You test positive': 'About 9%', '$200 a month': '$244,000', 'meditate report': 'Meditators and happiness',
};
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const scheme of ['light', 'dark']) {
    const ctx = await b.newContext({ ...devices['iPhone 13'], colorScheme: scheme });
    const p = await ctx.newPage(); let n = 0;
    p.on('pageerror', e => errs.push(scheme + ': ' + e.message));
    p.on('console', m => m.type() === 'error' && errs.push(scheme + ': ' + m.text()));
    const shot = async name => { await p.waitForTimeout(450); await p.screenshot({ path: `${OUT}${scheme}-${String(++n).padStart(2, '0')}-${name}.png`, fullPage: false }); };
    await p.goto(`${BASE}/today`);
    await p.evaluate(() => {
      const k = d => { const x = new Date(); x.setDate(x.getDate() - d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
      const days = {};
      days[k(3)] = { dayId: 'base-rates', outcomes: { 'coin-streak': 'solved', 'false-positives': 'solved', 'positive-result': 'solved', 'ai-confuses-conditional': 'solved' }, step: 6, doneAt: 'x' };
      days[k(2)] = { dayId: 'compounding', outcomes: { 'two-years': 'solved', 'rule-of-72': 'hinted', 'monthly-saving': 'solved' }, step: 6, doneAt: 'x' };
      localStorage.setItem('crispwit:progress:v1', JSON.stringify({ v: 1, start: k(3), days }));
    });
    await p.reload(); await shot('today');
    await p.click('a:text-is("Start")'); await shot('idea');
    await p.click('text=Start challenge 1');
    async function solve(mode) {
      const h1 = await p.textContent('h1');
      const frag = Object.keys(ANSWER).find(f => h1.includes(f));
      if (!frag) throw new Error('no answer for: ' + h1);
      const isNum = await p.$('input[inputmode=decimal]');
      if (mode === 'hint') await p.click('text=Get a hint');
      if (mode === 'miss') {
        if (isNum) { for (let i = 0; i < 3; i++) { await p.fill('input', '1'); await p.click('button:has-text("Check")'); if (i === 0) await shot('wrong-once'); } }
        else {
          const wrong = (await p.$$('[role=radio]')).filter(async () => true);
          const texts = await Promise.all(wrong.map(r => r.textContent()));
          const bad = texts.map((t, i) => [t, i]).filter(([t]) => !t.includes(ANSWER[frag])).map(([, i]) => i);
          await wrong[bad[0]].click(); await p.click('button:has-text("Check")'); await shot('wrong-once');
          await (await p.$$('[role=radio]'))[bad[1]].click(); await p.click('button:has-text("Check")');
        }
      } else if (isNum) { await p.fill('input', ANSWER[frag]); await p.click('button:has-text("Check")'); }
      else { await p.click(`[role=radio]:has-text("${ANSWER[frag]}")`); await p.click('button:has-text("Check")'); }
    }
    await shot('task1'); await solve('clean'); await shot('task1-solved'); await p.click('text=Continue');
    await solve('hint'); await shot('task2-hinted'); await p.click('text=Continue');
    await solve('miss'); await shot('task3-missed'); await p.click('text=Continue');
    await shot('bonus-offer'); await p.click('text=Find the mistake'); await shot('bonus');
    const main = await p.textContent('main'); const idx = main.includes('72°F') ? 1 : 2;
    await (await p.$$('[role=radio]'))[idx].click(); await p.click('button:has-text("Check")'); await shot('bonus-solved');
    await p.click('text=Continue'); await p.waitForTimeout(1200); await shot('result');
    await p.click('text=Back to today'); await shot('today-done');
    await ctx.close();
  }
  await b.close();
  if (errs.length) { console.error('Console errors:', errs); process.exit(1); }
  console.log('Smoke flow passed. Screenshots in', OUT);
})();
