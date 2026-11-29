#!/usr/bin/env python3
"""Generate ROUTE_INVENTORY.md (+ route-groups.json) from the prerendered route list and capture results.
Usage: _route_inventory.py <phase> [<phase2> ...]   (reads captures-redesign/<phase>/results.json)"""
import collections
import json
import os
import re
import sys

sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
routes = json.load(open(os.path.join(ROOT, "docs", "redesign", "routes.json"), encoding="utf-8"))
allr = json.load(open(os.path.join(ROOT, "docs", "redesign", "_prerender-routes.json"), encoding="utf-8"))

TEMPLATES = [
    ("home", r"^/(en|fa)$", "[locale]/page.tsx"),
    ("about", r"^/(en|fa)/about$", "[locale]/about/page.tsx"),
    ("contact", r"^/(en|fa)/contact$", "[locale]/contact/page.tsx"),
    ("explore", r"^/(en|fa)/explore$", "[locale]/explore/page.tsx"),
    ("insights-index", r"^/(en|fa)/insights$", "[locale]/insights/page.tsx"),
    ("insights-books", r"^/(en|fa)/insights/books$", "[locale]/insights/books/page.tsx"),
    ("book-detail", r"^/(en|fa)/insights/books/[^/]+$", "[locale]/insights/books/[slug]/page.tsx"),
    ("insights-topic", r"^/(en|fa)/insights/topics/[^/]+$", "[locale]/insights/topics/[topic]/page.tsx"),
    ("insights-author", r"^/(en|fa)/insights/author$", "[locale]/insights/author/page.tsx"),
    ("insights-methodology", r"^/(en|fa)/insights/methodology$", "[locale]/insights/methodology/page.tsx"),
    ("insights-stack", r"^/(en|fa)/insights/enterprise-ai-stack$", "[locale]/insights/enterprise-ai-stack/page.tsx"),
    ("insight-article", r"^/(en|fa)/insights/[^/]+$", "[locale]/insights/[slug]/page.tsx"),
    ("lab", r"^/(en|fa)/lab$", "[locale]/lab/page.tsx"),
    ("leadership", r"^/(en|fa)/leadership$", "[locale]/leadership/page.tsx"),
    ("method", r"^/(en|fa)/method$", "[locale]/method/page.tsx"),
    ("mind", r"^/(en|fa)/mind$", "[locale]/mind/page.tsx"),
    ("simulator", r"^/(en|fa)/mind/flows$", "[locale]/mind/flows/page.tsx"),
    ("privacy", r"^/(en|fa)/privacy$", "[locale]/privacy/page.tsx"),
    ("proof", r"^/(en|fa)/proof$", "[locale]/proof/page.tsx"),
    ("services", r"^/(en|fa)/services$", "[locale]/services/page.tsx"),
    ("solutions-index", r"^/(en|fa)/solutions$", "[locale]/solutions/page.tsx"),
    ("solution-finder", r"^/(en|fa)/solutions/find$", "[locale]/solutions/find/page.tsx"),
    ("solution-detail", r"^/(en|fa)/solutions/[^/]+$", "[locale]/solutions/[slug]/page.tsx"),
    ("system", r"^/(en|fa)/system$", "[locale]/system/page.tsx"),
    ("journey", r"^/journey$", "(shared)/journey/page.tsx"),
    ("notes-index", r"^/notes$", "(shared)/notes/page.tsx"),
    ("note-detail", r"^/notes/[^/]+$", "(shared)/notes/[slug]/page.tsx"),
    ("open-source", r"^/open-source$", "(shared)/open-source/page.tsx"),
    ("profile", r"^/profile$", "(shared)/profile/page.tsx"),
    ("resume", r"^/resume$", "(shared)/resume/page.tsx"),
    ("work-index", r"^/work$", "(shared)/work/page.tsx"),
    ("work-detail", r"^/work/[^/]+$", "(shared)/work/[slug]/page.tsx"),
    ("engineering", r"^/engineering$", "(shared)/engineering/page.tsx"),
    ("admin-requests", r"^/admin/requests$", "(shared)/admin/requests/page.tsx"),
    ("meet-majid", r"^/meet-majid$", "(exec)/meet-majid/page.tsx"),
]


def template_of(route):
    for name, rx, src in TEMPLATES:
        if re.match(rx, route):
            return name, src
    return "unmapped", "?"


