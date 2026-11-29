import json, difflib, sys, collections
sys.stdout.reconfigure(encoding="utf-8")
base = json.load(open("docs/redesign/CONTENT_BASELINE.json", encoding="utf-8"))["routes"]
now = {r["route"]: r for r in json.load(open("captures-redesign/redesign/results.json", encoding="utf-8")) if r.get("content")}
cat = collections.Counter(); samples = collections.defaultdict(list); fields = collections.Counter()
def words(s): return s.split()
def classify(route, a, b, tag_prefix=""):
    wa, wb = words(a), words(b)
    sm = difflib.SequenceMatcher(None, wa, wb, autojunk=False)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal": continue
        A, B = " ".join(wa[i1:i2]), " ".join(wb[j1:j2])
        if A.upper() == B.upper(): kind = "case"
        elif tag == "insert": kind = "insert"
        elif tag == "delete": kind = "delete"
        elif A.replace(" ", "") == B.replace(" ", ""): kind = "space"
        else: kind = "replace"
        cat[tag_prefix + kind] += 1
        key = tag_prefix + kind
        if len(samples[key]) < 5: samples[key].append((route, A[:60], B[:60]))
for route, rec in base.items():
    c = now.get(route, {}).get("content", {})
    for k in rec:
        if k != "status" and c.get(k) != rec[k]: fields[k] += 1
    if isinstance(rec.get("body"), str) and isinstance(c.get("body"), str) and rec["body"] != c["body"]:
        classify(route, " ".join(rec["body"].split()), " ".join(c["body"].split()))
    for k in ("header", "footer"):
        if isinstance(rec.get(k), str) and isinstance(c.get(k), str) and rec[k] != c[k]:
            classify(route, " ".join(rec[k].split()), " ".join(c[k].split()), k + "-")
print("fields:", dict(fields))
print("diff kinds:", dict(cat))
for k, v in samples.items():
    print("--", k)
    for s in v: print("   ", s)
