p = r"D:\PycharmProjects\github-work\majid-systems\src\app\design-system\home.css"
raw = open(p, "rb").read(); nl = "\r\n" if b"\r\n" in raw else "\n"
L = raw.decode("utf-8").split(nl)
assert L[65].strip() == "letter-spacing: var(--ls-micro);", L[65]
L.insert(66, "  text-transform: uppercase; /* the homepage eyebrows were already uppercase before the redesign */")
if not L[67].rstrip().endswith(";"):
    L[67] = L[67].rstrip() + ";"
fa = [i for i, s in enumerate(L) if s.startswith('[lang="fa"] .lo-eyebrow {')]
assert len(fa) == 1, fa
L[fa[0]] = L[fa[0]].replace("letter-spacing: 0;", "letter-spacing: 0; text-transform: none;")
open(p, "wb").write(nl.join(L).encode("utf-8"))
print("ok", L[64:69], L[fa[0]][:90])
