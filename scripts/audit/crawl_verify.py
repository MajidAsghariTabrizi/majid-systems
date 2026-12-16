"""Full-site verification for a base URL (local build or live).

Usage: python scripts/audit/crawl_verify.py <base_url> [--fast] [--out path.json]

Checks every URL in the sitemap plus the unlisted routes: status, title and description length,
canonical, hreflang reciprocity, Open Graph image, robots, JSON-LD types, one H1, lang/dir,
internal links, and (unless --fast) in a real browser: console errors, tracker tag, horizontal
overflow at 1366 and 390, and layout shift on the interactive pages.
"""
import sys, json, re, time, urllib.request, urllib.error, urllib.parse
from html.parser import HTMLParser

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
BASE = sys.argv[1].rstrip("/")
FAST = "--fast" in sys.argv
OUT = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else "docs/repositioning/raw/crawl.json"
UA = {"User-Agent": "Mozilla/5.0 (compatible; qv-release-check/1.0)"}

EXTRA = ["/en/this-page-does-not-exist", "/fa/this-page-does-not-exist", "/no-such-page", "/work", "/notes", "/journey", "/profile",
         "/resume", "/engineering", "/open-source", "/meet-majid", "/admin/requests", "/services", "/insights", "/about", "/contact",
         "/method", "/proof", "/work/phoenix", "/work/bandpass", "/work/credence", "/solutions", "/leadership", "/explore"]
INTERACTIVE = ["/en/contact", "/fa/contact", "/en/mind", "/fa/mind"]

class P(HTMLParser):
    def __init__(self):
        super().__init__(); self.title = ""; self._in_title = False; self._in_head = False; self.meta = {}; self.links = []; self.alternates = []; self.canonical = ""
        self.ld = []; self._in_ld = False; self.h1 = 0; self.lang = ""; self.dir = ""; self.scripts = []; self.ogimage = ""
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html": self.lang = a.get("lang", ""); self.dir = a.get("dir", "")
        elif tag == "head": self._in_head = True
        elif tag == "title": self._in_title = self._in_head  # document title only — inline <svg><title> is not it
        elif tag == "meta":
            n = a.get("name") or a.get("property")
            if n: self.meta[n] = a.get("content", "")
        elif tag == "link":
            if a.get("rel") == "canonical": self.canonical = a.get("href", "")
            elif a.get("rel") == "alternate" and a.get("hreflang"): self.alternates.append((a.get("hreflang"), a.get("href", "")))
        elif tag == "a" and a.get("href"): self.links.append(a["href"])
        elif tag == "h1": self.h1 += 1
        elif tag == "script":
            if a.get("type", "") == "application/ld+json": self._in_ld = True
            if a.get("src"): self.scripts.append(a["src"])
    def handle_endtag(self, tag):
        if tag == "head": self._in_head = False
        if tag == "title": self._in_title = False
        if tag == "script" and self._in_ld: self._in_ld = False
    def handle_data(self, data):
        if self._in_title: self.title += data
        if self._in_ld:
            try:
                j = json.loads(data.strip())
                items = j.get("@graph", [j]) if isinstance(j, dict) else j
                for it in items:
                    if isinstance(it, dict) and it.get("@type"): self.ld.append(it["@type"] if isinstance(it["@type"], str) else "/".join(it["@type"]))
            except Exception:
                self.ld.append("INVALID")

def fetch(url):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
            return r.status, r.geturl(), r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, url, e.read().decode("utf-8", "replace")
    except Exception as e:
        return 0, url, ""

OFF_HOST = urllib.parse.urlparse(BASE).netloc


