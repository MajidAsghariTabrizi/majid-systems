#!/usr/bin/env python3
"""Build CONTENT_BASELINE.json (or compare against it).
  build:  _content_baseline.py build <capture-phase> <out.json> [commit]
  check:  _content_baseline.py check <baseline.json> <capture-phase> [report.md]
Text comes from site_capture.py --content-only results (captures-redesign/<phase>/results.json)."""
import collections
import hashlib
import json
import os
import re
import subprocess
import sys

sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
STATIC_PATHS = ["src/content", "content", "books", "src/middleware.ts", "src/lib/analytics.ts", "src/app/api",
                "src/app/sitemap.ts", "src/app/robots.ts", "src/app/manifest.ts", "src/app/not-found", "src/app/(exec)",
                "public/llms.txt", "public/favicon.svg", "public/og-image.svg", "public/og-quantiviq.svg"]
EXTS = {".ts", ".tsx", ".md", ".mdx", ".json", ".xml", ".txt", ".svg", ".webmanifest", ".css", ".html"}


def sha(s):
    return hashlib.sha256(s.encode("utf-8")).hexdigest()


def static_hashes():
    out = {}
    for p in STATIC_PATHS:
        full = os.path.join(ROOT, p)
        if os.path.isfile(full):
            files = [full]
        elif os.path.isdir(full):
            files = []
            for dp, dn, fn in os.walk(full):
                for f in fn:
                    if os.path.splitext(f)[1] in EXTS:
                        files.append(os.path.join(dp, f))
        else:
            continue
        for f in sorted(files):
            rel = os.path.relpath(f, ROOT).replace("\\", "/")
            out[rel] = hashlib.sha256(open(f, "rb").read()).hexdigest()
    return out


def load_results(phase):
    d = json.load(open(os.path.join(ROOT, "captures-redesign", phase, "results.json"), encoding="utf-8"))
    return {r["route"]: r for r in d if r.get("content")}


def compact(rec):
    c = rec["content"]
    return {
        "status": rec.get("status"),
        "title": c["title"], "lang": c["lang"], "dir": c["dir"], "description": c["description"],
        "canonical": c["canonical"], "robots": c["robots"], "hreflang": c["hreflang"], "metas": c["metas"],
        "h1Count": c["h1"],
        "headings": c["headings"],
        "body": c["body"],
        "mainSha256": sha(c["main"]), "mainAllSha256": sha(c["mainAll"]),
        "headerSha256": sha(c["header"]), "footerSha256": sha(c["footer"]),
        "svgText": c["svgText"], "links": c["links"], "anchors": c["anchors"], "imgAlt": c["imgAlt"],
        "controls": c["controls"], "inputs": c["inputs"], "labels": c["labels"], "jsonld": c["jsonld"],
        "ids": sorted(i for i in c["ids"] if not i.startswith(":")),  # React useId values are build-dependent
    }


def build(phase, out, commit):
    res = load_results(phase)
    doc = {
        "schema": 1,
        "generatedAt": subprocess.run(["git", "log", "-1", "--format=%cI", "HEAD"], cwd=ROOT, capture_output=True, text=True).stdout.strip(),
        "commit": commit or subprocess.run(["git", "rev-parse", "--short", "HEAD"], cwd=ROOT, capture_output=True, text=True).stdout.strip(),
        "source": "local production build of the baseline commit, Chromium 1440x900 after hydration, scripts/redesign/site_capture.py --content-only",
        "normalization": "zero-width and bidi control characters removed; runs of whitespace (incl. NBSP) collapsed to one space; trimmed. ZWNJ (U+200C) and ZWJ (U+200D) are preserved because they are meaningful in Persian.",
        "routeCount": len(res),
        "static": static_hashes(),
        "routes": {r: compact(rec) for r, rec in sorted(res.items())},
    }
    json.dump(doc, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=None, separators=(",", ":"))
    print("routes:", len(doc["routes"]), "| static files:", len(doc["static"]), "| bytes:", os.path.getsize(out))


def check(base, phase, report):
    b = json.load(open(base, encoding="utf-8"))
    res = load_results(phase)
    problems = collections.OrderedDict()
    n_ok = 0
    for route, base_rec in b["routes"].items():
        rec = res.get(route)
        if not rec:
            problems.setdefault(route, []).append("route not captured")
            continue
        now = compact(rec)
        for k, v in base_rec.items():
            if k == "status":
                continue
            if now.get(k) != v:
                problems.setdefault(route, []).append(k)
        if not problems.get(route):
            n_ok += 1
    extra = [r for r in res if r not in b["routes"]]
    static_now = static_hashes()
    static_diff = [p for p, h in b["static"].items() if static_now.get(p) != h]
    static_new = [p for p in static_now if p not in b["static"]]
    print("routes identical: %d / %d | routes with differences: %d | extra routes: %d" % (n_ok, len(b["routes"]), len(problems), len(extra)))
    for r, ks in list(problems.items())[:40]:
        print("  ", r, ks)
    print("static content files changed:", len(static_diff), static_diff[:20])
    print("static content files added:", len(static_new), static_new[:20])
    if report:
        lines = ["# Content integrity report", "", "Baseline: " + os.path.basename(base) + " (commit %s, %d routes, %d static files)" % (b["commit"], len(b["routes"]), len(b["static"])), "",
                 "Compared with: captures-redesign/%s/ (same extraction protocol)." % phase, "",
                 "| Result | Count |", "| --- | ---: |",
                 "| Routes identical in every compared field | %d |" % n_ok,
                 "| Routes with at least one differing field | %d |" % len(problems),
                 "| Routes in the new capture but not in the baseline | %d |" % len(extra),
                 "| Static content files changed | %d |" % len(static_diff),
                 "| Static content files added | %d |" % len(static_new), ""]
        if problems:
            lines += ["## Differing routes", "", "| Route | Fields |", "| --- | --- |"] + ["| %s | %s |" % (r, ", ".join(ks)) for r, ks in problems.items()] + [""]
        if static_diff or static_new:
            lines += ["## Static files", "", "Changed: " + ", ".join(static_diff), "", "Added: " + ", ".join(static_new), ""]
        open(report, "w", encoding="utf-8").write("\n".join(lines))
    return 0 if not problems and not extra and not static_diff else 1


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "build":
        build(sys.argv[2], sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else None)
    else:
        sys.exit(check(sys.argv[2], sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else None))
