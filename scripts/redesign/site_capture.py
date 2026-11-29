#!/usr/bin/env python3
"""Route-by-route capture, content extraction and automated page checks.

Works against any base URL (isolated baseline or redesign preview). Per route
and viewport it records: console/page errors, failed requests, overflow,
document height, lab perf metrics, a text-contrast scan, small-target counts,
and screenshots (first viewport, full page). At the primary viewport it also
extracts the page's text, links, images, controls and structured data so the
content of two builds can be diffed.

Usage:
  site_capture.py --base http://127.0.0.1:4301 --phase before --routes docs/redesign/routes.json \
                  --out captures-redesign/before [--viewports 1440x900,390x844] [--only-viewport ...] \
                  [--workers 5] [--limit N] [--filter text]
"""
import argparse
import hashlib
import json
import os
import sys
import time
from concurrent.futures import ProcessPoolExecutor, as_completed

OUT_ROOT = None
BASE = None
QUALITY = 70

INIT = r"""
(() => {
  window.__cap = { lcp: [], cls: 0, bad: [] };
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__cap.lcp.push({ t: Math.round(e.startTime), size: e.size, tag: e.element ? e.element.tagName : null }); }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch (e) {}
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cap.cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); } catch (e) {}
})();
"""

EXTRACT = r"""
() => {
  const norm = (s) => (s || '').replace(/[\u200b\u200e\u200f\u202a-\u202e\u2060\ufeff]/g, '').replace(/[\s\u00a0]+/g, ' ').trim();
  const main = document.querySelector('main') || document.body;
  const header = document.querySelector('header');
  const footer = document.querySelector('footer');
  const clone = main.cloneNode(true);
  clone.querySelectorAll('script,style,noscript,template').forEach((n) => n.remove());
  const metas = [...document.querySelectorAll('meta')].map((m) => ({ k: m.getAttribute('name') || m.getAttribute('property') || m.getAttribute('http-equiv'), c: m.getAttribute('content') || '' })).filter((m) => m.k);
  const attr = (sel, a) => [...document.querySelectorAll(sel)].map((e) => e.getAttribute(a));
  return {
    title: document.title,
    lang: document.documentElement.getAttribute('lang'),
    dir: document.documentElement.getAttribute('dir'),
    description: (document.querySelector('meta[name="description"]') || {}).content || null,
    canonical: attr('link[rel="canonical"]', 'href'),
    hreflang: [...document.querySelectorAll('link[hreflang]')].map((l) => (l.getAttribute('hreflang') || '') + ' ' + l.getAttribute('href')),
    robots: attr('meta[name="robots"]', 'content'),
    metas: metas.filter((m) => /^(og:|twitter:|article:)/.test(m.k)),
    h1: attr('h1', 'innerText').length,
    headings: [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => h.tagName + '|' + norm(h.innerText || h.textContent)),
    body: norm(document.body.innerText),
    header: norm(header ? header.innerText : ''),
    main: norm(main.innerText),
    mainAll: norm(clone.textContent || ''),
    footer: norm(footer ? footer.innerText : ''),
    svgText: [...document.querySelectorAll('svg text, svg title, svg desc')].map((e) => norm(e.textContent)).filter(Boolean),
    links: [...document.querySelectorAll('a[href]')].map((a) => [norm(a.innerText), a.getAttribute('href')]),
    anchors: [...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute('href')),
    imgAlt: [...document.querySelectorAll('img')].map((i) => i.getAttribute('alt') ?? null),
    controls: [...document.querySelectorAll('button,input,textarea,select,summary,[role="button"],[aria-label],[aria-labelledby]')].filter((e) => !/^(SCRIPT|STYLE)$/.test(e.tagName)).map((e) => [e.tagName, e.getAttribute('type') || '', norm(e.innerText), e.getAttribute('aria-label') || '', e.getAttribute('placeholder') || '', e.getAttribute('name') || '', e.id || '', e.getAttribute('aria-labelledby') || '', e.getAttribute('aria-expanded') || '', e.getAttribute('aria-pressed') || '']),
    jsonld: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => norm(s.textContent)),
    inputs: [...document.querySelectorAll('input,textarea,select')].map((e) => [e.tagName, e.getAttribute('type') || '', e.id || '', e.getAttribute('name') || '', e.getAttribute('placeholder') || '', e.getAttribute('required') !== null, e.getAttribute('autocomplete') || '']),
    labels: [...document.querySelectorAll('label')].map((l) => [norm(l.innerText), l.getAttribute('for') || '']),
    ids: [...document.querySelectorAll('[id]')].map((e) => e.id).sort(),
  };
}
"""