def analyze(url, status, final, html):
    p = P(); p.feed(html)
    # A legacy root route (e.g. /about) redirects to the canonical absolute URL on quantiviq.xyz. When the
    # crawl target is not that origin, following the redirect measures PRODUCTION, not the build under
    # test — so content counters skip those pages instead of reporting another release's titles.
    off_origin = urllib.parse.urlparse(final).netloc != OFF_HOST
    t = re.sub(r"\s+", " ", p.title.strip()); d = p.meta.get("description", "")
    og = p.meta.get("og:image", "")
    issues = []
    if status != 200 and not url.endswith("does-not-exist") and "no-such-page" not in url: issues.append("status=%d" % status)
    if off_origin and status == 200: issues = ["redirected off-origin → %s" % final]
    if "does-not-exist" in url or "no-such-page" in url:
        if status != 404: issues.append("expected 404, got %d" % status)
        if "noindex" not in p.meta.get("robots", ""): issues.append("404 without noindex")
    else:
        if status == 200 and not off_origin:
            if not t: issues.append("no title")
            elif len(t) > 65: issues.append("title %d" % len(t))
            if not d: issues.append("no description")
            elif not (70 <= len(d) <= 178): issues.append("description %d" % len(d))
            if "noindex" not in p.meta.get("robots", "") and url.startswith(BASE):
                if not p.canonical: issues.append("no canonical")
                if not og: issues.append("no og:image")
                if p.h1 != 1: issues.append("h1 x%d" % p.h1)
                if not p.ld: issues.append("no json-ld")
    return {"status": status, "final": final, "title": t, "tlen": len(t), "dlen": len(d), "canonical": p.canonical, "alternates": p.alternates,
            "og": bool(og), "robots": p.meta.get("robots", ""), "ld": p.ld, "h1": p.h1, "lang": p.lang, "dir": p.dir, "links": p.links,
            "tracker": any("/_q/script.js" in s for s in p.scripts), "off": off_origin, "issues": issues}

t0 = time.time()
s, _, xml = fetch(BASE + "/sitemap.xml")
urls = re.findall(r"<loc>(.*?)</loc>", xml)
print("sitemap: %d urls (status %d)" % (len(urls), s))
# Sitemap <loc> entries are canonical-absolute (https://quantiviq.xyz/...). Crawl each one under the
# BASE actually being verified, otherwise a local run silently checks production and reports its 404s.
urls = [BASE + (urllib.parse.urlparse(u).path or "/") for u in urls]
targets = []
for u in urls + [BASE + e for e in EXTRA]:
    if u not in targets: targets.append(u)
pages = {}
for u in targets:
    st, final, html = fetch(u)
    pages[u] = analyze(u, st, final, html)

# hreflang reciprocity
recip = []
for u, a in list(pages.items()):
    for lang, target in a["alternates"]:
        if lang == "x-default": continue
        # hreflang hrefs are canonical-absolute; resolve them under the BASE being verified.
        target = BASE + (urllib.parse.urlparse(target).path or "/")
        tg = pages.get(target)
        if tg is None:
            st, final, html = fetch(target); tg = pages[target] = analyze(target, st, final, html)
        back = dict(tg["alternates"]).get(lang)
        back_n = BASE + (urllib.parse.urlparse(back).path or "/") if back else None
        if back_n != target: recip.append((u, lang, target, back))
xd = [u for u, a in pages.items() if not a["off"] and a["alternates"] and not any(l == "x-default" for l, _ in a["alternates"])]

# internal links
internal = {}
for u, a in pages.items():
    for h in a["links"]:
        if h.startswith(("#", "mailto:", "tel:", "javascript")) or not h: continue
        full = urllib.parse.urljoin(u, h.split("#")[0])
        if not full.startswith(BASE): continue
        internal.setdefault(full, set()).add(u)
bad_links = {}
for full in sorted(internal):
    if full in pages:
        if pages[full]["status"] != 200 and "does-not-exist" not in full and "no-such-page" not in full: bad_links[full] = pages[full]["status"]
        continue
    st, _, _ = fetch(full)
    if st != 200: bad_links[full] = st

summary = {"base": BASE, "pages": len(pages), "sitemap_urls": len(urls),
           "non200": [(u, a["status"]) for u, a in pages.items() if a["status"] != 200 and not (u.endswith("does-not-exist") or "no-such-page" in u)],
           "titles_over_65": [(u, a["tlen"]) for u, a in pages.items() if a["status"] == 200 and not a["off"] and a["tlen"] > 65],
           "descriptions_out_of_range": [(u, a["dlen"]) for u, a in pages.items() if a["status"] == 200 and not a["off"] and not (70 <= a["dlen"] <= 178)],
           "redirected_off_origin": [(u, a["final"]) for u, a in pages.items() if a["off"]],
           "alternates_without_xdefault": xd, "hreflang_not_reciprocal": recip,
           "no_canonical": [u for u, a in pages.items() if a["status"] == 200 and "noindex" not in a["robots"] and not a["canonical"] and u.startswith(BASE)],
           "no_og_image": [u for u, a in pages.items() if a["status"] == 200 and "noindex" not in a["robots"] and not a["og"] and u.startswith(BASE)],
           "h1_not_one": [(u, a["h1"]) for u, a in pages.items() if a["status"] == 200 and "noindex" not in a["robots"] and a["h1"] != 1],
           "no_jsonld": [u for u, a in pages.items() if a["status"] == 200 and not a["off"] and "noindex" not in a["robots"] and not a["ld"] and u.startswith(BASE)],
           "broken_internal_links": bad_links, "internal_links_checked": len(internal)}

