import sys, json
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
base = "http://127.0.0.1:4310"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    for path, name in (("/en/explore", "explore"), ("/meet-majid", "meet"), ("/en/solutions", "solutions"), ("/en/insights", "insights"), ("/en/about", "about")):
        pg = b.new_context(viewport={"width": 1440, "height": 900}).new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:160]))
        pg.goto(base + path, wait_until="load", timeout=90000)
        pg.wait_for_timeout(1500)
        pg.evaluate("() => new Promise(r => { let y = 0; const t = setInterval(() => { y += 700; scrollTo(0, y); if (y > document.documentElement.scrollHeight) { clearInterval(t); scrollTo(0, 0); setTimeout(r, 300); } }, 50); })")
        pg.wait_for_timeout(1200)
        pg.screenshot(path="scripts/redesign/_page_%s.png" % name, full_page=True)
        info = pg.evaluate("() => ({ h: document.documentElement.scrollHeight, sw: document.documentElement.scrollWidth, title: document.title.slice(0, 60) })")
        print(name, json.dumps(info), "errors", errs[:2])
        pg.close()
    b.close()
