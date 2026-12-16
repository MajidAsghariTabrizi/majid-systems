"""Text/background contrast sample on key pages (WCAG 2.x ratio; AA thresholds 4.5 normal / 3.0 large)."""
import sys, json
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
JS = r"""() => {
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(',').map((x) => parseFloat(x)); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const bgOf = (el) => { let e = el; while (e) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0.85) return c; e = e.parentElement; } return { r: 255, g: 255, b: 255, a: 1 }; };
  const out = []; let total = 0, fail = 0;
  for (const el of document.querySelectorAll('main, header, footer')) {}
  const seen = new Set();
  for (const el of document.querySelectorAll('h1,h2,h3,h4,p,a,li,span,button,label,small,strong,em,td,th,div,input,summary')) {
    const own = Array.from(el.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim();
    if (!own) continue;
    const r = el.getBoundingClientRect(); if (r.width === 0 || r.height === 0) continue;
    const s = getComputedStyle(el); if (s.visibility === 'hidden' || s.display === 'none' || parseFloat(s.opacity) < 0.1) continue;
    const fg = parse(s.color); if (!fg || fg.a < 0.1) continue; const bg = bgOf(el);
    const fgc = fg.a < 1 ? { r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a) } : fg;
    const cr = ratio(fgc, bg); const fs = parseFloat(s.fontSize); const fw = parseInt(s.fontWeight) || 400;
    const large = fs >= 24 || (fs >= 18.66 && fw >= 700); const need = large ? 3 : 4.5; total++;
    const key = s.color + '|' + JSON.stringify(bg) + '|' + fs.toFixed(0);
    if (cr < need) { fail++; if (!seen.has(key) && out.length < 10) { seen.add(key); out.push({ t: own.slice(0, 34), ratio: +cr.toFixed(2), need, fs: Math.round(fs), fg: s.color, bg: 'rgb(' + [bg.r, bg.g, bg.b].map(Math.round).join(',') + ')' }); } }
  }
  return { total, fail, samples: out };
}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    ctx = b.new_context(viewport={"width": 1366, "height": 900})
    ctx.route("**/_q/**", lambda route: route.abort())
    pg = ctx.new_page()
    res = {}
    for k in ["/en", "/fa", "/en/solutions/quote-desk", "/en/insights/from-org-charts-to-orchestration-charts", "/en/contact", "/en/about"]:
        pg.goto("https://quantiviq.xyz" + k, wait_until="load", timeout=45000); pg.wait_for_timeout(400)
        for sel in ["[id*='cookie'], [class*='consent'], [class*='toast']"]: pass
        r = pg.evaluate(JS); res[k] = r
        print(k, "| text nodes", r["total"], "| below AA", r["fail"], "(%.1f%%)" % (100.0 * r["fail"] / max(1, r["total"])))
        for s in r["samples"]: print("    ", s["ratio"], "need", s["need"], "|", str(s["fs"]) + "px", "|", s["fg"], "on", s["bg"], "|", s["t"])
    b.close()
json.dump(res, open("docs/website-audit/raw/contrast.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
