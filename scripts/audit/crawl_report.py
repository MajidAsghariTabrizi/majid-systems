"""Aggregate the live crawl into the route inventory + summary evidence (Stage 1, repositioning audit).
Usage: python scripts/audit/crawl_report.py docs/website-audit/raw/crawl.json
Writes docs/route-inventory.md and docs/website-audit/raw/crawl-summary.json; prints a compact summary.
"""
import sys, json, re, csv, statistics
from collections import Counter, defaultdict
from urllib.parse import urlparse, urljoin
sys.stdout.reconfigure(encoding="utf-8")
BT = chr(96)
BASE = "https://quantiviq.xyz"
res = json.load(open(sys.argv[1] if len(sys.argv) > 1 else "docs/website-audit/raw/crawl.json", encoding="utf-8"))
nov = {}
try:
    for row in csv.DictReader(open("docs/ia/ROUTE_INVENTORY.csv", encoding="utf-8")):
        nov[row["Route"]] = row
except Exception as e:
    print("ROUTE_INVENTORY.csv unavailable:", e)
routes_json = set(json.load(open("docs/ia/audit/routes.json", encoding="utf-8")))
# Crawler artifact (fixed in live_crawl.py on 2026-12-16): the first run normalised EXTERNAL hrefs onto the
# site origin and requested them, producing 62 false 404s. Those records are not site URLs; drop them here.
_art = [r for r in res if r.get("status") == 404 and r.get("seed") == "link"]
res = [r for r in res if r not in _art]
def path(u): return urlparse(u).path or "/"
def code(s): return BT + s + BT
CTA = re.compile(r"^(start|discuss|request|book|schedule|talk|contact|explore|find|try|open|read|view|see all|get|download|begin|continue|ask|launch|compare|browse|all |send|submit|view all|see how|what we do|meet|next|previous)", re.I)
CTA_FA = re.compile(r"^(شروع|درخواست|گفت|مشاهده|بیشتر|کاوش|پیدا|امتحان|بخوان|تماس|ارسال|همه|ادامه|بازگشت|نمایش|دریافت)")
def clean(s, n=60):
    s = re.sub(r"\s+", " ", str(s if s is not None else "")).replace("|", "/").strip()
    return s if len(s) <= n else s[: n - 1] + "…"
def classify(p):
    b = re.sub(r"^/(en|fa)", "", p).rstrip("/") or "/"
    if re.match(r"^/solutions/([^/]+)/request$", b): return ("Conversion", "Keep URL; consolidate with the /contact flow (topic preselected)")
    if re.match(r"^/solutions/[^/]+$", b): return ("Solution detail", "Keep URL; regroup under the 3 pillars")
    if b == "/solutions": return ("Offer hub", "Keep URL; rewrite as the 'What We Do' pillar overview")
    if b == "/solutions/find": return ("Tool: solution finder", "Keep; relabel as 'Find the right approach'")
    if b == "/services": return ("Services", "Merge into the pillars (redirect)")
    if b == "/method": return ("Method", "Keep; becomes 'How we work'")
    if b == "/system": return ("Architecture", "Keep; demote to engineering evidence")
    if b == "/explore": return ("Simulator", "Keep; demote from primary nav")
    if b in ("/proof", "/work"): return ("Work index", "Keep one index as 'Work'; merge the other by redirect")
    if re.match(r"^/work/[^/]+$", b): return ("Project page", "Keep URL; case-study template")
    if b in ("/engineering", "/open-source"): return ("Open-source index", "Merge under Work")
    if b == "/lab": return ("Lab", "Keep; under Work as 'Research'")
    if b == "/insights": return ("Insights index", "Keep")
    if re.match(r"^/insights/books", b): return ("Book library", "Keep; secondary")
    if re.match(r"^/insights/[^/]+$", b): return ("Article", "Keep; article template")
    if b.startswith("/notes"): return ("Field notes", "Keep; under Insights")
    if b == "/about": return ("About", "Keep; rewrite per positioning")
    if b == "/leadership": return ("Founder / leadership", "Keep; founder page")
    if b in ("/profile", "/resume", "/journey"): return ("Founder profile", "Keep as profile; owner confirms résumé facts")
    if b == "/contact": return ("Contact", "Keep; form per brief section 12")
    if b.startswith("/legal") or "privacy" in b: return ("Legal", "Keep; verify text against practice")
    if b.startswith("/mind"): return ("Mind (AI assistant)", "Keep as product demo; owner decision")
    if b == "/": return ("Home", "Keep URL; rewrite per brief section 5")
    return ("Other", "Review")
pages, redirects, errors, notfound = [], [], [], []
for r in res:
    st = r.get("status")
    if st == 200 and not r.get("redirect"): pages.append(r)
    elif st == 200 and r.get("redirect"): redirects.append(r)
    elif st == 404: notfound.append(r)
    else: errors.append(r)
