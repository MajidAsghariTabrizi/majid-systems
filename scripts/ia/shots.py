"""Viewport screenshots of key routes. Usage: python scripts/ia/shots.py --base http://127.0.0.1:4320 --phase before [--full]"""
import sys, os, argparse
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument("--base", required=True); ap.add_argument("--phase", required=True); ap.add_argument("--full", action="store_true")
a = ap.parse_args()
ROUTES = ["/en", "/fa", "/en/solutions", "/fa/solutions", "/en/solutions/find", "/en/signal-to-execution-forecast", "/en/system", "/en/method", "/en/services", "/en/lab", "/en/explore", "/en/proof", "/en/insights", "/en/insights/books", "/en/about", "/en/leadership", "/en/contact", "/en/mind", "/profile", "/journey", "/work", "/notes", "/resume", "/engineering", "/open-source"]
# the solution slug above is a placeholder; replace with the first real one found on /en/solutions
VP = [(360, 800), (390, 844), (768, 1024), (1024, 768), (1440, 900)]
out = os.path.join("captures-ia", "shots", a.phase); os.makedirs(out, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    ctx = b.new_context(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
    pg = ctx.new_page(); pg.goto(a.base + "/en/solutions", wait_until="load", timeout=120000)
    first = pg.evaluate("() => { const a = document.querySelector('a[href*=\"/solutions/\"]'); return a ? a.getAttribute('href') : null }")
    ctx.close()
    if first:
        ROUTES = [r if not r.startswith("/en/signal") else first for r in ROUTES]
        print("solution detail route:", first)
    for route in ROUTES:
        for (w, h) in VP:
            c = b.new_context(viewport={"width": w, "height": h}, reduced_motion="reduce")
            pg = c.new_page()
            r = pg.goto(a.base + route, wait_until="load", timeout=120000)
            pg.wait_for_timeout(600)
            name = (route.strip("/").replace("/", "__") or "root") + "_%dx%d.png" % (w, h)
            pg.screenshot(path=os.path.join(out, name), full_page=a.full)
            print("%-40s %dx%d -> %s" % (route, w, h, r.status if r else None))
            c.close()
    b.close()
