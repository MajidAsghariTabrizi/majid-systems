#!/usr/bin/env python3
"""Migrate hard-coded colour literals in the legacy stylesheets to design-system tokens.
Rule-based and property-aware. Run with --apply to rewrite files; default is a dry run.
  scripts/redesign/migrate_colours.py [--apply] [--files a.css,b.css]
Skips design-system/*.css and custom-property definitions."""
import argparse
import os
import re
import sys

sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DEFAULT_FILES = ["globals.css", "silver-bullet.css", "header-v2.css", "home-v2.css", "home-guide.css", "mind-evidence.css",
                 "solutions.css", "site-polish.css", "signature.css", "living-organization.css", "(exec)/exec.css"]
COLOR = re.compile(r"#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)")


def parse(c):
    c = c.strip().lower()
    if c.startswith("#"):
        h = c[1:]
        if len(h) in (3, 4):
            h = "".join(ch * 2 for ch in h)
        if len(h) not in (6, 8):
            return None
        r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
        a = int(h[6:8], 16) / 255 if len(h) == 8 else 1.0
        return r, g, b, a
    m = re.match(r"rgba?\(([^)]*)\)", c)
    if not m:
        return None
    parts = [p.strip() for p in m.group(1).split(",")]
    if len(parts) < 3:
        return None
    try:
        r, g, b = (float(p) for p in parts[:3])
        a = float(parts[3]) if len(parts) > 3 else 1.0
    except ValueError:
        return None
    return r, g, b, a


def lum(p):
    f = lambda v: (v / 255) / 12.92 if v / 255 <= 0.03928 else (((v / 255) + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(p[0]) + 0.7152 * f(p[1]) + 0.0722 * f(p[2])


def chroma(p):
    return (max(p[:3]) - min(p[:3])) / 255


def target(prop, c):
    """Return the replacement token or None to leave the literal alone."""
    p = parse(c)
    if not p:
        return None
    L = lum(p)
    a = p[3]
    sat = chroma(p)
    is_text = prop in ("color", "-webkit-text-fill-color", "text-decoration-color", "caret-color", "-webkit-text-emphasis-color")
    is_bg = prop.startswith("background") and prop not in ("background-size", "background-position", "background-repeat", "background-clip", "background-origin", "background-attachment", "background-blend-mode")
    is_border = "border" in prop or "outline" in prop or "column-rule" in prop or "text-decoration" in prop or prop in ("stroke",)
    is_fill = prop in ("fill",)
    neutral = sat < 0.22
    if is_text:
        if neutral and L > 0.80:
            return "var(--ink-1)"
        if neutral and L > 0.52:
            return "var(--ink-2)"
        if neutral and L > 0.36:
            return "var(--ink-3)"
        if neutral and L <= 0.20:
            return "var(--ink-1)"
        return None
    if is_bg and neutral:
        if L > 0.80:
            return "var(--stage-2)"
        if 0.55 < L <= 0.80:
            return "var(--stage-3)"
        if 0.18 < L <= 0.55 and a < 0.999:
            return "var(--line-quiet)" if a <= 0.08 else ("var(--line)" if a <= 0.2 else "var(--line-strong)")
        if L <= 0.08:
            return "var(--stage-0)"
        return None
    if is_border and neutral:
        if a < 0.999:
            if a <= 0.08:
                return "var(--line-quiet)"
            return "var(--line)" if a <= 0.22 else "var(--line-strong)"
        if L > 0.40 or L <= 0.12:
            return "var(--line-strong)"
        return None
    if is_fill and neutral:
        if a < 0.999:
            return "var(--line)" if a <= 0.22 else "var(--line-strong)"
        if L > 0.80:
            return "var(--line-strong)"
        if L > 0.40:
            return "var(--line-strong)"
        if L <= 0.08:
            return "var(--stage-2)"
        return None
    return None


DECL = re.compile(r"(?P<prop>[-\w]+)\s*:\s*(?P<val>[^;{}]+)")


def migrate(text):
    out = []
    pos = 0
    changes = []
    for m in DECL.finditer(text):
        prop = m.group("prop").lower()
        if prop.startswith("--"):
            continue
        val = m.group("val")
        if not COLOR.search(val):
            continue
        if "var(" in val and prop not in ("color", "background", "background-color"):
            # keep compound values (gradients) untouched unless simple
            pass
        simple = re.fullmatch(r"\s*(#[0-9a-fA-F]{3,8}|rgba?\([^)]*\))\s*(/\*[^*]*\*/)?\s*", val)
        if not simple:
            continue
        rep = target(prop, simple.group(1))
        if not rep:
            continue
        start, end = m.start("val"), m.end("val")
        tail = simple.group(2) or ""
        new = rep + ((" " + tail) if tail else "")
        out.append(text[pos:start])
        out.append(new)
        pos = end
        changes.append((prop, simple.group(1), rep))
    out.append(text[pos:])
    return "".join(out), changes


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    ap.add_argument("--files", default="")
    ap.add_argument("--list", action="store_true")
    a = ap.parse_args()
    files = a.files.split(",") if a.files else DEFAULT_FILES
    total = 0
    for f in files:
        path = os.path.join(ROOT, "src", "app", f)
        text = open(path, encoding="utf-8").read()
        new, changes = migrate(text)
        total += len(changes)
        print("%-26s %4d replacements" % (f, len(changes)))
        if a.list:
            for prop, old, rep in changes:
                print("    %-22s %-26s -> %s" % (prop, old, rep))
        if a.apply and changes:
            open(path, "w", encoding="utf-8", newline="\n").write(new)
    print("total", total, "(applied)" if a.apply else "(dry run)")


if __name__ == "__main__":
    main()
