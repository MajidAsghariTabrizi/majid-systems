#!/usr/bin/env python3
"""Find what still looks light on a dark page: large elements with light backgrounds,
images whose pixels are mostly light, and inline SVGs painted with light fills.
Usage: surface_probe.py --base URL --routes a,b,c [--out file.json] [--width 1440]"""
import argparse
import io
import json
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding="utf-8")

JS = r"""
(minArea) => {
  const out = { light: [], imgs: [], svgLight: 0, svgTotal: 0, textLight: 0, textTotal: 0 };
  const cs = (el) => getComputedStyle(el);
  const parse = (c) => { const m = (c || '').match(/[\d.]+/g); return m ? m.slice(0, 4).map(Number) : null; };
  const lum = (p) => (0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]) / 255;
  const label = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.classList && el.classList.length ? '.' + [...el.classList].slice(0, 3).join('.') : '');
  for (const el of document.querySelectorAll('body *')) {
    if (/^(SCRIPT|STYLE|META|LINK|NOSCRIPT|TEMPLATE)$/.test(el.tagName)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 8 || r.height < 8) continue;
    const s = cs(el);
    if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) === 0) continue;
    const area = r.width * r.height;
    const p = parse(s.backgroundColor);
    if (p && area >= minArea && (p[3] === undefined || p[3] > 0.5) && lum(p) > 0.35) {
      const cr = Math.round(r.left) + ',' + Math.round(r.top + scrollY);
      out.light.push([label(el), Math.round(area), 'rgb(' + p.slice(0, 3).map(Math.round).join(',') + ')', cr, Math.round(r.width) + 'x' + Math.round(r.height), s.backgroundImage !== 'none']);
    }
    if (el.tagName === 'IMG' && area >= minArea) {
      out.imgs.push([label(el), Math.round(area), el.currentSrc || el.src, Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), el.naturalWidth + 'x' + el.naturalHeight]);
    }
    if (el.tagName === 'SVG' && area >= minArea) {
      for (const n of el.querySelectorAll('*')) {
        const f = n.getAttribute('fill') || cs(n).fill; const st = n.getAttribute('stroke') || cs(n).stroke;
        for (const c of [f, st]) { const q = parse(c); if (q && (q[3] === undefined || q[3] > 0.5) && lum(q) > 0.5) { out.svgLight += 1; break; } }
      }
      out.svgTotal += 1;
    }
    const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join('');
    if (own) {
      out.textTotal += 1;
      const fg = parse(s.color); if (fg && lum(fg) > 0.45) out.textLight += 1;
    }
  }
  out.light.sort((a, b) => b[1] - a[1]);
  return out;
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
    report = {}
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for route in a.routes.split(","):
            ctx = browser.new_context(viewport={"width": a.width, "height": a.height}, device_scale_factor=1)
            page = ctx.new_page()
            page.goto(a.base.rstrip("/") + route, wait_until="load", timeout=60000)
            try:
                page.wait_for_load_state("networkidle", timeout=8000)
            except Exception:
                pass
            page.wait_for_timeout(900)
            res = page.evaluate(JS, 2500)
            imgs = []
            for item in res["imgs"]:
                label, area, src, x, y, w, h, nat = item
                try:
                    y0 = max(0, y); h0 = min(h, a.height - y0)
                    if h0 < 8:
                        imgs.append([label, src.split("/")[-1][:40], nat, "below-fold"])
                        continue
                    buf = page.screenshot(clip={"x": x, "y": y0, "width": min(w, a.width - x), "height": h0}, type="jpeg", quality=50)
                    im = Image.open(io.BytesIO(buf)).convert("L")
                    px = list(im.getdata())
                    mean = sum(px) / len(px) / 255
                    imgs.append([label, src.split("/")[-1][:40], nat, round(mean, 2)])
                except Exception as exc:
                    imgs.append([label, src.split("/")[-1][:40], nat, "err " + str(exc)[:40]])
            report[route] = {"light": res["light"][:40], "lightCount": len(res["light"]), "imgs": imgs, "svgLight": res["svgLight"], "svgTotal": res["svgTotal"], "textLight": res["textLight"], "textTotal": res["textTotal"]}
            print("== %s | light surfaces: %d | imgs: %d | svg with light paint: %d/%d | light-coloured text nodes: %d/%d" % (route, len(res["light"]), len(imgs), res["svgLight"], res["svgTotal"], res["textLight"], res["textTotal"]))
            for row in res["light"][:14]:
                print("   ", row)
            for row in imgs[:14]:
                if row[3] == "below-fold" or isinstance(row[3], (int, float)) and row[3] > 0.5:
                    print("    img", row)
            ctx.close()
        browser.close()
    if a.out:
        json.dump(report, open(a.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
