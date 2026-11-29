#!/usr/bin/env python3
"""Clean performance protocol: production build, one page at a time, fresh context per run, no scroll.
LCP / CLS via PerformanceObserver, TTFB from navigation timing, bytes from resource timing, INP proxy from one real click."""
import argparse, json, statistics, sys, time
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("--base", required=True)
ap.add_argument("--label", required=True)
ap.add_argument("--routes", default="/en,/fa,/en/explore,/en/insights,/journey,/en/contact")
ap.add_argument("--runs", type=int, default=3)
ap.add_argument("--out", default="")
a = ap.parse_args()

METRICS = """
() => new Promise((resolve) => {
  let cls = 0, lcp = 0, lcpEl = ''; const evs = [];
  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => { const es = l.getEntries(); if (es.length) { lcp = es[es.length - 1].startTime; lcpEl = es[es.length - 1].element ? es[es.length - 1].element.tagName + '.' + (es[es.length - 1].element.className || '').toString().split(' ')[0] : es[es.length - 1].url; } }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.interactionId) evs.push(e.duration); }).observe({ type: 'event', buffered: true });
  } catch (e) {}
  const nav = performance.getEntriesByType('navigation')[0] || {};
  const res = performance.getEntriesByType('resource');
  const bytes = res.reduce((s, r) => s + (r.transferSize || 0), 0) + (nav.transferSize || 0);
  setTimeout(() => resolve({ cls: +cls.toFixed(4), lcp: Math.round(lcp), lcpEl, ttfb: Math.round(nav.responseStart || 0), bytes, reqs: res.length + 1, evs }), 2500);
})
"""
profiles = [("desktop", {"width": 1440, "height": 900}, 1), ("desktop-4xcpu", {"width": 1440, "height": 900}, 4), ("mobile-4xcpu", {"width": 390, "height": 844}, 4)]
out = {}
t0 = time.time()
with sync_playwright() as p:
    browser = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    for pname, vp, cpu in profiles:
        for route in a.routes.split(","):
            runs = []
            for i in range(a.runs):
                ctx = browser.new_context(viewport=vp, device_scale_factor=2 if pname.startswith("mobile") else 1, is_mobile=pname.startswith("mobile"))
                page = ctx.new_page()
                cdp = ctx.new_cdp_session(page)
                if cpu > 1:
                    cdp.send("Emulation.setCPUThrottlingRate", {"rate": cpu})
                page.goto(a.base + route, wait_until="load", timeout=120000)
                if route in ("/en", "/fa") and i == 0:
                    # INP proxy: one real click on the first layer chip after load
                    page.wait_for_timeout(1200)
                    try:
                        page.click(".lo-tree-node", timeout=5000)
                    except Exception:
                        pass
                m = page.evaluate(METRICS)
                runs.append(m)
                ctx.close()
            med = lambda k: statistics.median([r[k] for r in runs])
            evs = [e for r in runs for e in r["evs"]]
            out.setdefault(pname, {})[route] = {"lcp": med("lcp"), "cls": max(r["cls"] for r in runs), "ttfb": med("ttfb"), "kb": round(med("bytes") / 1024), "reqs": med("reqs"), "lcpEl": runs[0]["lcpEl"], "inpProxy": max(evs) if evs else None, "runs": [(r["lcp"], r["cls"]) for r in runs]}
    browser.close()
print("== %s (%.0fs)" % (a.label, time.time() - t0))
print("%-14s %-16s %6s %6s %6s %7s %5s  %s" % ("profile", "route", "LCP", "CLS", "TTFB", "KB", "req", "LCP element / INP proxy"))
for pname, routes in out.items():
    for route, m in routes.items():
        print("%-14s %-16s %5dms %6.3f %5dms %6dKB %5d  %s %s" % (pname, route, m["lcp"], m["cls"], m["ttfb"], m["kb"], m["reqs"], m["lcpEl"], ("inp~%dms" % m["inpProxy"]) if m["inpProxy"] else ""))
if a.out:
    json.dump(out, open(a.out, "w", encoding="utf-8"), indent=0)
