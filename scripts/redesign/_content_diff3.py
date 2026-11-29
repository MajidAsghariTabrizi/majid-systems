import json, sys
sys.stdout.reconfigure(encoding="utf-8")
base = json.load(open("docs/redesign/CONTENT_BASELINE.json", encoding="utf-8"))["routes"]
now = {r["route"]: r for r in json.load(open("captures-redesign/redesign/results.json", encoding="utf-8")) if r.get("content")}
for route in ("/en", "/fa", "/profile", "/work"):
    b, c = base[route], now[route]["content"]
    a = b["controls"]; n = c.get("controls")
    sa = json.dumps(a, ensure_ascii=False); sn = json.dumps(n, ensure_ascii=False)
    print("==", route, "controls baseline:", sa[:700]); print("   controls now:", sn[:700])
for route in ("/en",):
    print("ids baseline:", json.dumps(base[route].get("ids"))[:300]); print("ids now:", json.dumps(now[route]["content"].get("ids"))[:300])
