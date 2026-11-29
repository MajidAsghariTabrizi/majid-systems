import sys, json
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
routes = ["/en", "/fa", "/en/explore", "/journey", "/en/insights", "/en/contact", "/meet-majid"]
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    for path in routes:
        for (w, h) in ((1440, 900), (390, 844)):
            pg = b.new_context(viewport={"width": w, "height": h}).new_page()
            errs, failed = [], []
            pg.on("console", lambda m: errs.append(m.text[:90]) if m.type == "error" else None)
            pg.on("pageerror", lambda e: errs.append("pageerror " + str(e)[:90]))
            pg.on("response", lambda r: failed.append(str(r.status) + " " + r.url[:80]) if r.status >= 400 else None)
            resp = pg.goto("https://quantiviq.xyz" + path, wait_until="load", timeout=120000)
            pg.wait_for_timeout(1500)
            m = pg.evaluate("() => ({ sw: document.documentElement.scrollWidth, vw: innerWidth, lang: document.documentElement.lang, live: document.querySelectorAll('.lo-scene.is-live').length, poster: !!document.querySelector('img.lo-scene-poster'), umami: !!document.querySelector('script[src*=\"/_q/\"]'), theme: document.querySelector('meta[name=theme-color]')?.content })")
            print("%-16s %dx%d -> %s overflow %+d errors %d failed %d %s" % (path, w, h, resp.status if resp else None, m["sw"] - m["vw"], len(errs), len(failed), json.dumps({k: m[k] for k in ("lang", "live", "poster", "umami", "theme")})))
            if errs: print("     ", errs[:2])
            if failed: print("     ", failed[:2])
            pg.close()
    b.close()