src = defaultdict(set)
for r in res:
    for l in r.get("links", []):
        h = l.get("href") or ""
        if not h or h.startswith(("#", "mailto:", "tel:", "javascript:")): continue
        try: u = urljoin(r["url"], h)
        except Exception: continue
        p_ = urlparse(u)
        if p_.netloc in ("", "quantiviq.xyz"): src[path(u)].add(path(r["url"]))
titles = Counter((p.get("title") or "").strip() for p in pages)
def flags(p):
    L = []
    locale = re.sub(r"^/(en|fa).*", r"\1", path(p["url"])) if re.match(r"^/(en|fa)(/|$)", path(p["url"])) else "shared"
    words = p.get("words", 0); fa_c, la_c = p.get("fa", 0), p.get("latin", 0)
    if words < 120: L.append("thin(%dw)" % words)
    if p.get("placeholder"): L.append("placeholder")
    if la_c + fa_c > 200:
        if locale != "fa" and fa_c / (la_c + fa_c) > 0.02: L.append("fa-mix %d%%" % round(100 * fa_c / (la_c + fa_c)))
        if locale == "fa" and la_c / (la_c + fa_c) > 0.35: L.append("en-mix %d%%" % round(100 * la_c / (la_c + fa_c)))
    qual = ", ".join(L) or "ok(%dw)" % words
    if p.get("nums"): qual += " · metrics-like: %d" % len(p["nums"])
    ux = []
    bad = [b for b in p.get("bad", []) if "_q/" not in b]; failed = [f for f in p.get("failed", []) if "_q/" not in f]
    con = [c for c in p.get("console", []) if "_q/" not in c and "Failed to load resource" not in c]
    if con: ux.append("console:%d" % len(con))
    if failed or bad: ux.append("net:%d" % len(set(failed + bad)))
    unl = [f for f in p.get("fields", []) if not f["labeled"]]
    if unl: ux.append("unlabeled-fields:%d/%d" % (len(unl), len(p["fields"])))
    v375 = p.get("views", {}).get("375", {})
    if v375 and v375.get("small"): ux.append("tap<24px:%d/%d" % (v375["small"], v375["total"]))
    seo = []
    t, d = p.get("title") or "", p.get("desc") or ""
    if not t: seo.append("noTitle")
    elif len(t) > 65: seo.append("title %dch" % len(t))
    if not d: seo.append("noDesc")
    elif len(d) < 70 or len(d) > 178: seo.append("desc %dch" % len(d))
    if titles[t.strip()] > 1: seo.append("dupTitle x%d" % titles[t.strip()])
    can = (p.get("head") or {}).get("canonical") or p.get("canonical")
    if not can: seo.append("noCanonical")
    elif path(can) != path(p["url"]): seo.append("canonical to %s" % path(can))
    if len(p.get("h1", [])) != 1: seo.append("h1 x%d" % len(p.get("h1", [])))
    ol = p.get("outline", [])
    for a, b_ in zip(ol, ol[1:]):
        if b_["l"] - a["l"] > 1: seo.append("h%d to h%d" % (a["l"], b_["l"])); break
    if p.get("robots") and "noindex" in p["robots"]: seo.append("noindex")
    if p.get("analytics") is False: seo.append("noAnalytics")
    if locale in ("en", "fa"):
        hl = [h for h in p.get("hreflang", []) if not h.startswith("x-default")]
        if not hl: seo.append("noHreflang")
        else:
            if not any(h.startswith(locale + ":") for h in hl): seo.append("hreflang no self")
            other = "fa" if locale == "en" else "en"
            if not any(h.startswith(other + ":") for h in hl): seo.append("hreflang no alt")
    jd = p.get("jsonld", [])
    if "INVALID" in jd: seo.append("jsonld INVALID")
    if not p.get("og", {}).get("image"): seo.append("noOgImage")
    mob = []
    ov = [k for k, v in sorted(p.get("views", {}).items(), key=lambda kv: int(kv[0])) if v.get("over")]
    if ov: mob.append("overflow @%s: %s" % ("/".join(ov), " ".join(p["views"][ov[0]]["bad"][:2])))
    if v375 and v375.get("hh") and v375["hh"]["fs"] and v375["hh"]["fs"] < 26: mob.append("h1 %dpx @375" % v375["hh"]["fs"])
    tech = []
    pf = p.get("perf", {})
    if pf.get("lcp", 0) > 2500: tech.append("LCP %.1fs" % (pf["lcp"] / 1000))
    if pf.get("cls", 0) > 0.1: tech.append("CLS %.2f" % pf["cls"])
    if pf.get("ttfb", 0) > 800: tech.append("TTFB %dms" % pf["ttfb"])
    if pf.get("kb", 0) > 1500: tech.append("%dKB" % pf["kb"])
    if pf.get("fonts", 0) > 4: tech.append("fonts %d" % pf["fonts"])
    im = p.get("imgs", {})
    if im.get("broken"): tech.append("brokenImg %d" % im["broken"])
    return qual, ", ".join(ux), ", ".join(seo), ", ".join(mob), ", ".join(tech)