def main():
    phases = sys.argv[1:] or ["before"]
    groups = collections.OrderedDict()
    for name, _, src in TEMPLATES:
        groups[name] = {"src": src, "en": [], "fa": [], "shared": []}
    unmapped = []
    for r in routes:
        name, src = template_of(r)
        if name == "unmapped":
            unmapped.append(r)
            continue
        m = re.match(r"^/(en|fa)(/|$)", r)
        key = m.group(1) if m else "shared"
        groups[name][key].append(r)
    res = {}
    for ph in phases:
        p = os.path.join(ROOT, "captures-redesign", ph, "results.json")
        if os.path.exists(p):
            res[ph] = json.load(open(p, encoding="utf-8"))
    by_route = {ph: {r["route"]: r for r in d} for ph, d in res.items()}

    def cell(ph, rs):
        d = by_route.get(ph)
        if not d:
            return "not captured"
        n = ok = 0
        fail = over = onlight = checked = 0
        for r in rs:
            rec = next((v for v in d.values() if v["route"] == r and v["viewport"] == [1440, 900]), None)
            if not rec:
                continue
            n += 1
            if rec.get("status") == 200 and not rec.get("error") and not [f for f in rec.get("failedRequests", []) if "?_rsc=" not in f]:
                ok += 1
            c = rec.get("checks") or {}
            fail += c.get("contrast", {}).get("fails", 0)
            over += 1 if (c.get("overflowX") or 0) > 0 else 0
            onlight += c.get("contrast", {}).get("onLight", 0)
            checked += c.get("contrast", {}).get("checked", 0)
        return "%d/%d ok, ovf %d, contrast-fail %d, text-on-light %d%%" % (ok, n, over, fail, round(100 * onlight / checked) if checked else 0)

    n_en = sum(1 for r in routes if re.match(r"^/en(/|$)", r))
    n_fa = sum(1 for r in routes if re.match(r"^/fa(/|$)", r))
    n_sh = len(routes) - n_en - n_fa
    lines = ["# Route inventory", "",
             "Generated by scripts/redesign/_route_inventory.py from the production build's prerender manifest",
             "(commit af1eefe) and the automated captures in captures-redesign/<phase>/. Re-run after the redesign.", "",
             "Public HTML pages: **%d** (EN %d, FA %d, shared/unlocalized %d). Non-HTML and API routes are listed at the end." % (len(routes), n_en, n_fa, n_sh), "",
             "Every public page must be reachable, free of horizontal overflow, free of console errors, rendered by one design",
             "system, and checked in both locales wherever a locale pair exists.", ""]
    for ph in phases:
        lines.append("Coverage column **%s**: pages loaded without error / pages in group; ovf = pages with horizontal overflow;" % ph)
    lines += ["contrast-fail = text nodes below their WCAG ratio; text-on-light = share of text nodes sitting on a light background",
              "(1440 viewport; the 390 capture is in results.json).", "",
              "| # | Template | Source | EN | FA | Shared | Example | " + " | ".join("Coverage (%s)" % p for p in phases) + " |",
              "| --- | --- | --- | ---: | ---: | ---: | --- | " + " | ".join("---" for _ in phases) + " |"]
    total = collections.Counter()
    for i, (name, g) in enumerate(groups.items(), 1):
        rs = g["en"] + g["fa"] + g["shared"]
        if not rs:
            continue
        total.update({"en": len(g["en"]), "fa": len(g["fa"]), "shared": len(g["shared"]), "n": len(rs)})
        ex = (g["en"] or g["shared"])[0]
        lines.append("| %d | %s | %s | %d | %d | %d | %s | %s |" % (i, name, g["src"], len(g["en"]), len(g["fa"]), len(g["shared"]), ex, " | ".join(cell(p, rs) for p in phases)))
    lines += ["| | **Total** | | **%d** | **%d** | **%d** | | |" % (total["en"], total["fa"], total["shared"]), ""]
    other = [r for r in allr if r not in routes]
    lines += ["## Non-HTML and machine routes (preserve exactly)", "",
              "| Route | Kind |", "| --- | --- |"] + ["| %s | prerendered, non-HTML |" % r for r in sorted(other)] + [
        "| /en/solutions/<slug>/request, /fa/solutions/<slug>/request | request-form step reached by client navigation (80 routes) |",
        "| /api/lead | POST endpoint (rate-limited) |",
        "| /api/public-mind/chat | POST endpoint (chat) |",
        "| /api/admin/requests | admin listing |",
        "| /api/lab/status | lab status |",
        "| / | 307 to /en (or /fa by cookie) |",
        "| /about, /contact, /services, /method, /system, /lab, /proof, /privacy | 308 to /en/... (legacy) |", ""]
    if unmapped:
        lines += ["Unmapped routes: " + ", ".join(unmapped), ""]
    lines += ["## Simulator surface", "",
              "The interactive simulator (four scenarios) is mounted from src/components/OrgSimulator.tsx and is reached from",
              "/[locale]/mind/flows, /[locale]/explore and the homepage launcher. Its scenarios, engine, option values, result copy",
              "and event names are frozen; only its visual container changes.", ""]
    out = "\n".join(lines)
    path = os.path.join(ROOT, "docs", "redesign", "ROUTE_INVENTORY.md")
    open(path, "w", encoding="utf-8").write(out)
    json.dump({k: v for k, v in groups.items()}, open(os.path.join(ROOT, "docs", "redesign", "route-groups.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(out)


if __name__ == "__main__":
    main()
