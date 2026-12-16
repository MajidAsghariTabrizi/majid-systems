"""Pillar pages: content and link integrity on a LOCAL production build (port 4317)."""
import sys, json, re, time, urllib.request
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 4317
BASE = "http://127.0.0.1:%d" % PORT
PILLARS = ["ai-decision-intelligence", "product-strategy-and-transformation", "ai-product-engineering"]

def get(path):
    try:
        with urllib.request.urlopen(urllib.request.Request(BASE + path, headers={"User-Agent": "qv-stage2"}), timeout=30) as r:
            return r.status, r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf-8", "replace")

out = {}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    ctx = b.new_context(viewport={"width": 1366, "height": 900})
    ctx.route("**/_q/**", lambda route: route.abort())
    pg = ctx.new_page()
    errors = []
    pg.on("console", lambda m: errors.append(m.text[:140]) if m.type == "error" else None)
    for loc in ["en", "fa"]:
        for slug in PILLARS:
            path = "/%s/services/%s" % (loc, slug)
            r = pg.goto(BASE + path, wait_until="load", timeout=60000)
            d = pg.evaluate("""() => ({
              title: document.title, h1: (document.querySelector('main h1') || {}).textContent || '',
              h2s: [...document.querySelectorAll('main h2')].map((h) => h.textContent.trim()),
              serviceCards: document.querySelectorAll('main .service-card').length,
              solutionLinks: document.querySelectorAll('main .pillar-cards li a[href*="/solutions/"]').length,
              evidenceLinks: [...document.querySelectorAll('main .pillar-cards li a')].filter((a) => !a.getAttribute('href').includes('/solutions/')).length,
              canonical: (document.querySelector('link[rel=canonical]') || {}).href || '',
              hreflang: [...document.querySelectorAll('link[rel=alternate][hreflang]')].map((l) => l.hreflang + '=' + l.href),
              robots: (document.querySelector('meta[name=robots]') || {}).content || '',
              words: (document.querySelector('main') || document.body).innerText.split(/\\s+/).length,
              overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
              lang: document.documentElement.lang, dir: document.documentElement.dir,
              jsonld: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => { try { return JSON.parse(s.textContent)['@type']; } catch (e) { return '?'; } }),
              links: [...document.querySelectorAll('main a[href]')].map((a) => a.getAttribute('href')),
            })""")
            bad = []
            for href in sorted(set(d.pop("links") or [])):
                if href.startswith("#") or href.startswith("http") or href.startswith("mailto:"): continue
                s, _ = get(href.split("#")[0])
                if s != 200: bad.append("%s -> %s" % (href, s))
            for w in [390, 320]:
                pg.set_viewport_size({"width": w, "height": 800}); pg.wait_for_timeout(150)
                d["overflow%d" % w] = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
            pg.set_viewport_size({"width": 1366, "height": 900})
            d["status"] = r.status; d["brokenLinks"] = bad
            out[path] = d
            print("\n%s  %s  lang=%s dir=%s words=%d overflow=%d/%d/%d" % (path, r.status, d["lang"], d["dir"], d["words"], d["overflow"], d["overflow390"], d["overflow320"]))
            print("   title(%d): %s" % (len(d["title"]), d["title"]))
            print("   h1: %s" % d["h1"].strip())
            print("   h2: %s" % " | ".join(d["h2s"]))
            print("   service cards=%d  solution links=%d  evidence cards=%d  json-ld=%s  robots=%s" % (d["serviceCards"], d["solutionLinks"], d["evidenceLinks"], d["jsonld"], d["robots"]))
            print("   hreflang: %s" % " ".join(d["hreflang"]))
            print("   canonical: %s" % d["canonical"])
            print("   broken links (%d): %s" % (len(bad), bad[:8]))
    s, body = get("/sitemap.xml")
    print("\nsitemap urls:", body.count("<loc>"), "| pillar URLs listed:", sum(body.count("/services/" + x) for x in PILLARS))
    print("console errors:", len(errors), errors[:3])
    b.close()
json.dump(out, open("docs/website-audit/raw/stage2-pillars.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
