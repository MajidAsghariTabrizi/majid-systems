"""Enrich the crawl with server-rendered <head> facts (no JS executed) and print breakdowns.
Usage: python scripts/audit/enrich_breakdown.py
"""
import sys, json, re, html, io, contextlib, importlib.util
from collections import Counter, defaultdict
from urllib.parse import urlparse
from concurrent.futures import ThreadPoolExecutor
import urllib.request
sys.stdout.reconfigure(encoding="utf-8")
F = "docs/website-audit/raw/crawl.json"
res = json.load(open(F, encoding="utf-8"))
spec = importlib.util.spec_from_file_location("cr", "scripts/audit/crawl_report.py")
cr = importlib.util.module_from_spec(spec)
with contextlib.redirect_stdout(open("docs/website-audit/raw/_report_rerun.log", "w", encoding="utf-8")):
    spec.loader.exec_module(cr)
classify, path = cr.classify, cr.path
def fetch(u):
    try:
        req = urllib.request.Request(u, headers={"User-Agent": "qv-audit/1.0"})
        h = urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "replace")
        head = h.split("</head>")[0]
        canon = re.findall(r'<link[^>]+rel="canonical"[^>]+href="([^"]+)"', head) + re.findall(r'<link[^>]+href="([^"]+)"[^>]+rel="canonical"', head)
        return {"canonical": html.unescape(canon[0]) if canon else None, "hreflang": sorted(set(re.findall(r'<link[^>]+hreflang="([^"]+)"', head, re.I))), "robots": (re.findall(r'<meta[^>]+name="robots"[^>]+content="([^"]+)"', head) or [None])[0], "kb": round(len(h) / 1024)}
    except Exception as e:
        return {"error": str(e)[:80]}
pages = [r for r in res if r.get("status") == 200]
with ThreadPoolExecutor(8) as ex:
    for r, h in zip(pages, ex.map(lambda r: fetch(r["url"]), pages)): r["head"] = h
json.dump(res, open(F, "w", encoding="utf-8"), ensure_ascii=False)
out = []
P = out.append
kind = {path(p["url"]): classify(path(p["url"]))[0] for p in pages}
noi = [p for p in pages if p["head"].get("robots") and "noindex" in p["head"]["robots"]]
P("HEAD fetch errors: %d" % sum(1 for p in pages if p["head"].get("error")))
P("canonical missing: %d | mismatch (path differs from URL): %d" % (sum(1 for p in pages if not p["head"].get("canonical")), sum(1 for p in pages if p["head"].get("canonical") and path(p["head"]["canonical"]) != path(p["url"]))))
P("canonical hosts: %s" % dict(Counter(urlparse(p["head"]["canonical"]).netloc for p in pages if p["head"].get("canonical"))))
P("html KB median: %s" % sorted(p["head"].get("kb", 0) for p in pages)[len(pages) // 2])
P("NOINDEX by type: %s" % dict(Counter(kind[path(p["url"])] for p in noi).most_common()))
P("NOINDEX non-conversion examples: %s" % sorted({re.sub(r"^/(en|fa)", "", path(p["url"])) for p in noi if kind[path(p["url"])] != "Conversion"})[:30])
loc = [p for p in pages if re.match(r"^/(en|fa)(/|$)", path(p["url"])) and p not in noi]
P("INDEXABLE localized pages without hreflang in <head>: %d %s" % (sum(1 for p in loc if not p["head"].get("hreflang")), [path(p["url"]) for p in loc if not p["head"].get("hreflang")][:10]))
P("hreflang sets (sample): %s" % dict(Counter(",".join(p["head"].get("hreflang", [])) for p in pages).most_common(5)))
src = defaultdict(set)
for r in res:
    for l in r.get("links", []):
        h = l.get("href") or ""
        if not h or h.startswith(("#", "mailto:", "tel:", "javascript:")): continue
        from urllib.parse import urljoin
        u = urljoin(r["url"], h); pp = urlparse(u)
        if pp.netloc in ("", "quantiviq.xyz"): src[path(u)].add(path(r["url"]))
nf = sorted((path(r["url"]), sorted(src.get(path(r["url"]), []))) for r in res if r.get("status") == 404)
P("404 TARGETS: %d | by first segment: %s" % (len(nf), dict(Counter(t.split("/")[1] for t, _ in nf).most_common())))
bp = Counter(s for _, ss in nf for s in ss)
P("404 by linking page (top 15): %s" % bp.most_common(15))
P("404 sample targets: %s" % [t for t, _ in nf[:12]])
P("FAILED REQUESTS: %s" % [(path(p["url"]), [x for x in p.get("failed", []) + p.get("bad", []) if "_q/" not in x][:3]) for p in pages if [x for x in p.get("failed", []) + p.get("bad", []) if "_q/" not in x]])
P("NO OG IMAGE: %s" % [path(p["url"]) for p in pages if not p.get("og", {}).get("image")][:12])
P("NO ANALYTICS SCRIPT: %s" % [path(p["url"]) for p in pages if p.get("analytics") is False])
P("NO JSON-LD: %s" % [path(p["url"]) for p in pages if not p.get("jsonld")])
tl = Counter(len(p["title"]) // 10 * 10 for p in pages)
P("TITLE length histogram (bins of 10): %s | longest: %s" % (dict(sorted(tl.items())), [(path(p["url"]), len(p["title"])) for p in sorted(pages, key=lambda p: -len(p["title"]))[:4]]))
P("DESC out of range: %s" % [(path(p["url"]), len(p["desc"])) for p in pages if p.get("desc") and not 70 <= len(p["desc"]) <= 178][:10])
P("OTHER pages: %s" % [path(p["url"]) for p in pages if kind[path(p["url"])] == "Other"])
P("THIN non-conversion: %s" % [(path(p["url"]), p["words"]) for p in pages if p["words"] < 120 and kind[path(p["url"])] != "Conversion"])
P("PERF outliers: %s" % [(path(p["url"]), p["perf"].get("lcp"), p["perf"].get("cls"), p["perf"].get("ttfb")) for p in pages if p["perf"].get("lcp", 0) > 2500 or p["perf"].get("cls", 0) > 0.1])
P("WORDS by type (median): %s" % {k: sorted(p["words"] for p in pages if kind[path(p["url"])] == k)[sum(1 for q in pages if kind[path(q["url"])] == k) // 2] for k in set(kind.values())})
P("METRIC-LIKE pages: %s" % [path(p["url"]) for p in pages if p.get("nums")])
KEY = ["/en", "/fa", "/en/solutions", "/fa/solutions", "/en/services", "/en/method", "/en/system", "/en/about", "/fa/about", "/en/leadership", "/en/contact", "/fa/contact", "/en/proof", "/en/work", "/en/work/phoenix", "/en/insights", "/fa/insights", "/en/explore", "/en/mind", "/en/profile", "/en/resume", "/en/lab", "/en/engineering", "/en/open-source", "/en/notes", "/en/solutions/quote-desk", "/fa/solutions/quote-desk", "/en/solutions/quote-desk/request", "/legal/privacy"]
P("=== KEY PAGES ===")
for p in pages:
    if path(p["url"]) in KEY:
        c = cr.ctas(p)
        P("%s | h1=%s | title=%s (%d) | desc=%s | ctas=%s | words=%d | robots=%s | view375 h1=%s" % (path(p["url"]), " ¦ ".join(p.get("h1", []))[:90], (p.get("title") or "")[:80], len(p.get("title") or ""), (p.get("desc") or "")[:90], c, p["words"], p["head"].get("robots"), p.get("views", {}).get("375", {}).get("hh")))
print("\n".join(out))
