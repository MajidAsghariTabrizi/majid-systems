import sys, re
sys.stdout.reconfigure(encoding="utf-8")
REPO = r"D:\PycharmProjects\github-work\majid-systems\src\app\design-system"
for f in ("base.css", "components.css", "home.css", "migration.css"):
    p = REPO + "\\" + f
    raw = open(p, "rb").read(); nl = "\r\n" if b"\r\n" in raw else "\n"
    L = raw.decode("utf-8").split(nl); out = []; n_removed = 0
    for line in L:
        s = line.strip()
        if s == "text-transform: uppercase;":
            n_removed += 1; continue
        if "text-transform: uppercase;" in line and "text-transform: none" not in line:
            line = line.replace(" text-transform: uppercase;", ""); n_removed += 1
        out.append(line)
    open(p, "wb").write(nl.join(out).encode("utf-8"))
    print(f, "removed", n_removed)
