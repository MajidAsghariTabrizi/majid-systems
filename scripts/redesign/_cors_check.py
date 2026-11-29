import sys, json
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    for path in ("/journey", "/en"):
        pg = b.new_context(viewport={"width": 1440, "height": 900}).new_page()
        errs = []
        pg.on("console", lambda m: errs.append(m.text[:100]) if m.type == "error" else None)
        pg.goto("http://127.0.0.1:4312" + path, wait_until="load", timeout=120000)
        pg.wait_for_timeout(1500)
        pg.hover(".brand-word") if pg.query_selector(".brand-word") else None
        pg.wait_for_timeout(1500)
        print(path, "console errors:", errs, "| nav-cta display:", pg.evaluate("() => { const e = document.querySelector('.nav-cta'); return e ? getComputedStyle(e).display : null; }"), "| mind-dock:", pg.evaluate("() => { const e = document.querySelector('.mind-dock'); return e ? getComputedStyle(e).display : null; }"), "| loop-return:", pg.evaluate("() => { const e = document.querySelector('.loop-return'); return e ? getComputedStyle(e).display : null; }"))
        pg.close()
    b.close()
