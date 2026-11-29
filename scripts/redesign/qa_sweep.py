#!/usr/bin/env python3
"""Functional/visual-regression sweep: overflow, console errors, failed requests, CLS/LCP (indicative in dev)."""
import argparse, json, sys, time
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("--base", required=True)
ap.add_argument("--routes", required=True)
ap.add_argument("--out", default="")
ap.add_argument("--viewports", default="1920x1080,1440x900,1280x800,768x1024,390x844,360x800")
ap.add_argument("--reduced", action="store_true", help="emulate prefers-reduced-motion")
a = ap.parse_args()
routes = json.load(open(a.routes, encoding="utf-8"))
vps = [tuple(int(v) for v in s.split("x")) for s in a.viewports.split(",")]

VITALS = """
() => new Promise((resolve) => {
  let cls = 0, lcp = 0; const po = [];
  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
  } catch (e) {}
  setTimeout(() => resolve({ cls: +cls.toFixed(4), lcp: Math.round(lcp), dcl: Math.round(performance.getEntriesByType('navigation')[0]?.domContentLoadedEventEnd ?? 0) }), 900);
})
"""
report = []
t0 = time.time()
with sync_playwright() as p:
    browser = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    for route in routes:
        for (w, h) in vps:
            ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, reduced_motion="reduce" if a.reduced else "no-preference")
            page = ctx.new_page()
            errors, failed = [], []
            page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)[:160]))
            page.on("console", lambda m: errors.append("console: " + m.text[:160]) if m.type == "error" else None)
            page.on("response", lambda r: failed.append(str(r.status) + " " + r.url[:120]) if r.status >= 400 else None)
            status = None
            try:
                resp = page.goto(a.base + route, wait_until="load", timeout=90000)
                status = resp.status if resp else None
                page.wait_for_load_state("networkidle", timeout=8000)
            except Exception as e:
                errors.append("goto: " + str(e)[:160])
            # scroll through to trigger lazy content / observers, then back to top
            try:
                page.evaluate("() => new Promise(r => { let y = 0; const t = setInterval(() => { y += 800; scrollTo(0, y); if (y >= document.documentElement.scrollHeight) { clearInterval(t); scrollTo(0, 0); setTimeout(r, 250); } }, 40); })")
                vit = page.evaluate(VITALS)
            except Exception as e:
                errors.append("evaluate: " + str(e)[:120])
                vit = {"cls": None, "lcp": None, "dcl": None}
            try:
                m = page.evaluate("() => ({ sw: document.documentElement.scrollWidth, vw: innerWidth, dh: document.documentElement.scrollHeight, title: document.title.slice(0, 70), h1: (document.querySelector('h1')?.textContent || '').trim().slice(0, 70), live: document.querySelectorAll('.lo-scene.is-live').length, lang: document.documentElement.lang, dir: document.documentElement.dir || getComputedStyle(document.documentElement).direction })")
            except Exception as e:
                errors.append("evaluate: " + str(e)[:120])
                m = {"sw": w, "vw": w, "dh": 0, "title": "", "h1": "", "live": 0, "lang": "", "dir": ""}
            report.append({"route": route, "vp": "%dx%d" % (w, h), "status": status, "overflow": m["sw"] - m["vw"], "docH": m["dh"], "errors": errors[:4], "failed": failed[:4], "cls": vit["cls"], "lcp": vit["lcp"], "dcl": vit["dcl"], "title": m["title"], "h1": m["h1"], "live": m["live"], "lang": m["lang"], "dir": m["dir"]})
            ctx.close()
    browser.close()
if a.out:
    json.dump(report, open(a.out, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
over = [r for r in report if r["overflow"] > 0]
errs = [r for r in report if r["errors"]]
fail = [r for r in report if r["failed"]]
bad = [r for r in report if r["status"] != 200]
print("pages %d | non-200 %d | overflow %d | console/page errors %d | failed requests %d | %.0fs" % (len(report), len(bad), len(over), len(errs), len(fail), time.time() - t0))
for r in bad[:12]: print("  STATUS", r["status"], r["route"], r["vp"])
for r in over[:16]: print("  OVERFLOW +%dpx" % r["overflow"], r["route"], r["vp"])
for r in errs[:16]: print("  ERROR", r["route"], r["vp"], r["errors"][0][:140])
for r in fail[:12]: print("  FAILED", r["route"], r["vp"], r["failed"][0][:140])
