"""Stage 2 runtime verification against a LOCAL production build (never production analytics).

Run:  npm run build && npm run start -- -p 4317      (background job)
      python scripts/audit/stage2_verify.py [port]
"""
import sys, json, time, urllib.request, urllib.error
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding="utf-8")
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 4317
BASE = "http://127.0.0.1:%d" % PORT

VISIBLE_LINKS = """(root) => [...root.querySelectorAll('a[href]')]
  .filter((a) => a.offsetParent !== null && a.getBoundingClientRect().height > 0)
  .map((a) => (a.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 44) + ' -> ' + a.getAttribute('href'))"""

FOOT_HEADS = """() => [...document.querySelectorAll('footer h2, footer h3')]
  .map((e) => (e.textContent || '').trim().slice(0, 40)).filter(Boolean)"""

def req(path, method="GET", data=None, headers=None):
    h = {"User-Agent": "qv-stage2-verify"}
    h.update(headers or {})
    r = urllib.request.Request(BASE + path, data=data, headers=h, method=method)
    try:
        with urllib.request.urlopen(r, timeout=30) as resp:
            return resp.status, resp.read().decode("utf-8", "replace"), dict(resp.headers)
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf-8", "replace"), dict(e.headers)

for _ in range(60):
    try:
        if req("/en")[0] == 200:
            break
    except Exception:
        pass
    time.sleep(2)

out = {"http": {}, "nav": {}}

def http(name, path, **kw):
    s, body, hd = req(path, **kw)
    ct = hd.get("Content-Type", "").split(";")[0]
    lang = ""
    for part in body.split("<html")[1:]:
        seg = part.split(">", 1)[0]
        if "__next_error__" not in seg:
            lang = seg.strip()[:34]
            break
    title = body.split("<title>", 1)[1].split("</title>", 1)[0] if "<title>" in body else ""
    out["http"][name] = {"status": s, "type": ct, "lang": lang, "title": title[:70]}
    print("%-30s %s  %-9s %-26s %s" % (name, s, ct, lang, title[:58]))
    return s, body

http("unknown EN", "/en/this-page-does-not-exist-audit")
http("unknown FA", "/fa/this-page-does-not-exist-audit")
http("unknown deep EN", "/en/a/b/this-page-does-not-exist")
http("bare unknown", "/this-bare-page-does-not-exist")
http("bare unknown, fa cookie", "/legacy/old-page", headers={"Cookie": "qv_locale=fa"})
s, body, hd = req("/api/lead", method="POST", data=b"{not json", headers={"Content-Type": "application/json", "Origin": BASE})
print("%-30s %s  %s %s" % ("POST /api/lead invalid", s, hd.get("Content-Type", ""), body[:60].replace("\n", " ")))
out["http"]["POST /api/lead invalid"] = {"status": s, "type": hd.get("Content-Type", ""), "body": body[:120]}
for p in ["/work", "/work/phoenix", "/notes", "/engineering", "/open-source", "/profile", "/resume", "/journey", "/fa/solutions", "/en/services", "/en/solutions/find", "/admin/requests"]:
    http("page " + p, p)
s, body, hd = req("/sitemap.xml")
print("%-30s %s  urls=%d" % ("sitemap", s, body.count("<loc>")))
out["http"]["sitemap"] = {"status": s, "urls": body.count("<loc>")}

def block_analytics(ctx):
    ctx.route("**/_q/**", lambda route: route.abort())

