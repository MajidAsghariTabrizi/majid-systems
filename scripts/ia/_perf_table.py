import json, sys; sys.stdout.reconfigure(encoding="utf-8")
B = json.load(open("scripts/ia/_perf_before.json", encoding="utf-8")); A = json.load(open("scripts/ia/_perf_after.json", encoding="utf-8"))
print("| Route | Desktop LCP before → after (ms) | Desktop 4× CPU before → after | Mobile 4× CPU before → after | CLS before → after |")
print("| --- | ---: | ---: | ---: | ---: |")
for r in ["/en/solutions", "/en/solutions/find", "/en/lab", "/en/system", "/en/insights", "/en/about", "/en"]:
    def g(d, m, k="lcp"):
        v = d.get(m, {}).get(r); return None if v is None else v[k]
    cells = []
    for m in ("desktop", "desktop-4xcpu", "mobile-4xcpu"):
        b, a = g(B, m), g(A, m)
        if b is None: cells.append("n/a (new)") 
        else: cells.append(f"{b} → **{a}** ({(a-b)/b*100:+.0f} %)")
    cb, ca = g(B, "desktop-4xcpu", "cls"), g(A, "desktop-4xcpu", "cls")
    print(f"| {r} | {cells[0]} | {cells[1]} | {cells[2]} | {cb} → {ca} |")
