import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://127.0.0.1:4400';
const ROUTES = (process.env.ROUTES || '').split(',').filter(Boolean);
const browser = await chromium.launch({ channel: 'msedge', headless: true });
let totalCs = 0, pages = 0; const rows = [];
for (const route of ROUTES) {
  for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    try {
      const ctx = await browser.newContext({ viewport: vp });
      const pg = await ctx.newPage();
      await pg.goto(BASE + route, { waitUntil: 'networkidle', timeout: 45000 });
      await pg.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
      const res = await pg.evaluate(async () => {
        const r = await window.axe.run(document, { resultTypes: ['violations'], runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
        return r.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, targets: v.nodes.slice(0, 3).map((n) => n.target.join(' ')) }));
      });
      pages++;
      const cs = res.filter((v) => v.impact === 'critical' || v.impact === 'serious');
      const n = cs.reduce((a, v) => a + v.n, 0); totalCs += n;
      rows.push({ route, vp: vp.width, violations: res, seriousOrCritical: n });
      console.log((cs.length ? 'VIOL ' : 'OK   ') + vp.width + ' ' + route + ' ' + (cs.length ? JSON.stringify(cs.map((v) => [v.id, v.n, v.targets])) : ''));
      await ctx.close();
    } catch (e) { console.log('ERR  ' + vp.width + ' ' + route + ' ' + String(e).slice(0, 80)); pages++; rows.push({ route, vp: vp.width, error: String(e).slice(0, 180) }); }
  }
}
await browser.close();
console.log('PAGES ' + pages + ' critical+serious nodes: ' + totalCs);
const fs = await import('node:fs');
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify({ base: BASE, pages, totalCriticalSerious: totalCs, rows }, null, 1));