with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    ctx = b.new_context(viewport={"width": 1366, "height": 900})
    block_analytics(ctx)
    pg = ctx.new_page()
    errors = []
    pg.on("console", lambda m: errors.append(m.text[:160]) if m.type == "error" else None)
    for loc in ["en", "fa"]:
        pg.goto(BASE + "/" + loc, wait_until="load", timeout=60000)
        rec = {"overflowPx": pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")}
        rec["navLabel"] = pg.get_attribute("header nav", "aria-label")
        rec["closed"] = pg.evaluate(VISIBLE_LINKS, pg.locator("header").element_handle())
        trig = pg.locator("header button[aria-expanded], header button[aria-haspopup]")
        opened = {}
        for i in range(trig.count()):
            btn = trig.nth(i)
            if not btn.is_visible():
                continue
            label = (btn.inner_text() or "").strip()
            btn.hover()
            btn.click()
            pg.wait_for_timeout(400)
            vis = pg.evaluate(VISIBLE_LINKS, pg.locator("header").element_handle())
            opened[label] = {"expanded": btn.get_attribute("aria-expanded"), "links": vis}
            if len(opened) == 1:
                pg.screenshot(path="docs/website-audit/shots/stage2-header-%s-desktop.png" % loc, clip={"x": 0, "y": 0, "width": 1366, "height": 560})
            pg.keyboard.press("Escape")
            pg.wait_for_timeout(250)
            closed_again = btn.get_attribute("aria-expanded")
            opened[label]["closedAfterEscape"] = closed_again
        rec["opened"] = opened
        rec["footerHeadings"] = sorted(set(pg.evaluate(FOOT_HEADS)))
        r = pg.goto(BASE + "/" + loc + "/this-page-does-not-exist-audit", wait_until="load")
        rec["notFound"] = {"status": r.status, "h1": (pg.evaluate("(document.querySelector('main h1') || {}).textContent || ''") or "").strip(), "chrome": pg.evaluate("!!document.querySelector('header nav') && !!document.querySelector('footer')"), "lang": pg.evaluate("document.documentElement.lang"), "robots": pg.get_attribute('meta[name="robots"]', "content")}
        if loc == "en":
            pg.screenshot(path="docs/website-audit/shots/stage2-404-en.png")
        out["nav"][loc] = rec
        print("\n== /%s  nav=%r overflow=%dpx" % (loc, rec["navLabel"], rec["overflowPx"]))
        print("   visible header links, menus closed (%d): %s" % (len(rec["closed"]), " ; ".join(rec["closed"])[:330]))
        for k, v in opened.items():
            print("   [%s] expanded=%s -> %d links: %s" % (k, v["expanded"], len(v["links"]), " | ".join(x.split(" -> ")[0] for x in v["links"])[:400]))
            print("      hrefs: %s" % " ".join(x.split(" -> ")[1] for x in v["links"])[:330])
            print("      after Escape: aria-expanded=%s" % v["closedAfterEscape"])
        print("   footer: %s" % ", ".join(rec["footerHeadings"])[:260])
        print("   404: %s" % rec["notFound"])
    r = pg.goto(BASE + "/this-bare-page-does-not-exist", wait_until="load")
    out["nav"]["bareUnknown"] = {"status": r.status, "url": pg.url, "branded": pg.evaluate("!!document.querySelector('header nav')")}
    print("\nbare unknown in browser: %s" % out["nav"]["bareUnknown"])
    ctxf = b.new_context(viewport={"width": 1366, "height": 900}, locale="fa-IR")
    ctxf.add_cookies([{"name": "qv_locale", "value": "fa", "domain": "127.0.0.1", "path": "/"}])
    block_analytics(ctxf)
    pf = ctxf.new_page()
    hy = []
    pf.on("console", lambda m: hy.append(m.text[:140]) if (m.type == "error" and "hydrat" in m.text.lower()) else None)
    r = pf.goto(BASE + "/this-bare-page-does-not-exist", wait_until="networkidle", timeout=60000)
    fa = {"status": r.status, "url": pf.url, "lang": pf.evaluate("document.documentElement.lang"), "dir": pf.evaluate("document.documentElement.dir"), "h1": (pf.evaluate("(document.querySelector('main h1') || {}).textContent || ''") or "").strip(), "navLabel": pf.get_attribute("header nav", "aria-label"), "hydrationErrors": hy}
    out["nav"]["bareUnknownFa"] = fa
    print("bare unknown, fa cookie: %s" % fa)
    ctx2 = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    block_analytics(ctx2)
    m = ctx2.new_page()
    m.goto(BASE + "/en", wait_until="load", timeout=60000)
    menu = m.locator("header button:visible", has_text="Menu")
    btn = menu.first
    box = btn.bounding_box()
    print("\nmobile: %d visible 'Menu' buttons; first = %sx%s px" % (menu.count(), round(box["width"]), round(box["height"])))
    btn.click()
    m.wait_for_timeout(600)
    sheet = m.evaluate("""() => { const d = document.querySelector('dialog[open]'); if (!d) return null;
      return { label: d.getAttribute('aria-label'), links: d.querySelectorAll('a[href]').length,
               disclosures: d.querySelectorAll('details').length, expanded: d.querySelectorAll('details[open]').length,
               headings: [...d.querySelectorAll('h2, h3')].map((e) => (e.textContent || '').trim().slice(0, 36)).filter(Boolean).slice(0, 10),
               focusInside: d.contains(document.activeElement), expanded: document.querySelector('header button[aria-controls]') ? document.querySelector('header button[aria-controls]').getAttribute('aria-expanded') : null }; }""")
    m.screenshot(path="docs/website-audit/shots/stage2-menu-mobile.png")
    before = m.locator("dialog[open] a[href]:visible").count()
    m.locator("dialog[open] summary").first.click()
    m.wait_for_timeout(300)
    after = m.locator("dialog[open] a[href]:visible").count()
    disc = {"visibleLinksClosed": before, "visibleLinksAfterOpeningFirst": after, "summaryMinHeight": round(m.locator("dialog[open] summary").first.bounding_box()["height"])}
    print("   sheet links visible: %d closed -> %d after opening the first 'More'; summary height %s px" % (before, after, disc["summaryMinHeight"]))
    m.keyboard.press("Escape")
    m.wait_for_timeout(350)
    returned = m.evaluate("""() => { const a = document.activeElement; return !!a && a.tagName === 'BUTTON' && /menu/i.test(a.textContent || '') && a.offsetParent !== null; }""")
    out["nav"]["mobile"] = {"menuButtons": menu.count(), "box": box, "sheet": sheet, "focusReturned": returned, "overflowPx": m.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth"), "disclosure": disc}
    print("   sheet: %s" % sheet)
    print("   after Escape: open=%s focus on Menu=%s overflow=%dpx" % (m.evaluate("!!document.querySelector('dialog[open]')"), returned, out["nav"]["mobile"]["overflowPx"]))
    out["nav"]["consoleErrors"] = errors[:10]
    print("\nconsole errors on loaded pages: %d %s" % (len(errors), errors[:2]))
    b.close()

json.dump(out, open("docs/website-audit/raw/stage2-verify.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("saved docs/website-audit/raw/stage2-verify.json")
