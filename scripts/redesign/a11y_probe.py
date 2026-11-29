#!/usr/bin/env python3
"""Accessibility probe: axe-core (WCAG 2.0/2.1/2.2 A+AA) + a few structural checks, per route/viewport."""
import argparse, json, sys, time
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("--base", required=True)
ap.add_argument("--routes", required=True)
ap.add_argument("--out", default="")
ap.add_argument("--viewports", default="1440x900,390x844")
ap.add_argument("--axe", default="scripts/redesign/vendor/axe.min.js")
a = ap.parse_args()
routes = json.load(open(a.routes, encoding="utf-8"))
vps = [tuple(int(v) for v in s.split("x")) for s in a.viewports.split(",")]
axe_src = open(a.axe, encoding="utf-8").read()

STRUCT = """
() => {
  const q = (s) => document.querySelector(s);
  const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  return {
    lang: document.documentElement.lang || null,
    title: document.title.trim().length,
    h1: document.querySelectorAll('h1').length,
    skipFirst: (() => { const f = document.querySelector('body a'); return f ? f.className.includes('skip') : false; })(),
    skipVisibleOnFocus: (() => { const f = document.querySelector('a.skip-link'); if (!f) return null; f.focus(); const v = vis(f); f.blur(); return v; })(),
    smallTargets: [...document.querySelectorAll('a, button, [role=button], input, select')].filter(e => vis(e) && !e.getAttribute('aria-label') && e.getBoundingClientRect().height < 24 && e.getBoundingClientRect().width < 24).length,
    imgsNoAlt: [...document.images].filter(i => !i.hasAttribute('alt')).length,
    pressed: document.querySelectorAll('[aria-pressed]').length,
    canvasAriaHidden: [...document.querySelectorAll('canvas')].every(c => c.getAttribute('aria-hidden') === 'true'),
    liveRegions: document.querySelectorAll('[aria-live]').length,
  };
}
"""
agg = {}
report = []
t0 = time.time()
with sync_playwright() as p:
    browser = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    for route in routes:
        for (w, h) in vps:
            ctx = browser.new_context(viewport={"width": w, "height": h})
            page = ctx.new_page()
            try:
                page.goto(a.base + route, wait_until="load", timeout=90000)
                page.wait_for_timeout(600)
                page.add_script_tag(content=axe_src)
                res = page.evaluate("() => new Promise(r => axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'] }, resultTypes: ['violations'] }).then(r))")
                st = page.evaluate(STRUCT)
            except Exception as e:
                res = {"violations": [], "error": str(e)[:160]}; st = {}
            v = [{"id": x["id"], "impact": x["impact"], "n": len(x["nodes"]), "targets": [n["target"][0] if n.get("target") else "" for n in x["nodes"][:3]], "html": (x["nodes"][0]["html"][:120] if x["nodes"] else "")} for x in res.get("violations", [])]
            for x in v:
                k = x["id"]; agg.setdefault(k, {"impact": x["impact"], "pages": 0, "nodes": 0, "sample": x["targets"], "html": x["html"]}); agg[k]["pages"] += 1; agg[k]["nodes"] += x["n"]
            report.append({"route": route, "vp": "%dx%d" % (w, h), "violations": v, "struct": st, "error": res.get("error")})
            ctx.close()
    browser.close()
if a.out:
    json.dump({"agg": agg, "pages": report}, open(a.out, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("pages %d | pages with violations %d | distinct rules %d | %.0fs" % (len(report), sum(1 for r in report if r["violations"]), len(agg), time.time() - t0))
for k, x in sorted(agg.items(), key=lambda kv: -kv[1]["nodes"]):
    print("  %-28s %-8s pages %3d nodes %4d  %s" % (k, x["impact"], x["pages"], x["nodes"], x["sample"]))
bad = [r for r in report if r.get("error")]
for r in bad[:5]: print("  ERROR", r["route"], r["vp"], r["error"])
st = [r["struct"] for r in report if r.get("struct")]
print("struct: no-lang %d | empty-title %d | h1!=1 %d | skip-missing %d | skip-not-visible-on-focus %s | imgs-without-alt %d | small-targets %d | canvas-not-aria-hidden %d" % (
    sum(1 for s in st if not s.get("lang")), sum(1 for s in st if not s.get("title")), sum(1 for s in st if s.get("h1") != 1), sum(1 for s in st if not s.get("skipFirst")),
    sum(1 for s in st if s.get("skipVisibleOnFocus") is False), sum(s.get("imgsNoAlt", 0) for s in st), sum(s.get("smallTargets", 0) for s in st), sum(1 for s in st if s.get("canvasAriaHidden") is False)))
