#!/usr/bin/env python3
"""Print compact views of a reference audit JSON. Usage: _inspect_audit.py <file> <section> [n]"""
import json
import sys

path = sys.argv[1]
section = sys.argv[2] if len(sys.argv) > 2 else "keys"
n = int(sys.argv[3]) if len(sys.argv) > 3 else 40
with open(path, encoding="utf-8") as fh:
    data = json.load(fh)


def short(v, lim=240):
    s = json.dumps(v, ensure_ascii=False)
    return s if len(s) <= lim else s[:lim] + "…"


dom = data.get("dom") or {}
if section == "keys":
    print("TOP:", list(data.keys()))
    print("DOM:", list(dom.keys()))
    for k in data:
        if k not in ("dom", "network", "walk", "console", "hover", "shots", "fps"):
            print(k, "=", short(data[k], 300))
    print("shots:", short(data.get("shots"), 600))
    print("console:", short(data.get("console"), 900))
elif section == "basic":
    for k in ["url", "title", "lang", "dir", "viewportMeta", "generator", "docSize", "inner", "frameworkHints", "root", "bodyTextProbe", "selection", "fonts", "counts", "animCount", "transformed", "timing"]:
        print(k, "=", short(dom.get(k), 700))
elif section == "css":
    css = dom.get("css") or {}
    for k, v in css.items():
        if k == "vars":
            print("vars (%d):" % len(v))
            for kk, vv in list(v.items())[:n]:
                print("   ", kk, "=", vv.get("v"), "  <", vv.get("ctx", "")[:44], ">")
        else:
            print(k, "=", short(v, 2400))
elif section == "headings":
    for h in (dom.get("headings") or [])[:n]:
        print(h["tag"], "|", h["text"][:int(n)])
        print("    font=%s size=%s weight=%s lh=%s ls=%s transform=%s align=%s measure=%spx" % (h["font"][:60], h["size"], h["weight"], h["lh"], h["ls"], h["transform"], h["align"], h["measure"]))
        print("    rect=%s color=%s bg=%s" % (h["rect"], h["color"], h["bg"]))
elif section == "census":
    for c in (dom.get("textCensus") or [])[:n]:
        print("n=%-4d w[min/med/max]=%s/%s/%s  %s" % (c["n"], c["wMin"], c["wMed"], c["wMax"], c["key"]))
        print("      sample:", c["sample"][:90])
elif section == "blocks":
    for b in (dom.get("blocks") or [])[:n]:
        print("%-7s rect=%-24s content=%s pos=%s" % (b["tag"], b["rect"], b["contentBox"], b["position"]))
        print("         bg=%s bgi=%s radius=%s cls=%s" % (b["bg"], b["bgImage"], b["radius"], b["cls"][:60]))
        print("         text:", b["text"][:88])
elif section == "header":
    h = dom.get("header")
    if h:
        print("rect", h["rect"], "bg", h["bg"], "bgi", h["bgImage"], "pos", h["position"], "backdrop", h["backdrop"], "border", h["border"], "z", h["z"])
        for a in h["links"]:
            print("  LINK", a["rect"], a["size"], a["weight"], a["ls"], a["color"], "|", a["text"], "|", a["font"][:40], "|", a["href"][-50:])
        for b in h["buttons"]:
            print("  BTN", b["rect"], b.get("aria"), b.get("expanded"), "|", b["text"])
    f = dom.get("footer")
    if f:
        print("FOOTER rect", f["rect"], "bg", f["bg"], "bgi", f["bgImage"], "pos", f["position"])
        for a in f["links"][:n]:
            print("  LINK", a["rect"], a["size"], a["weight"], a["color"], "|", a["text"], "|", a["href"][-46:])
        for b in f["buttons"]:
            print("  BTN", b["rect"], b.get("aria"), "|", b["text"])
elif section == "buttons":
    for b in (dom.get("buttons") or [])[:n]:
        print("%s %sx%s @%s,%s | %s" % (b["tag"], b["w"], b["h"], b["x"], b["y"], b["text"]))
        print("    bg=%s bgi=%s color=%s border=%s radius=%s pad=%s" % (b["bg"], b["bgImage"], b["color"], b["border"], b["radius"], b["pad"]))
        print("    font=%s size=%s weight=%s ls=%s shadow=%s" % (b["font"][:44], b["size"], b["weight"], b["ls"], b["shadow"]))
elif section == "media":
    for m in (dom.get("media") or [])[:n]:
        print(m["tag"], m["rect"], "buffer=%s" % m["buffer"], "natural=%s" % m["natural"], "opacity=%s" % m["opacity"])
        print("    attrs:", short(m["attrs"], 420))
        print("    src:", (m["src"] or "")[-120:])
        if m.get("gl"):
            print("    GL:", short(m["gl"], 520))
elif section == "animations":
    for a in (dom.get("animations") or [])[:n]:
        print(short(a, 330))
elif section == "pinned":
    for p in (dom.get("pinned") or [])[:n]:
        print(short(p, 300))
elif section == "reveal":
    print("reveal candidates:", len(dom.get("reveal") or []))
    for p in (dom.get("reveal") or [])[:n]:
        print(short(p, 220))
elif section == "shaders":
    a = dom.get("audit") or {}
    print("programs", a.get("programs"), "textures", a.get("textures"), "shaders", len(a.get("shaders") or []), "draws", short(a.get("draws"), 400))
    for s in (a.get("shaders") or [])[:n]:
        print("--- %s %s lines=%s chars=%s version=%s" % (s["gl"], s["stage"], s["lines"], s["chars"], s["version"]))
        print("    keywords:", short(s["keywords"], 420))
        print("    uniforms:", short(s["uniforms"], 520))
        print("    functions:", short(s["functions"], 520))
elif section == "network":
    net = data.get("network") or []
    import collections
    by = collections.Counter()
    size = collections.Counter()
    for r in net:
        ext = (r["url"].split("?")[0].rsplit(".", 1)[-1].lower() if "." in r["url"].split("?")[0].rsplit("/", 1)[-1] else r["type"])
        by[ext] += 1
    print("total responses:", len(net), dict(by.most_common(24)))
    for r in net[:n]:
        print(r["status"], r["type"], (r["mime"] or "")[:28], r["len"], r["url"][-150:])
elif section == "resources":
    res = dom.get("resources") or []
    tot = sum((r["xfer"] or 0) for r in res)
    dec = sum((r["dec"] or 0) for r in res)
    print("resources:", len(res), "transfer bytes:", tot, "decoded bytes:", dec)
    big = sorted(res, key=lambda r: -(r["dec"] or 0))
    for r in big[:n]:
        print("%9s xfer %9s dec %6s ms  %s  %s" % (r["xfer"], r["dec"], r["ms"], r["type"], r["name"][-140:]))
elif section == "walk":
    for w in (data.get("walk") or [])[:n]:
        print("y=%-6s max=%-6s faded=%-3s header=%s" % (w.get("y"), w.get("max"), w.get("faded"), short(w.get("header"), 200)))
        for it in (w.get("items") or [])[:8]:
            print("      ", it)
elif section == "hover":
    for h in (data.get("hover") or [])[:n]:
        print(short(h, 520))
elif section == "links":
    for l in (dom.get("links") or [])[:n]:
        print(l["where"], "|", l["text"][:40], "|", l["href"].replace("https://darkwoods.ai", "")[:80], "|", l["target"])
elif section == "perf":
    print("perf:", short(dom.get("perf"), 600))
    print("timing:", short(dom.get("timing"), 300))
    print("fps:", short(data.get("fps"), 400))
elif section == "raw":
    print(short(dom.get(section), 100000))
