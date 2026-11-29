import json, sys
sys.stdout.reconfigure(encoding="utf-8")
base = json.load(open("docs/redesign/CONTENT_BASELINE.json", encoding="utf-8"))["routes"]
now = {r["route"]: r for r in json.load(open("captures-redesign/redesign/results.json", encoding="utf-8")) if r.get("content")}
for route in ("/resume", "/open-source"):
    b, c = base[route], now[route]["content"]
    print("==", route)
    print(" keys:", list(b.keys()))
    for k in b:
        if k != "status" and b[k] != c.get(k) and k not in ("body", "mainSha256", "mainAllSha256"):
            print("  ", k, ":", json.dumps(b[k], ensure_ascii=False)[:300], "->", json.dumps(c.get(k), ensure_ascii=False)[:300])
