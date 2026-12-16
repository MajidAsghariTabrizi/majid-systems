"""Live site crawl for the repositioning audit (Stage 1). Read-only.
Usage: python scripts/audit/live_crawl.py <out.json> [shots_dir]
Seeds: live sitemap + docs/ia/audit/routes.json; then follows every internal link to closure.
Per URL: SEO tags, heading outline, CTAs, word count, language mix, images, form labels,
overflow + tap targets at 7 widths, console/network errors, LCP/CLS/TTFB. Analytics (/_q/) is
blocked so this audit never reaches Umami. /admin/* and /api/* are never requested.
"""
import sys, json, re, time, os
import urllib.request
from urllib.parse import urlparse, urljoin
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
BASE = "https://quantiviq.xyz"
OUT = sys.argv[1]
SHOTS = sys.argv[2] if len(sys.argv) > 2 else ""
EXTRACT = r"""() => {
  const q = (s, r = document) => Array.from(r.querySelectorAll(s));
  const txt = (el) => (el ? el.textContent : '').replace(/\s+/g, ' ').trim();
  const meta = (n) => { const m = document.querySelector('meta[name="' + n + '"]') || document.querySelector('meta[property="' + n + '"]'); return m ? m.getAttribute('content') : null; };
  const main = document.querySelector('main') || document.body;
  const mainText = (main.innerText || '').replace(/\s+/g, ' ').trim();
  const outline = q('h1,h2,h3,h4').filter((h) => !h.closest('nav,footer,header')).map((h) => ({ l: +h.tagName[1], t: txt(h).slice(0, 90) }));
  const links = q('a[href]').map((a) => ({ href: a.getAttribute('href'), text: txt(a).slice(0, 60), header: !!a.closest('header'), main: main.contains(a) && !a.closest('nav,footer') }));
  const imgs = q('img').map((i) => ({ alt: i.getAttribute('alt'), broken: i.complete && i.naturalWidth === 0 }));
  const fields = q('input:not([type=hidden]):not([type=submit]):not([type=button]),select,textarea').map((f) => ({ tag: f.tagName, type: f.type || '', name: f.name || '', required: !!f.required, labeled: (!!f.labels && f.labels.length > 0) || !!f.getAttribute('aria-label') || !!f.getAttribute('aria-labelledby') || !!f.closest('label') }));
  const jsonld = q('script[type="application/ld+json"]').map((s) => { try { const j = JSON.parse(s.textContent); const arr = Array.isArray(j) ? j : (j['@graph'] || [j]); return arr.map((x) => x && x['@type']).join('+'); } catch (e) { return 'INVALID'; } });
  const nums = (mainText.match(/[^.!?]{0,70}\b\d[\d,.]*\s?(?:%|percent|\$|x\b|×|ms\b|seconds?|minutes?|hours?|days?|weeks?|months?|years?)\b[^.!?]{0,50}/gi) || []).slice(0, 10);
  return {
    title: document.title, desc: meta('description'), canonical: meta('canonical'), robots: meta('robots'), lang: document.documentElement.lang,
    hreflang: q('link[rel=alternate][hreflang]').map((l) => l.getAttribute('hreflang') + ':' + l.getAttribute('href')),
    og: { title: meta('og:title'), desc: meta('og:description'), image: meta('og:image'), url: meta('og:url') }, twitter: meta('twitter:card'),
    jsonld, h1: q('h1').map((h) => txt(h).slice(0, 160)), outline,
    words: mainText.split(/\s+/).filter(Boolean).length, start: mainText.slice(0, 420), nums,
    fa: (mainText.match(/[\u0600-\u06FF]/g) || []).length, latin: (mainText.match(/[A-Za-z]/g) || []).length,
    placeholder: /lorem ipsum|\bTODO\b|\bTBD\b|OWNER VERIFICATION/i.test(mainText),
    links, imgs: { total: imgs.length, noAlt: imgs.filter((i) => i.alt === null || i.alt === undefined).length, broken: imgs.filter((i) => i.broken).length },
    fields, navLabels: q('header nav a').map((a) => txt(a)).filter(Boolean), footerLinks: q('footer a[href]').length,
    analytics: !!document.querySelector('script[data-website-id]'), viewportMeta: meta('viewport'),
    nextData: !!document.getElementById('__NEXT_DATA__')
  };
}"""
VIEW = r"""() => {
  const w = window.innerWidth; const over = document.documentElement.scrollWidth > w + 1; const bad = [];
  if (over) { for (const el of document.querySelectorAll('body *')) { const r = el.getBoundingClientRect(); if (r.width > 0 && r.right > w + 1) { const c = typeof el.className === 'string' ? el.className.trim().split(/\s+/).slice(0, 2).join('.') : ''; bad.push(el.tagName.toLowerCase() + (c ? '.' + c : '')); if (bad.length >= 4) break; } } }
  let small = 0, total = 0;
  for (const e of document.querySelectorAll('a[href],button,[role=button],input,select,summary')) { const r = e.getBoundingClientRect(); if (r.width === 0 || r.height === 0) continue; const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.display === 'none') continue; total++; if (r.height < 24 || r.width < 24) small++; }
  const h = document.querySelector('h1'); let hh = null; if (h) { const r = h.getBoundingClientRect(); hh = { h: Math.round(r.height), fs: Math.round(parseFloat(getComputedStyle(h).fontSize)), top: Math.round(r.top) }; }
  const hdr = document.querySelector('header'); let navLinks = 0; if (hdr) navLinks = hdr.querySelectorAll('nav a').length;
  return { w, over, bad, small, total, hh, navLinks };
}"""
PERF = r"""() => new Promise((res) => {
  let lcp = 0, cls = 0;
  try { new PerformanceObserver((l) => { const e = l.getEntries(); if (e.length) lcp = e[e.length - 1].startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch (e) {}
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); } catch (e) {}
  setTimeout(() => {
    const nav = performance.getEntriesByType('navigation')[0] || {}; const rs = performance.getEntriesByType('resource');
    const bytes = rs.reduce((a, r) => a + (r.encodedBodySize || r.transferSize || 0), 0);
    res({ lcp: Math.round(lcp), cls: +cls.toFixed(4), ttfb: Math.round(nav.responseStart || 0), dcl: Math.round(nav.domContentLoadedEventEnd || 0), load: Math.round(nav.loadEventEnd || 0), req: rs.length, kb: Math.round(bytes / 1024), fonts: rs.filter((r) => /\.(woff2?|ttf|otf)(\?|$)/.test(r.name)).length, js: rs.filter((r) => /\.js(\?|$)/.test(r.name)).length });
  }, 350);
})"""
WIDTHS = [(1366, 900), (1920, 1080), (1440, 900), (768, 1024), (430, 932), (390, 844), (375, 812), (320, 640)]
SHOT_URLS = ["/en", "/fa", "/en/solutions", "/fa/solutions", "/en/about", "/fa/about", "/en/contact", "/en/proof", "/en/work", "/en/insights", "/en/explore", "/en/mind"]
SKIP = re.compile(r"^/(api|_next|_q|admin|design-system)(/|$|\?)|\.(xml|json|txt|ico|png|jpe?g|svg|webp|gif|woff2?|pdf|css|js)(\?|$)|^mailto:|^tel:|^javascript:|^#", re.I)
def norm(u):
    p = urlparse(u); path = p.path or "/"
    return BASE + path