CHECKS = r"""
() => {
  const out = { overflowX: document.documentElement.scrollWidth - innerWidth, inner: [innerWidth, innerHeight], docH: document.documentElement.scrollHeight, docW: document.documentElement.scrollWidth };
  const cs = (el) => getComputedStyle(el);
  const vis = (el) => { const r = el.getBoundingClientRect(); const s = cs(el); return r.width > 1 && r.height > 1 && s.display !== 'none' && s.visibility !== 'hidden'; };
  const parse = (c) => { const m = (c || '').match(/[\d.]+/g); return m ? m.slice(0, 4).map(Number) : null; };
  const lum = (p) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(p[0]) + 0.7152 * f(p[1]) + 0.0722 * f(p[2]); };
  const over = (top, under) => { const a = top[3] === undefined ? 1 : top[3]; return [0, 1, 2].map((i) => top[i] * a + under[i] * (1 - a)).concat([1]); };
  const bgOf = (el) => {
    const stack = []; let e = el; let image = false;
    while (e) { const s = cs(e); if (s.backgroundImage && s.backgroundImage !== 'none') image = true; const p = parse(s.backgroundColor); if (p && (p[3] === undefined || p[3] > 0)) { stack.push(p); if (p[3] === undefined || p[3] >= 0.999) break; } e = e.parentElement; }
    let base = [255, 255, 255, 1];
    const root = parse(cs(document.documentElement).backgroundColor); if (root && root[3] > 0) base = root;
    let acc = base;
    for (const p of stack.reverse()) acc = over(p, acc);
    return { c: acc, image };
  };
  const fails = []; let checked = 0; let unknown = 0; let light = 0;
  const seen = new Set();
  for (const el of document.querySelectorAll('body *')) {
    if (seen.has(el) || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|SVG|PATH|DEFS|CLIPPATH|LINTEGRADIENT|RADIALGRADIENT|STOP|SYMBOL|USE)$/.test(el.tagName)) continue;
    const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ').replace(/\s+/g, ' ').trim();
    if (!own || !vis(el)) continue;
    let p = el.parentElement; let skip = false; while (p) { if (seen.has(p)) { skip = true; break; } p = p.parentElement; }
    if (skip) continue;
    seen.add(el);
    const s = cs(el); const fg = parse(s.color); const bg = bgOf(el);
    const size = parseFloat(s.fontSize); const weight = parseInt(s.fontWeight, 10) || 400;
    const large = size >= 24 || (size >= 18.66 && weight >= 700);
    const need = large ? 3 : 4.5;
    checked += 1;
    if (bg.image) { unknown += 1; continue; }
    const a = fg[3] === undefined ? 1 : fg[3];
    const fgc = fg.slice(0, 3).map((v) => v * a + bg.c[0] * 0);
    const top = [fg[0] * a + bg.c[0] * (1 - a), fg[1] * a + bg.c[1] * (1 - a), fg[2] * a + bg.c[2] * (1 - a)];
    const l1 = lum(top); const l2 = lum(bg.c.slice(0, 3));
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    if (l2 > 0.5) light += 1;
    if (ratio < need) fails.push({ tag: el.tagName, cls: String(el.className || '').slice(0, 50), text: own.slice(0, 50), ratio: Math.round(ratio * 100) / 100, need, color: s.color, bg: 'rgb(' + bg.c.slice(0, 3).map(Math.round).join(', ') + ')', size: s.fontSize });
  }
  out.contrast = { checked, fails: fails.length, unknownBg: unknown, onLight: light, samples: fails.slice(0, 12) };
  const small = []; let targets = 0;
  for (const el of document.querySelectorAll('a[href],button,input:not([type="hidden"]),select,textarea,summary,[role="button"]')) {
    if (!vis(el)) continue; targets += 1; const r = el.getBoundingClientRect();
    const inline = el.tagName === 'A' && (el.parentElement ? /^(P|LI|TD|DD|SMALL|SPAN)$/.test(el.parentElement.tagName) : false) && r.height < 24;
    if ((r.width < 24 || r.height < 24) && !inline) small.push(el.tagName + '.' + String(el.className || '').slice(0, 40) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
  }
  out.targets = { total: targets, small: small.length, samples: small.slice(0, 10) };
  out.imgNoAlt = [...document.querySelectorAll('img')].filter((i) => !vis(i) ? false : !i.hasAttribute('alt')).length;
  out.h1 = document.querySelectorAll('h1').length;
  const hs = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(vis).map((h) => +h.tagName[1]);
  out.headingJumps = hs.reduce((acc, h, i) => acc + (i > 0 && h - hs[i - 1] > 1 ? 1 : 0), 0);
  out.faded = [...document.querySelectorAll('main h1,main h2,main h3,main p,main li,main a,main img')].filter((el) => vis(el) && parseFloat(cs(el).opacity) < 0.9).length;
  out.offenders = [...document.querySelectorAll('body *')].filter((el) => { if (!vis(el)) return false; const r = el.getBoundingClientRect(); const s = cs(el); return (s.position !== 'fixed') && r.right > innerWidth + 2 && r.width < innerWidth * 0.98 && s.overflowX !== 'auto' && s.overflowX !== 'scroll'; }).slice(0, 6).map((el) => el.tagName + '.' + String(el.className || '').slice(0, 40) + ' right=' + Math.round(el.getBoundingClientRect().right));
  out.fixed = [...document.querySelectorAll('body *')].filter((el) => vis(el) && cs(el).position === 'fixed').slice(0, 8).map((el) => el.tagName + '.' + String(el.className || '').slice(0, 40) + ' ' + Math.round(el.getBoundingClientRect().height) + 'h');
  const nav = performance.getEntriesByType('navigation')[0] || {};
  const res = performance.getEntriesByType('resource');
  out.perf = { fcp: (() => { try { return Math.round(performance.getEntriesByName('first-contentful-paint')[0].startTime); } catch (e) { return null; } })(), dcl: Math.round(nav.domContentLoadedEventEnd || 0), load: Math.round(nav.loadEventEnd || 0), lcp: (window.__cap.lcp.slice(-1)[0] || null), cls: Math.round(window.__cap.cls * 10000) / 10000, requests: res.length, bytes: res.reduce((a, r) => a + (r.transferSize || r.encodedBodySize || 0), 0) };
  return out;
}
"""