def ctas(p):
    out = []
    for l in p.get("links", []):
        if not l.get("main") or not l.get("text"): continue
        if CTA.match(l["text"]) or CTA_FA.match(l["text"]):
            k = clean(l["text"], 40)
            if k.lower() not in [o.lower() for o in out]: out.append(k)
        if len(out) >= 2: break
    return out
rows = []
for p in pages:
    pt = path(p["url"]); kind, rec = classify(pt)
    n = nov.get(pt, {})
    purpose = n.get("Purpose") or kind
    aud = n.get("Audience") or "—"
    c = ctas(p)
    qual, ux, seo, mob, tech = flags(p)
    rows.append([pt, kind, clean(p.get("title"), 70), clean(" ¦ ".join(p.get("h1", [])), 70), clean(purpose, 90), clean(aud, 50), clean(c[0] if c else "", 36), clean(c[1] if len(c) > 1 else "", 36), qual, ux, seo, mob, tech, rec])
rows.sort(key=lambda r: r[0])
md = ["# Route inventory — live crawl evidence", "",
      "Generated by " + code("scripts/audit/crawl_report.py") + " from " + code("docs/website-audit/raw/crawl.json") + ": one desktop load (1366 px) per URL plus measurements at 1920/1440/1366/768/430/390/375/320 px. Analytics requests were blocked during the crawl. Purpose and audience for pre-existing routes come from the 2026-11-30 inventory (" + code("docs/ia/ROUTE_INVENTORY.csv") + "); everything else is live evidence (2026-12-16).", "",
      "Columns: URL · Type · Live title · Live H1 · Purpose · Audience · Primary CTA · Secondary CTA · Content quality · UX issues · SEO issues · Mobile issues · Technical issues · Recommendation. " + code("ok(nw)") + " = no heuristic issue at n words. " + code("metrics-like") + " = statements with a number and a unit (claims-register candidates, not errors).", "",
      "| URL | Type | Title (live) | H1 (live) | Purpose | Audience | Primary CTA | Secondary CTA | Quality | UX | SEO | Mobile | Technical | Recommendation |", "|---|---|---|---|---|---|---|---|---|---|---|---|---|---|"]
for r in rows:
    md.append("| " + code(r[0]) + " | " + " | ".join(x if x else "—" for x in r[1:14]) + " |")
md += ["", "## Pages that redirect", "", "| URL | Final |", "|---|---|"]
for r in sorted(redirects, key=lambda r: r["url"]): md.append("| " + code(path(r["url"])) + " | " + code(path(r.get("final", ""))) + " |")
md += ["", "## Errors (non-200, non-404)", "", "| URL | Status |", "|---|---|"]
for r in errors: md.append("| " + code(path(r["url"])) + " | %s |" % r.get("status"))
md += ["", "## 404 targets linked from the site (broken links)", "", "Found by following every internal link. Each row lists up to three linking pages.", "", "| 404 URL | Linked from |", "|---|---|"]
for r in sorted(notfound, key=lambda r: r["url"]): md.append("| " + code(path(r["url"])) + " | " + " · ".join(code(s) for s in sorted(src.get(path(r["url"]), []))[:3]) + " |")
open("docs/route-inventory.md", "w", encoding="utf-8").write("\n".join(md) + "\n")
def med(k):
    v = [p["perf"][k] for p in pages if p.get("perf") and isinstance(p["perf"].get(k), (int, float))]
    return round(statistics.median(v), 2) if v else None
