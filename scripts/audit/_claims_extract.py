import json, re, sys
from urllib.parse import urlparse
sys.stdout.reconfigure(encoding="utf-8")
res = json.load(open("docs/website-audit/raw/crawl.json", encoding="utf-8"))
P = {urlparse(r["url"]).path: r for r in res if r.get("status") == 200}
for k in ["/work/phoenix", "/work/smart-trader", "/work/free-best-router", "/work/universal-engineering-agent", "/resume", "/profile"]:
    r = P.get(k)
    if not r: print("MISSING", k); continue
    print("\n### %s | title=%s | w=%d | robots=%s\nH2: %s\nTEXT: %s" % (k, (r.get("title") or "")[:70], r["words"], (r.get("head") or {}).get("robots"), " | ".join(h["t"][:40] for h in r.get("outline", []) if h["l"] == 2)[:520], r.get("start", "")[:620]))
    if r.get("nums"): print("NUMS:", [x.strip()[:140] for x in r["nums"][:8]])
j = P.get("/journey", {})
print("\n### /journey NUMS:", [x.strip()[:140] for x in j.get("nums", [])[:10]])