def sha(s):
    return hashlib.sha256((s or "").encode("utf-8")).hexdigest()


def run_task(task):
    from playwright.sync_api import sync_playwright
    global OUT_ROOT, BASE
    OUT_ROOT, BASE = task["out"], task["base"]
    route, vw, phase, primary = task["route"], tuple(task["viewport"]), task["phase"], task["primary"]
    name = (route.strip("/").replace("/", "__") or "root") + "@" + ("%dx%d" % vw)
    rec = {"route": route, "viewport": list(vw)}
    shots = os.path.join(OUT_ROOT, "shots")
    os.makedirs(shots, exist_ok=True)
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            ctx = browser.new_context(viewport={"width": vw[0], "height": vw[1]}, device_scale_factor=1, reduced_motion="no-preference")
            ctx.add_init_script(INIT)
            page = ctx.new_page()
            errors, failed = [], []
            page.on("console", lambda m: errors.append(m.text[:200]) if m.type == "error" else None)
            page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)[:200]))
            page.on("response", lambda r: failed.append("%s %s" % (r.status, r.url[:120])) if r.status >= 400 else None)
            page.on("requestfailed", lambda r: failed.append("FAILED " + r.url[:120]))
            url = BASE + route
            resp = page.goto(url, wait_until="load", timeout=60000)
            rec["status"] = resp.status if resp else None
            rec["finalUrl"] = page.url.replace(BASE, "")
            try:
                page.wait_for_load_state("networkidle", timeout=9000)
            except Exception:
                pass
            page.evaluate("() => document.fonts ? document.fonts.ready.then(() => true) : true")
            page.wait_for_timeout(1300)
            if primary:
                try:
                    rec["content"] = page.evaluate(EXTRACT)
                except Exception as exc:
                    rec["contentError"] = str(exc)[:200]
            if task.get("content_only"):
                ctx.close()
                browser.close()
                path = os.path.join(OUT_ROOT, "parts", name + ".json")
                with open(path, "w", encoding="utf-8") as fh:
                    json.dump(rec, fh, ensure_ascii=False)
                return {"route": route, "viewport": list(vw), "status": rec.get("status"), "error": rec.get("error")}
            first = os.path.join(shots, name + "-first.jpg")
            page.screenshot(path=first, type="jpeg", quality=QUALITY)
            h = page.evaluate("() => document.documentElement.scrollHeight")
            y, steps = 0, 0
            while y < h and steps < 110:
                y += int(vw[1] * 0.8)
                page.evaluate("v => window.scrollTo(0, v)", y)
                page.wait_for_timeout(170)
                steps += 1
                h = page.evaluate("() => document.documentElement.scrollHeight")
            page.evaluate("() => window.scrollTo(0, 0)")
            page.wait_for_timeout(700)
            try:
                rec["checks"] = page.evaluate(CHECKS)
            except Exception as exc:
                rec["checksError"] = str(exc)[:200]
            full = None
            if h <= 30000:
                full = os.path.join(shots, name + "-full.jpg")
                page.screenshot(path=full, type="jpeg", quality=60, full_page=True)
            rec["shots"] = {"first": os.path.relpath(first, OUT_ROOT).replace("\\", "/"), "full": os.path.relpath(full, OUT_ROOT).replace("\\", "/") if full else None}
            rec["consoleErrors"] = errors[:12]
            rec["failedRequests"] = failed[:12]
            ctx.close()
            browser.close()
    except Exception as exc:
        rec["error"] = str(exc)[:300]
    path = os.path.join(OUT_ROOT, "parts", name + ".json")
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(rec, fh, ensure_ascii=False)
    return {"route": route, "viewport": list(vw), "status": rec.get("status"), "error": rec.get("error"), "overflowX": (rec.get("checks") or {}).get("overflowX"), "docH": (rec.get("checks") or {}).get("docH")}


