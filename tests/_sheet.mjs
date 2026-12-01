import { chromium } from 'playwright';
const ids = process.argv.slice(2);
const br = await chromium.launch(); const pg = await (await br.newContext({ viewport: { width: 1400, height: 900 } })).newPage();
const errs = []; pg.on('pageerror', e => errs.push(e.message));
for (const id of ids) {
  await pg.goto('http://localhost:8770/index.html#m-' + id); await pg.waitForTimeout(700);
  await pg.click('#v-profile .seg [data-mode="2d"]');
  const phs = await pg.evaluate(() => [...document.querySelectorAll('#pPh [data-k]')].map(b => b.dataset.k).filter(k => !['sheet','real'].includes(k)));
  for (const ph of phs) {
    await pg.click(`#pPh [data-k=${ph}]`); await pg.waitForTimeout(150);
    const n = await pg.evaluate(() => { document.getElementById('pPlay').click(); return 0; });
    await pg.evaluate(() => { const b = document.getElementById('pPlay'); if (b.textContent === 'Pause') b.click(); });
    let i = 0;
    while (true) {
      await pg.waitForTimeout(1900);
      await pg.locator('#stP .screen').screenshot({ path: `/tmp/sh/${id}_${ph}_${i}.png` });
      const done = await pg.evaluate(() => { const b = document.getElementById('pNext'); if (b.disabled) return true; b.click(); return false; });
      if (done) break; i++;
    }
  }
}
console.log('errors', errs);
await br.close();
