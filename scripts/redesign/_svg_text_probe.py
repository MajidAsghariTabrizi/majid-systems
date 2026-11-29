"""Check text contrast inside the hero SVGs by geometry (text vs the last rect painted beneath it)."""
import sys, json
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8')
JS = r"""
() => {
  const svg = document.documentElement;
  const parse = (c) => { const m = getComputedStyle(document.documentElement).getPropertyValue('--x'); const mm = (c || '').match(/[\d.]+/g); return mm ? mm.slice(0, 4).map(Number) : null; };
  const lum = (p) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(p[0]) + 0.7152 * f(p[1]) + 0.0722 * f(p[2]); };
  const col = (el, name) => { let e = el; while (e && e !== svg) { const v = e.getAttribute(name); if (v && v !== 'none' && !/url\(/.test(v)) { const m = v.match(/#[0-9a-fA-F]{6}/); if (m) return m[0]; } e = e.parentElement; } return null; };
  const opOf = (el) => { let o = 1; let e = el; while (e && e !== svg) { const a = parseFloat(e.getAttribute('opacity')); const f = parseFloat(e.getAttribute('fill-opacity')); if (!isNaN(a)) o *= a; if (e === el && !isNaN(f)) o *= f; e = e.parentElement; } return o; };
  const shapes = [...svg.querySelectorAll('rect,circle,ellipse,polygon,path')].map((s) => { const r = s.getBoundingClientRect(); return { el: s, x: r.left, y: r.top, w: r.width, h: r.height, fill: col(s, 'fill'), op: opOf(s), order: 0 }; }).filter((s) => s.fill && s.w > 0 && s.h > 0);
    shapes.forEach((s, i) => { s.order = i; });
  const out = [];
  for (const t of svg.querySelectorAll('text')) {
    const txt = (t.textContent || '').trim(); if (!txt) continue;
    const r = t.getBoundingClientRect(); if (r.width === 0) continue;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const under = shapes.filter((s) => cx >= s.x && cx <= s.x + s.w && cy >= s.y && cy <= s.y + s.h && s.order < shapes.length && [...svg.querySelectorAll('rect,circle,ellipse,polygon,path')].indexOf(s.el) < [...svg.querySelectorAll('rect,circle,ellipse,polygon,path,text')].indexOf(t)).sort((p, q) => p.order - q.order);
    const fg = col(t, 'fill'); if (!fg) continue;
    let eff = [12, 11, 13];
    for (const s of under) { const c = [parseInt(s.fill.slice(1,3),16), parseInt(s.fill.slice(3,5),16), parseInt(s.fill.slice(5,7),16)]; eff = eff.map((v, i) => c[i] * s.op + v * (1 - s.op)); }
    const bg = '#' + eff.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
    const a = lum([parseInt(fg.slice(1,3),16), parseInt(fg.slice(3,5),16), parseInt(fg.slice(5,7),16)]);
    const b = lum(eff);
    const ratio = (Math.max(a,b)+0.05)/(Math.min(a,b)+0.05);
    const size = parseFloat(t.getAttribute('font-size') || getComputedStyle(t).fontSize);
    out.push({ txt: txt.slice(0, 30), fg, bg, ratio: Math.round(ratio*100)/100, size });
  }
  return out;
}
"""
base = sys.argv[1]
bad = 0; total = 0
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1600, "height": 900})
    for n in range(1, 41):
        url = base + '/insights/heroes/%d.svg' % n if n <= 20 else base + '/insights/heroes/fa/%d.svg' % (n - 20)
        pg.goto(url); res = pg.evaluate(JS)
        for r in res:
            total += 1
            if r['ratio'] < 4.5:
                bad += 1
                if bad <= 30: print(url.split('/heroes/')[1], r)
    b.close()
print('svg text nodes', total, '| below 4.5:', bad)
