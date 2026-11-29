#!/usr/bin/env python3
"""Collect every text-contrast failure with a selector signature, grouped across routes.
Usage: contrast_probe.py --base URL --routes file.json [--out report.json] [--width 1440]"""
import argparse
import collections
import json
import sys

from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding="utf-8")

JS = r"""
() => {
  const cs = (el) => getComputedStyle(el);
  const vis = (el) => { const r = el.getBoundingClientRect(); const s = cs(el); return r.width > 1 && r.height > 1 && s.display !== 'none' && s.visibility !== 'hidden' && parseFloat(s.opacity) > 0.05; };
  const parse = (c) => { const m = (c || '').match(/[\d.]+/g); return m ? m.slice(0, 4).map(Number) : null; };
  const lum = (p) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(p[0]) + 0.7152 * f(p[1]) + 0.0722 * f(p[2]); };
  const over = (top, under) => { const a = top[3] === undefined ? 1 : top[3]; return [0, 1, 2].map((i) => top[i] * a + under[i] * (1 - a)).concat([1]); };
  const bgOf = (el) => {
    const stack = []; let e = el; let image = false;
    while (e) { const s = cs(e); if (s.backgroundImage && s.backgroundImage !== 'none') image = true; const p = parse(s.backgroundColor); if (p && (p[3] === undefined || p[3] > 0)) { stack.push(p); if (p[3] === undefined || p[3] >= 0.999) break; } e = e.parentElement; }
    let base = [12, 11, 13, 1];
    const root = parse(cs(document.documentElement).backgroundColor); if (root && root[3] > 0) base = root;
    let acc = base; for (const p of stack.reverse()) acc = over(p, acc);
    return { c: acc, image, owner: stack.length ? true : false };
  };
  const sig = (el) => {
    const parts = []; let e = el; let n = 0;
    while (e && e !== document.body && n < 4) { const c = e.classList && e.classList.length ? '.' + [...e.classList].slice(0, 2).join('.') : ''; parts.unshift(e.tagName.toLowerCase() + c); e = e.parentElement; n += 1; }
    return parts.join(' > ');
  };
  const fails = []; let checked = 0; let onLight = 0;
  const seen = new Set();
  for (const el of document.querySelectorAll('body *')) {
    if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(el.tagName)) continue;
    const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ').replace(/\s+/g, ' ').trim();
    if (!own || !vis(el)) continue;
    let p = el.parentElement; let skip = false; while (p) { if (seen.has(p)) { skip = true; break; } p = p.parentElement; }
    if (skip) continue;
    seen.add(el);
    const s = cs(el); const fg = parse(s.color); const bg = bgOf(el);
    checked += 1; if (lum(bg.c.slice(0, 3)) > 0.5) onLight += 1;
    if (bg.image) continue;
    const a = fg[3] === undefined ? 1 : fg[3];
    const top = [fg[0] * a + bg.c[0] * (1 - a), fg[1] * a + bg.c[1] * (1 - a), fg[2] * a + bg.c[2] * (1 - a)];
    const l1 = lum(top); const l2 = lum(bg.c.slice(0, 3));
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const size = parseFloat(s.fontSize); const weight = parseInt(s.fontWeight, 10) || 400;
    const need = (size >= 24 || (size >= 18.66 && weight >= 700)) ? 3 : 4.5;
    if (ratio < need) fails.push({ sig: sig(el), color: s.color, bg: 'rgb(' + bg.c.slice(0, 3).map(Math.round).join(',') + ')', ratio: Math.round(ratio * 100) / 100, size: s.fontSize, text: own.slice(0, 40) });
  }
  return { fails, checked, onLight };
}
"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", required=True)
    ap.add_argument("--routes", required=True)
    ap.add_argument("--out", default="")
    ap.add_argument("--width", type=int, default=1440)
    ap.add_argument("--height", type=int, default=900)
    a = ap.parse_args()
    routes = json.load(open(a.routes, encoding="utf-8"))
    groups = collections.OrderedDict()
    total = light = 0
    per_route = {}
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for route in routes:
            ctx = browser.new_context(viewport={"width": a.width, "height": a.height}, device_scale_factor=1)
            page = ctx.new_page()
            page.goto(a.base.rstrip("/") + route, wait_until="load", timeout=60000)
            try:
                page.wait_for_load_state("networkidle", timeout=8000)
            except Exception:
                pass
            page.wait_for_timeout(700)
            res = page.evaluate(JS)
            ctx.close()
            total += res["checked"]
            light += res["onLight"]
            per_route[route] = len(res["fails"])
            for f in res["fails"]:
                key = (f["sig"], f["color"], f["bg"])
                g = groups.setdefault(key, {"n": 0, "routes": set(), "ratio": f["ratio"], "size": f["size"], "text": f["text"]})
                g["n"] += 1
                g["routes"].add(route)
        browser.close()
    rows = sorted(groups.items(), key=lambda kv: -kv[1]["n"])
    print("text nodes checked %d | on light %d (%.1f%%) | failures %d in %d signatures | routes with failures %d/%d" % (total, light, 100 * light / max(1, total), sum(g["n"] for _, g in rows), len(rows), sum(1 for v in per_route.values() if v), len(per_route)))
    for (sig, color, bg), g in rows[:70]:
        print("%4d  %5.2f  %-22s on %-20s %-9s %3d routes  %s" % (g["n"], g["ratio"], color, bg, g["size"], len(g["routes"]), sig[:110]))
    if a.out:
        json.dump({"total": total, "onLight": light, "perRoute": per_route, "signatures": [{"sig": k[0], "color": k[1], "bg": k[2], **{kk: (sorted(vv) if isinstance(vv, set) else vv) for kk, vv in g.items()}} for k, g in rows]}, open(a.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
