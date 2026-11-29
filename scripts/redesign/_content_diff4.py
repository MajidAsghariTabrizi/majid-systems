import json, sys, difflib
sys.stdout.reconfigure(encoding="utf-8")
base = json.load(open("docs/redesign/CONTENT_BASELINE.json", encoding="utf-8"))["routes"]
now = {r["route"]: r for r in json.load(open("captures-redesign/redesign/results.json", encoding="utf-8")) if r.get("content")}
for route in ("/fa", "/en"):
    a = base[route]["controls"]; n = now[route]["content"].get("controls")
    print("==", route, "count", len(a), len(n))
    for i, (x, y) in enumerate(zip(a, n)):
        if x != y:
            print("   #%d baseline %s\n   #%d now      %s" % (i, json.dumps(x, ensure_ascii=False)[:260], i, json.dumps(y, ensure_ascii=False)[:260]))
    if len(a) != len(n):
        print("   extra baseline:", json.dumps(a[len(n):], ensure_ascii=False)[:300]); print("   extra now:", json.dumps(n[len(a):], ensure_ascii=False)[:300])
    ib, inw = base[route].get("ids"), now[route]["content"].get("ids")
    if ib != inw:
        print("   ids only baseline:", [i for i in (ib or []) if i not in (inw or [])][:10], "only now:", [i for i in (inw or []) if i not in (ib or [])][:10])
