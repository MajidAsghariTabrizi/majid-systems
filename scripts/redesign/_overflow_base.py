import sys, json
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
base = sys.argv[1]
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    for path in ("/en/explore", "/en/lab"):
        pg = b.new_context(viewport={"width": 360, "height": 800}).new_page()
        pg.goto(base + path, wait_until="load", timeout=90000)
        pg.wait_for_timeout(1500)
        pg.evaluate("() => new Promise(r => { let y = 0; const t = setInterval(() => { y += 800; scrollTo(0, y); if (y >= document.documentElement.scrollHeight) { clearInterval(t); scrollTo(0, 0); setTimeout(r, 300); } }, 40); })")
        pg.wait_for_timeout(600)
        print(base, path, "scrollWidth", pg.evaluate("() => document.documentElement.scrollWidth"))
        pg.close()
    b.close()
