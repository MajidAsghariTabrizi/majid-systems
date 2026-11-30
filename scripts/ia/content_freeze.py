"""Content-freeze check: every content string literal present at the baseline commit must still exist in the tree.
Relocation is allowed, deletion is not. Usage: python scripts/ia/content_freeze.py --base 690478f"""
import re, subprocess, sys, argparse
sys.stdout.reconfigure(encoding="utf-8")
ap = argparse.ArgumentParser(); ap.add_argument("--base", default="690478f"); ap.add_argument("--min", type=int, default=24)
a = ap.parse_args()
BT = chr(96)
def git(*args):
    return subprocess.run(["git", *args], capture_output=True, text=True, encoding="utf-8").stdout
files = git("ls-tree", "-r", "--name-only", a.base, "src/content").split()
STR = re.compile(r"'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\"|" + BT + r"((?:[^\x60\\$]|\\.|\$\{[^}]*\})*)" + BT)
def norm(t):
    t = t.replace(chr(0x200c), "").replace("\\n", "\n").replace("\\'", "'").replace('\\"', '"').replace("\\u200c", "")
    return re.sub(r"\s+", " ", t).strip()
def literals(text):
    out = set()
    for m in STR.finditer(text):
        s = next(g for g in m.groups() if g is not None)
        if len(s) >= a.min and re.search(r"[A-Za-z\u0600-\u06FF]{4}", s) and not s.strip().startswith(("src/", "@/")):
            out.add(norm(s))
    return out
cur = {}
for f in git("ls-files", "src").split() + git("ls-files", "--others", "--exclude-standard", "src").split():
    try: cur[f] = open(f, encoding="utf-8").read()
    except Exception: pass
corpus_n = norm("\n".join(cur.values()))
missing = []; total = 0
for f in files:
    if not f.endswith((".ts", ".tsx")): continue
    for s in literals(git("show", f"{a.base}:{f}")):
        total += 1
        if s in corpus_n: continue
        missing.append((f, s))
print(f"baseline strings checked: {total}  missing after refactor: {len(missing)}")
for f, s in missing: print(f"  MISSING [{f}] {s[:120]!r}")
