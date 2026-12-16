import sys, re, urllib.request, urllib.error, pathlib
sys.stdout.reconfigure(encoding="utf-8")
u = "https://quantiviq.xyz/en/this-page-does-not-exist-audit"
req = urllib.request.Request(u, headers={"User-Agent": "qv-audit"})
try:
    r = urllib.request.urlopen(req, timeout=30); s, h = r.status, r.read().decode("utf-8", "replace")
except urllib.error.HTTPError as e:
    s, h = e.code, e.read().decode("utf-8", "replace")
print("404 probe:", s, "| final:", r.geturl() if s == 200 else u, "| title:", re.findall(r"<title>([^<]+)</title>", h)[:1], "| h1:", [re.sub(r"<[^>]+>", "", x).strip()[:80] for x in re.findall(r"<h1[^>]*>(.*?)</h1>", h, re.S)[:1]], "| robots:", re.findall(r'name="robots"[^>]*content="([^"]+)"', h)[:1])
doc = pathlib.Path("docs/ia/ANALYTICS_EVENT_CONTRACT.md").read_text(encoding="utf-8")
ev = sorted(set(re.findall(r"\x60([a-z]+(?:_[a-z0-9]+)+)\x60", doc)))
print("contract events (%d):" % len(ev), " · ".join(ev))
src = []
for f in pathlib.Path("src").rglob("*.ts*"):
    if "analytics" in f.name.lower() or "qevent" in f.name.lower() or "track" in f.name.lower():
        t = f.read_text(encoding="utf-8")
        src.append((f.as_posix(), sorted(set(re.findall(r"'([a-z]+(?:_[a-z0-9]+)+)'", t)))))
for f, e in src: print(f, "(%d):" % len(e), " · ".join(e)[:900])
if not src:
    hits = [f.as_posix() for f in pathlib.Path("src").rglob("*.ts*") if "data-q-event" in f.read_text(encoding="utf-8")][:6]
    print("no analytics-named file; files using data-q-event:", hits)
