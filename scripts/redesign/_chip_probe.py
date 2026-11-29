import sys, json
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
JS = """() => { const e = document.querySelector('.role-note'); const c = document.querySelector('.role-chip'); const s = getComputedStyle(e), sc = getComputedStyle(c); const r = c.getBoundingClientRect(); return { note: { overflow: s.overflowX, ws: s.whiteSpace, fs: s.fontSize, ff: s.fontFamily.slice(0, 20), w: Math.round(e.getBoundingClientRect().width), sw: e.scrollWidth }, chip: { ws: sc.whiteSpace, fs: sc.fontSize, pad: sc.padding, w: Math.round(r.width), x: Math.round(r.x), display: sc.display, maxW: sc.maxWidth }, vw: innerWidth }; }"""
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    for base in ("http://127.0.0.1:4301", "http://127.0.0.1:4310"):
        pg = b.new_context(viewport={"width": 360, "height": 800}).new_page()
        pg.goto(base + "/en/explore", wait_until="load", timeout=90000)
        pg.wait_for_timeout(1500)
        print(base[-4:], json.dumps(pg.evaluate(JS)))
        pg.close()
    b.close()