if not FAST:
    from playwright.sync_api import sync_playwright
    browser_pages = {}
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        ctx = b.new_context(viewport={"width": 1366, "height": 900})
        # Neutralise the analytics endpoint WITHOUT a network error: aborting logs "Failed to load
        # resource: net::ERR_FAILED" on every page and buries real console errors. Fulfilling an empty
        # script keeps the tracker tag present, sends nothing to analytics, and logs nothing.
        ctx.route("**/_q/**", lambda route: route.fulfill(status=200, content_type="application/javascript", body=""))
        pg = ctx.new_page()
        # Registered ONCE per page, not per route: add_init_script accumulates across navigations, so
        # registering it inside the loop multiplied every layout shift by the route count (a 0.2 CLS
        # was reported as 14.4 in the Stage 8 run).
        pg.add_init_script("window.__cls=0; new PerformanceObserver((l)=>{for(const e of l.getEntries()) if(!e.hadRecentInput) window.__cls+=e.value;}).observe({type:'layout-shift',buffered:true});")
        for path in [urllib.parse.urlparse(u).path for u in targets]:
            errs = []
            on_console = lambda m: errs.append(m.text[:150]) if m.type == "error" else None
            on_error = lambda e: errs.append("pageerror: " + str(e)[:150])
            pg.on("console", on_console); pg.on("pageerror", on_error)
            try:
                r = pg.goto(BASE + path, wait_until="load", timeout=45000)
                pg.wait_for_timeout(600)
                # CLS is read BEFORE the viewport resizes below: resizing is not user input, so a shift
                # measured after it is responsive reflow, not a layout-stability defect.
                shift = pg.evaluate("window.__cls") if path in INTERACTIVE else None
                over = {}
                for w in (1366, 390):
                    pg.set_viewport_size({"width": w, "height": 900}); pg.wait_for_timeout(150)
                    over[w] = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
                tracker = pg.evaluate("!!document.querySelector('script[src*=\"/_q/script.js\"]')")
                browser_pages[path] = {"status": r.status, "overflow": over, "tracker": tracker, "console_errors": errs[:3], "cls": shift}
            except Exception as e:
                browser_pages[path] = {"error": str(e)[:160]}
            finally:
                pg.remove_listener("console", on_console); pg.remove_listener("pageerror", on_error)
        b.close()
    summary["browser_overflow"] = {p: v["overflow"] for p, v in browser_pages.items() if v.get("overflow") and any(x for x in v["overflow"].values())}
    summary["browser_console_errors"] = {p: v["console_errors"] for p, v in browser_pages.items() if v.get("console_errors")}
    summary["browser_without_tracker"] = [p for p, v in browser_pages.items() if v.get("tracker") is False]
    summary["browser_cls"] = {p: round(v["cls"], 3) for p, v in browser_pages.items() if v.get("cls") is not None}
    summary["browser_errors"] = {p: v["error"] for p, v in browser_pages.items() if "error" in v}

summary["seconds"] = round(time.time() - t0)
json.dump({"summary": summary, "pages": {u: {k: v for k, v in a.items() if k != "links"} for u, a in pages.items()}}, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
S = summary
print("pages checked: %d in %ds" % (S["pages"], S["seconds"]))
for key in ["non200", "titles_over_65", "descriptions_out_of_range", "alternates_without_xdefault", "hreflang_not_reciprocal", "no_canonical", "no_og_image", "h1_not_one", "no_jsonld", "broken_internal_links", "browser_overflow", "browser_console_errors", "browser_without_tracker", "browser_errors"]:
    v = S.get(key)
    if v is None: continue
    if isinstance(v, dict): v = list(v.items())
    print("%-30s %4d  %s" % (key, len(v), json.dumps(v[:6], ensure_ascii=False)[:330]))
print("%-30s      %s" % ("internal links checked", S["internal_links_checked"]))
if "browser_cls" in S: print("%-30s      %s" % ("layout shift (interactive)", json.dumps(S["browser_cls"])))