def sitemap():
    try:
        req = urllib.request.Request(BASE + "/sitemap.xml", headers={"User-Agent": "qv-audit"})
        return re.findall(r"<loc>([^<]+)</loc>", urllib.request.urlopen(req, timeout=30).read().decode("utf-8"))
    except Exception as e:
        print("SITEMAP ERROR", e, flush=True); return []
seeds = set(norm(u) for u in sitemap())
for r in json.load(open("docs/ia/audit/routes.json", encoding="utf-8")):
    if not r.startswith("/admin"): seeds.add(norm(BASE + r))
queue = sorted(seeds); seen = set(); results = []; sitemap_n = len(seeds)
def internal_ok(u):
    p = urlparse(u)
    if p.netloc not in ("", "quantiviq.xyz"): return False
    if SKIP.search(p.path) or SKIP.search(u): return False
    return True
t0 = time.time()
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    ctx = b.new_context(viewport={"width": 1366, "height": 900}, locale="en-US")
    ctx.route("**/_q/**", lambda route: route.abort())
    pg = ctx.new_page()
    con, failed, bad_req = [], [], []
    pg.on("console", lambda m: con.append(m.text[:160]) if m.type == "error" else None)
    pg.on("pageerror", lambda e: con.append("pageerror: " + str(e)[:160]))
    pg.on("requestfailed", lambda r: failed.append(r.url[-90:] + " " + str(r.failure)[:40]) if "/_q/" not in r.url else None)
    pg.on("response", lambda r: bad_req.append(str(r.status) + " " + r.url[-90:]) if r.status >= 400 and "/_q/" not in r.url else None)
    i = 0
    while queue and i < 480:
        url = queue.pop(0)
        if url in seen: continue
        seen.add(url); i += 1
        con.clear(); failed.clear(); bad_req.clear()
        rec = {"url": url, "seed": "sitemap" if url in seeds else "link"}
        try:
            pg.set_viewport_size({"width": 1366, "height": 900})
            resp = pg.goto(url, wait_until="load", timeout=45000)
            rec["status"] = resp.status if resp else None
            pg.wait_for_timeout(450)
            final = norm(pg.url)
            rec["final"] = final
            rec["redirect"] = final != url
            d = pg.evaluate(EXTRACT); rec.update(d)
            rec["perf"] = pg.evaluate(PERF)
            views = {}
            for (w, h) in WIDTHS:
                pg.set_viewport_size({"width": w, "height": h}); pg.wait_for_timeout(120)
                views[str(w)] = pg.evaluate(VIEW)
            rec["views"] = views
            if SHOTS and urlparse(url).path in SHOT_URLS:
                for (w, h, tag) in ((1366, 900, "d"), (375, 812, "m")):
                    pg.set_viewport_size({"width": w, "height": h}); pg.wait_for_timeout(250)
                    name = urlparse(url).path.strip("/").replace("/", "__") or "root"
                    pg.screenshot(path=os.path.join(SHOTS, name + "-" + tag + ".jpg"), type="jpeg", quality=45, full_page=(tag == "d"))
            for l in d["links"]:
                h = l["href"] or ""
                if not h or h.startswith(("#", "mailto:", "tel:", "javascript:")): continue
                full = urljoin(url, h)
                if urlparse(full).netloc not in ("", "quantiviq.xyz"): continue  # external link: never requested
                nu = norm(full)
                if internal_ok(nu) and internal_ok(full) and nu not in seen and nu not in queue: queue.append(nu)
        except Exception as e:
            rec["status"] = "ERR " + str(e)[:100]
        rec["console"] = list(dict.fromkeys(con))[:6]; rec["failed"] = list(dict.fromkeys(failed))[:6]; rec["bad"] = list(dict.fromkeys(bad_req))[:6]
        results.append(rec)
        flag = []
        if rec.get("status") != 200: flag.append("STATUS")
        if len(rec.get("h1", [])) != 1: flag.append("H1x%d" % len(rec.get("h1", [])))
        if any(v["over"] for v in rec.get("views", {}).values()): flag.append("OVERFLOW@" + ",".join(k for k, v in rec["views"].items() if v["over"]))
        if rec.get("console"): flag.append("CONSOLE%d" % len(rec["console"]))
        print("%3d %s %s %s" % (i, rec.get("status"), urlparse(url).path or "/", " ".join(flag)), flush=True)
        if i % 25 == 0: json.dump(results, open(OUT, "w", encoding="utf-8"), ensure_ascii=False)
    b.close()
json.dump(results, open(OUT, "w", encoding="utf-8"), ensure_ascii=False)
print("DONE urls=%d sitemap=%d from_links=%d secs=%d" % (len(results), sitemap_n, sum(1 for r in results if r["seed"] == "link"), time.time() - t0), flush=True)
