"""Internal link audit: crawl every public route on --base, collect internal hrefs, resolve each, report broken/redirected.
Usage: python scripts/ia/link_audit.py --base http://127.0.0.1:4312 --routes docs/ia/routes.json --out captures-ia/link_audit_before.json"""
import sys, json, argparse, re
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urljoin, urlparse
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument("--base", required=True); ap.add_argument("--routes", required=True); ap.add_argument("--out", required=True)
a = ap.parse_args()
routes = json.load(open(a.routes, encoding="utf-8"))
routes = routes["routes"] if isinstance(routes, dict) else routes
hrefs = {}  # href -> set(source routes)
def crawl(path):
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        pg = b.new_context(viewport={"width": 1440, "height": 900}).new_page()
        try:
            resp = pg.goto(a.base + path, wait_until="load", timeout=120000)
            pg.wait_for_timeout(400)
            status = resp.status if resp else None
            links = pg.evaluate("() => Array.from(document.querySelectorAll('a[href]')).map(a => a.getAttribute('href'))")
        except Exception as e:
            status, links = "ERR " + str(e)[:80], []
        b.close()
        return path, status, links
with ThreadPoolExecutor(max_workers=6) as ex:
    for path, status, links in ex.map(crawl, routes):
        if status != 200: print("ROUTE", path, status)
        for h in links:
            if not h or h.startswith(("#", "mailto:", "tel:", "javascript:")): continue
            u = urlparse(h)
            if u.netloc and (a.base not in h): continue  # external
            hrefs.setdefault(h.split("#")[0], set()).add(path)
def check(h):
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        pg = b.new_context(viewport={"width": 1440, "height": 900}).new_page()
        try:
            r = pg.goto(a.base + h if h.startswith("/") else h, wait_until="domcontentloaded", timeout=60000)
            res = (r.status if r else None, pg.url.replace(a.base, ""))
        except Exception as e:
            res = ("ERR", str(e)[:80])
        b.close(); return h, res
broken, redirected = [], []
with ThreadPoolExecutor(max_workers=6) as ex:
    for h, (st, final) in ex.map(check, sorted(hrefs)):
        if st != 200: broken.append({"href": h, "status": st, "final": final, "from": sorted(hrefs[h])[:4]})
        elif final.split("?")[0] != h.split("?")[0]: redirected.append({"href": h, "final": final, "from": sorted(hrefs[h])[:4]})
json.dump({"routes": len(routes), "unique_internal_hrefs": len(hrefs), "broken": broken, "redirected": redirected}, open(a.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("routes", len(routes), "| unique internal hrefs", len(hrefs), "| broken", len(broken), "| redirected", len(redirected))
for b_ in broken[:25]: print("  BROKEN", b_["status"], b_["href"], "<-", b_["from"][:2])
for r_ in redirected[:12]: print("  REDIR", r_["href"], "->", r_["final"], "<-", r_["from"][:1])
