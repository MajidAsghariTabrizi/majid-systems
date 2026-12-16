import json, re, sys, urllib.request
from urllib.parse import urlparse
sys.stdout.reconfigure(encoding="utf-8")
res = json.load(open("docs/website-audit/raw/crawl.json", encoding="utf-8"))
sm = re.findall(r"<loc>([^<]+)</loc>", urllib.request.urlopen(urllib.request.Request("https://quantiviq.xyz/sitemap.xml", headers={"User-Agent": "qv-audit"}), timeout=30).read().decode())
smp = {urlparse(u).path for u in sm}
noi = {urlparse(r["url"]).path for r in res if r.get("status") == 200 and r.get("head", {}).get("robots") and "noindex" in r["head"]["robots"]}
ok = {urlparse(r["url"]).path for r in res if r.get("status") == 200}
print("sitemap URLs:", len(sm), "| sitemap entries that are noindex:", len(smp & noi), sorted(p for p in smp & noi)[:6])
print("indexable pages missing from sitemap:", len(ok - noi - smp), sorted(ok - noi - smp)[:14])
print("sitemap entries not 200:", len(smp - ok), sorted(smp - ok)[:8])
print("indexable solution details:", len([p for p in ok - noi if re.match(r"^/en/solutions/[^/]+$", p) and "find" not in p]))
