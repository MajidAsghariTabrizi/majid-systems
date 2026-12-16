"""Check OUTBOUND reference links discovered by the crawl (read-only; HEAD then GET).
Usage: python scripts/audit/external_links.py
"""
import sys, json, urllib.request, urllib.error
from urllib.parse import urlparse, urljoin
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
sys.stdout.reconfigure(encoding="utf-8")
res = json.load(open("docs/website-audit/raw/crawl.json", encoding="utf-8"))
ext = {}
for r in res:
    for l in r.get("links", []):
        h = l.get("href") or ""
        if not h or h.startswith(("#", "mailto:", "tel:", "javascript:")): continue
        u = urljoin(r["url"], h); p = urlparse(u)
        if p.scheme not in ("http", "https") or p.netloc == "quantiviq.xyz": continue
        ext.setdefault(u.split("#")[0], set()).add(urlparse(r["url"]).path)
def check(u):
    err = ""
    for method in ("HEAD", "GET"):
        try:
            req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0 (compatible; qv-audit/1.0)"}, method=method)
            resp = urllib.request.urlopen(req, timeout=15)
            return u, resp.status
        except urllib.error.HTTPError as e:
            if e.code in (403, 405, 429) and method == "HEAD": continue
            return u, e.code
        except Exception as e:
            err = type(e).__name__
    return u, "ERR " + err
with ThreadPoolExecutor(12) as ex:
    out = list(ex.map(check, sorted(ext)))
cls = Counter(("ok" if s == 200 else "broken" if s in (404, 410) else "blocked-or-unknown" if isinstance(s, int) else "error") for _, s in out)
print("unique external links:", len(ext), "| from pages:", len({p for v in ext.values() for p in v}), "|", dict(cls))
print("by host (top 12):", Counter(urlparse(u).netloc for u in ext).most_common(12))
for u, s in out:
    if s in (404, 410): print("BROKEN", s, u, "<-", sorted(ext[u])[:2])
for u, s in out:
    if not isinstance(s, int): print("ERROR", s, u[:100])
json.dump([{"url": u, "status": s, "from": sorted(ext[u])} for u, s in out], open("docs/website-audit/raw/external-links.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
