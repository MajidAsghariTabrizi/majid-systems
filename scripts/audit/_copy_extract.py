import json, re, sys
from urllib.parse import urlparse
sys.stdout.reconfigure(encoding="utf-8")
res = json.load(open("docs/website-audit/raw/crawl.json", encoding="utf-8"))
P = {urlparse(r["url"]).path: r for r in res if r.get("status") == 200}
print("=== ARTICLES (en) ===")
for k in sorted(P):
    if re.match(r"^/en/insights/[^/]+$", k) and k not in ("/en/insights/author",):
        r = P[k]; print(k.replace("/en/insights/", ""), "|", (r.get("title") or "")[:70], "| w=%d | metrics=%d | outline h2=%d" % (r["words"], len(r.get("nums", [])), sum(1 for h in r.get("outline", []) if h["l"] == 2)))
print("=== TOPIC/OTHER under insights ===")
for k in sorted(P):
    if k.startswith("/en/insights/") and not re.match(r"^/en/insights/[^/]+$", k): print(k, "|", (P[k].get("title") or "")[:60], "| w=%d" % P[k]["words"])
print("=== COPY (first 380 chars of main) ===")
for k in ["/en", "/fa", "/en/solutions", "/en/services", "/en/method", "/en/system", "/en/about", "/en/leadership", "/en/profile", "/en/resume", "/en/contact", "/en/proof", "/en/work", "/en/insights", "/en/explore", "/en/mind", "/en/lab", "/en/engineering", "/en/open-source", "/en/notes", "/en/solutions/quote-desk"]:
    r = P.get(k)
    if r: print("\n[%s] h1=%s\n%s" % (k, " ¦ ".join(r.get("h1", []))[:100], r.get("start", "")[:380]))
print("\n=== SOLUTION READINESS / STATUS words on a detail page (h2 list) ===")
r = P["/en/solutions/quote-desk"]; print([h["t"][:40] for h in r.get("outline", [])][:22])
print("=== metric-like statements (en pages, 2 each) ===")
for k in sorted(P):
    if k.startswith("/en/") and P[k].get("nums") and "solutions/" not in k:
        print(k, "|", [n.strip()[:110] for n in P[k]["nums"][:2]])
