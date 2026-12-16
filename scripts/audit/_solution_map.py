import sys, re, json, pathlib
sys.stdout.reconfigure(encoding="utf-8")
out = {}
for f in ["entries-a.ts", "entries-b.ts", "entries-c.ts", "entries-d.ts"]:
    t = pathlib.Path("src/content/solutions", f).read_text(encoding="utf-8")
    for m in re.finditer(r"\n\s{2,4}(?:id:\s*|')([a-z0-9-]+)['\"]?\s*:?\s*\{", t):
        pass
    # split on top-level entries: look for id: '<slug>' then the nearest domain and readiness after it
    for m in re.finditer(r"id:\s*'([a-z0-9-]+)'", t):
        tail = t[m.end(): m.end() + 2500]
        dom = re.search(r"domain:\s*'([a-z]+)'", tail)
        rd = re.search(r"readiness:\s*'([a-z]+)'", tail)
        cat = re.search(r"(?:category|group|area):\s*'([a-z-]+)'", tail)
        out[m.group(1)] = ((dom.group(1) if dom else "?") + "/" + (rd.group(1) if rd else "?"))
print(len(out), "solutions")
by = {}
for k, v in out.items(): by.setdefault(v, []).append(k)
for v in sorted(by): print(v, "(%d):" % len(by[v]), " ".join(by[v]))
idx = pathlib.Path("src/content/solutions/index.ts").read_text(encoding="utf-8")
m = re.search(r"export (?:type|interface) SolutionEntry[\s\S]{0,900}", idx)
print("--- SolutionEntry:"); print(m.group(0)[:900] if m else "not found")
pk = json.loads(pathlib.Path("package.json").read_text(encoding="utf-8"))
print("--- test script:", pk["scripts"].get("test"))