def cnt(pred): return sum(1 for p in pages if pred(p))
seed = {r["url"] for r in res if r.get("seed") == "sitemap"}
crawled = {path(p["url"]) for p in pages} | {path(r["url"]) for r in redirects + errors + notfound}
lcps = sorted(p["perf"]["lcp"] for p in pages if isinstance(p.get("perf", {}).get("lcp"), (int, float)))
summary = {
  "crawled_urls": len(res), "dropped_crawler_artifact_404s": len(_art), "ok_pages": len(pages), "redirects": len(redirects), "errors": len(errors), "not_found_targets": len(notfound),
  "seed_urls": len(seed), "sitemap_only": len(seed - {BASE + r for r in routes_json}), "routes_json_n": len(routes_json),
  "in_routes_json_not_ok": sorted(r for r in routes_json if r not in crawled),
  "by_type": dict(Counter(classify(path(p["url"]))[0] for p in pages).most_common()),
  "by_locale": dict(Counter((re.sub(r"^/(en|fa).*", r"\1", path(p["url"])) if re.match(r"^/(en|fa)(/|$)", path(p["url"])) else "shared") for p in pages).most_common()),
  "issues": {
    "h1_not_one": cnt(lambda p: len(p.get("h1", [])) != 1), "no_meta_description": cnt(lambda p: not p.get("desc")), "desc_length_out_of_range": cnt(lambda p: bool(p.get("desc")) and not 70 <= len(p["desc"]) <= 178),
    "title_over_65": cnt(lambda p: len(p.get("title") or "") > 65), "duplicate_title_groups": sum(1 for t, c in titles.items() if c > 1 and t),
    "no_canonical": cnt(lambda p: not p.get("canonical")), "canonical_mismatch": cnt(lambda p: bool(p.get("canonical")) and path(p["canonical"]) != path(p["url"])),
    "no_hreflang_localized": cnt(lambda p: bool(re.match(r"^/(en|fa)(/|$)", path(p["url"]))) and not [h for h in p.get("hreflang", []) if not h.startswith("x-default")]),
    "no_og_image": cnt(lambda p: not p.get("og", {}).get("image")), "no_jsonld": cnt(lambda p: not p.get("jsonld")), "jsonld_invalid": cnt(lambda p: "INVALID" in p.get("jsonld", [])),
    "noindex": cnt(lambda p: bool(p.get("robots")) and "noindex" in p["robots"]), "thin_under_120_words": cnt(lambda p: p.get("words", 0) < 120),
    "language_mixed": cnt(lambda p: (p.get("fa", 0) + p.get("latin", 0) > 200) and ((not path(p["url"]).startswith("/fa") and p["fa"] / (p["fa"] + p["latin"]) > 0.02) or (path(p["url"]).startswith("/fa") and p["latin"] / (p["fa"] + p["latin"]) > 0.35))),
    "console_errors_real": cnt(lambda p: [c for c in p.get("console", []) if "_q/" not in c and "Failed to load resource" not in c]),
    "failed_requests_real": cnt(lambda p: [x for x in p.get("failed", []) + p.get("bad", []) if "_q/" not in x]),
    "pages_with_forms": cnt(lambda p: p.get("fields")), "pages_with_unlabeled_fields": cnt(lambda p: [f for f in p.get("fields", []) if not f["labeled"]]),
    "overflow_any_width": cnt(lambda p: any(v.get("over") for v in p.get("views", {}).values())),
    "overflow_by_width": {w: cnt(lambda p, w=w: bool(p.get("views", {}).get(w, {}).get("over"))) for w in ("320", "375", "390", "430", "768", "1366", "1440", "1920")},
    "pages_with_small_tap_targets_at_375": cnt(lambda p: p.get("views", {}).get("375", {}).get("small")), "small_tap_targets_total_at_375": sum(p.get("views", {}).get("375", {}).get("small", 0) for p in pages),
    "lcp_over_2_5s": cnt(lambda p: p.get("perf", {}).get("lcp", 0) > 2500), "cls_over_0_1": cnt(lambda p: p.get("perf", {}).get("cls", 0) > 0.1), "ttfb_over_800ms": cnt(lambda p: p.get("perf", {}).get("ttfb", 0) > 800),
    "images_without_alt": sum(p.get("imgs", {}).get("noAlt", 0) for p in pages), "broken_images": sum(p.get("imgs", {}).get("broken", 0) for p in pages),
    "no_analytics_script": cnt(lambda p: p.get("analytics") is False), "pages_with_metrics_like_statements": cnt(lambda p: p.get("nums")),
  },
  "perf_median": {k: med(k) for k in ("ttfb", "lcp", "cls", "kb", "req", "fonts")},
  "lcp_p90_ms": lcps[int(0.9 * len(lcps)) - 1] if lcps else None,
  "jsonld_types": dict(Counter(t for p in pages for t in p.get("jsonld", []) if t).most_common(12)),
}
json.dump(summary, open("docs/website-audit/raw/crawl-summary.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(json.dumps(summary, ensure_ascii=False))
print("REDIRECTS:", [(path(r["url"]), path(r.get("final", ""))) for r in redirects][:14])
print("ERRORS:", [(path(r["url"]), r.get("status")) for r in errors][:14])
print("SITEMAP-ONLY:", sorted(path(u) for u in seed - {BASE + r for r in routes_json})[:20])
print("OK-NOT-IN-ROUTES-JSON:", sorted(path(p["url"]) for p in pages if path(p["url"]) not in routes_json)[:40])