def main():
    global OUT_ROOT, BASE
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", required=True)
    ap.add_argument("--phase", required=True)
    ap.add_argument("--routes")
    ap.add_argument("--viewports", default="1440x900,390x844")
    ap.add_argument("--primary", default="1440x900")
    ap.add_argument("--workers", type=int, default=5)
    ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--filter", default="")
    ap.add_argument("--out", default="")
    ap.add_argument("--content-only", action="store_true")
    a = ap.parse_args()
    BASE = a.base.rstrip("/")
    OUT_ROOT = a.out or os.path.join("captures-redesign", a.phase)
    os.makedirs(os.path.join(OUT_ROOT, "parts"), exist_ok=True)
    routes = json.load(open(a.routes, encoding="utf-8"))
    routes = [r for r in routes if not a.filter or a.filter in r]
    if a.limit:
        routes = routes[: a.limit]
    vps = [tuple(int(x) for x in v.split("x")) for v in (a.primary if a.content_only else a.viewports).split(",")]
    tasks = []
    for route in routes:
        for vp in vps:
            tasks.append({"route": route, "viewport": vp, "phase": a.phase, "primary": ("%dx%d" % vp) == a.primary, "out": OUT_ROOT, "base": BASE, "content_only": a.content_only})
    print("tasks:", len(tasks), "routes:", len(routes), "viewports:", vps, flush=True)
    t0 = time.time()
    done = 0
    summary = []
    with ProcessPoolExecutor(max_workers=a.workers) as ex:
        futs = [ex.submit(run_task, t) for t in tasks]
        for f in as_completed(futs):
            r = f.result()
            done += 1
            summary.append(r)
            if done % 20 == 0 or done == len(tasks):
                print("  %d/%d  %.0fs  last: %s" % (done, len(tasks), time.time() - t0, r["route"]), flush=True)
    results = []
    for t in tasks:
        name = (t["route"].strip("/").replace("/", "__") or "root") + "@" + ("%dx%d" % tuple(t["viewport"]))
        p = os.path.join(OUT_ROOT, "parts", name + ".json")
        if os.path.exists(p):
            results.append(json.load(open(p, encoding="utf-8")))
    results.sort(key=lambda r: (r["route"], r["viewport"]))
    with open(os.path.join(OUT_ROOT, "results.json"), "w", encoding="utf-8") as fh:
        json.dump(results, fh, ensure_ascii=False)
    bad = [r for r in summary if r.get("error") or (r.get("status") or 500) != 200]
    print("done in %.0fs; errors/non-200: %d" % (time.time() - t0, len(bad)), flush=True)
    for r in bad[:20]:
        print("  ", r, flush=True)


if __name__ == "__main__":
    main()
