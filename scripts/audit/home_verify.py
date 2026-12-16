"""Homepage repositioning check on a LOCAL production build (port 4317). EN + FA, five viewports."""
import sys, json, urllib.request
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 4317
BASE = "http://127.0.0.1:%d" % PORT
VIEWPORTS = [1440, 1366, 390, 375, 320]

def status(path):
    try:
        with urllib.request.urlopen(urllib.request.Request(BASE + path, headers={"User-Agent": "qv-home"}), timeout=30) as r:
            return r.status
    except urllib.error.HTTPError as e:
        return e.code

PROBE = """() => {
  const doc = document.documentElement;
  const clipped = [...document.querySelectorAll('main h1, main h2, main h3, main p, main a, main .lo-button')]
    .filter((el) => el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== 'visible' && el.clientWidth > 0)
    .map((el) => (el.textContent || '').trim().slice(0, 40));
  const overlapped = [];
  const boxes = [...document.querySelectorAll('main h1, main h2, main .lo-button, main .lo-hero-intro')].map((el) => [el, el.getBoundingClientRect()]);
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const [a, ra] = boxes[i], [b, rb] = boxes[j];
    if (a.contains(b) || b.contains(a)) continue;
    const w = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left), h = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
    if (w > 4 && h > 4) overlapped.push((a.textContent || '').trim().slice(0, 25) + ' x ' + (b.textContent || '').trim().slice(0, 25));
  }
  return {
    title: document.title, description: (document.querySelector('meta[name=description]') || {}).content || '',
    h1: (document.querySelector('main h1') || {}).textContent || '',
    h2s: [...document.querySelectorAll('main h2')].map((h) => h.textContent.trim()),
    h1Count: document.querySelectorAll('main h1').length,
    heroButtons: [...document.querySelectorAll('.lo-hero .lo-button')].map((a) => a.textContent.trim() + ' -> ' + a.getAttribute('href')),
    problemCards: document.querySelectorAll('#problems .lo-entry-card').length,
    pillarCards: document.querySelectorAll('.lo-pillars .lo-continue-card').length,
    methodSteps: document.querySelectorAll('.lo-method-strip li').length,
    workItems: document.querySelectorAll('#work .lo-evidence-list li').length,
    insightCards: document.querySelectorAll('.lo-insight-list li').length,
    trust: (document.querySelector('.lo-trust') || {}).textContent || '',
    words: document.querySelector('main').innerText.split(/\s+/).length,
    overflow: doc.scrollWidth - doc.clientWidth, clipped, overlapped,
    lang: doc.lang, dir: doc.dir, canonical: (document.querySelector('link[rel=canonical]') || {}).href || '',
    links: [...new Set([...document.querySelectorAll('main a[href], header a[href]')].map((a) => a.getAttribute('href')))],
  };
}"""
out = {}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    ctx = b.new_context(viewport={"width": 1366, "height": 900})
    ctx.route("**/_q/**", lambda route: route.abort())
    pg = ctx.new_page()
    errors = []
    pg.on("console", lambda m: errors.append(m.text[:160]) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errors.append("pageerror: " + str(e)[:160]))
    for loc in ["en", "fa"]:
        r = pg.goto(BASE + "/" + loc, wait_until="load", timeout=60000)
        pg.wait_for_timeout(1200)
        d = pg.evaluate(PROBE)
        bad = []
        for href in sorted(set(d.pop("links") or [])):
            if href.startswith("#") or href.startswith("http") or href.startswith("mailto:"): continue
            s = status(href.split("#")[0])
            if s != 200: bad.append("%s -> %s" % (href, s))
        d["status"] = r.status; d["brokenLinks"] = bad
        for w in VIEWPORTS:
            pg.set_viewport_size({"width": w, "height": 900}); pg.wait_for_timeout(250)
            v = pg.evaluate("() => ({ o: document.documentElement.scrollWidth - document.documentElement.clientWidth, c: [...document.querySelectorAll('main h1, main h2, main h3, main p')].filter((el) => el.getBoundingClientRect().right > document.documentElement.clientWidth + 2).length })")
            d["overflow%d" % w] = v["o"]; d["beyondEdge%d" % w] = v["c"]
            if w in (1440, 390, 320):
                pg.screenshot(path="docs/website-audit/shots/stage3-home-%s-%d.png" % (loc, w), full_page=(w != 1440))
        pg.set_viewport_size({"width": 1366, "height": 900})
        out[loc] = d
        print("\n/%s  %s  lang=%s dir=%s words=%d" % (loc, r.status, d["lang"], d["dir"], d["words"]))
        print("   title(%d): %s" % (len(d["title"]), d["title"]))
        print("   description(%d): %s" % (len(d["description"]), d["description"]))
        print("   h1 (%d): %s" % (d["h1Count"], d["h1"].strip()))
        print("   h2: %s" % " | ".join(d["h2s"]))
        print("   hero: %s" % " ; ".join(d["heroButtons"]))
        print("   problem cards=%d pillar cards=%d method steps=%d work items=%d insight cards=%d" % (d["problemCards"], d["pillarCards"], d["methodSteps"], d["workItems"], d["insightCards"]))
        print("   overflow %s | text beyond edge %s" % (" ".join(str(d["overflow%d" % w]) for w in VIEWPORTS), " ".join(str(d["beyondEdge%d" % w]) for w in VIEWPORTS)))
        print("   clipped=%s overlapped=%s" % (d["clipped"], d["overlapped"][:3]))
        print("   broken links (%d): %s" % (len(bad), bad[:8]))
        print("   canonical: %s" % d["canonical"])
    print("\nconsole/page errors:", len(errors), errors[:4])
    b.close()
json.dump(out, open("docs/website-audit/raw/stage3-home.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)