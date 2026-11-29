#!/usr/bin/env python3
"""Ad-hoc read-only queries against the reference page.

Usage: reference_query.py <spec.json>
spec: {"url": "...", "viewport": [w,h], "settleMs": 4000, "scrollY": 0,
       "js": "return {...}",              # evaluated in the page (function body)
       "jsFile": "path.js",               # same, read from a UTF-8 file
       "shots": [{"name": "...", "hide": "css selector", "only": "css selector"}],
       "out": "docs/redesign/reference/x.json"}
Nothing is submitted and no click on outbound links is performed.
"""
import json
import os
import sys
import time

from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) "
      "Chrome/156.0.0.0 Safari/537.36")


def main():
    spec = json.load(open(sys.argv[1], encoding="utf-8"))
    w, h = spec.get("viewport", [1440, 900])
    out = {"url": spec["url"], "viewport": [w, h]}
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=spec.get("dpr", 1), user_agent=UA,
                                  reduced_motion="reduce" if spec.get("reducedMotion") else "no-preference")
        page = ctx.new_page()
        page.goto(spec["url"], wait_until="load", timeout=60000)
        page.evaluate("() => document.fonts.ready.then(() => true)")
        page.wait_for_timeout(spec.get("settleMs", 4000))
        if spec.get("scrollY"):
            page.evaluate("v => window.scrollTo({top: v, behavior: 'instant'})", spec["scrollY"])
            page.wait_for_timeout(spec.get("scrollSettleMs", 1800))
        if spec.get("jsFile"):
            spec["js"] = open(os.path.join(ROOT, spec["jsFile"]), encoding="utf-8").read()
        if spec.get("js"):
            try:
                out["result"] = page.evaluate("(() => {" + spec["js"] + "})()")
            except Exception as exc:
                out["jsError"] = str(exc)[:600]
        shots = []
        for sh in spec.get("shots", []):
            style = ""
            if sh.get("hide"):
                style += sh["hide"] + " { visibility: hidden !important; }\n"
            if sh.get("only"):
                style += "body * { visibility: hidden !important; } %s, %s * { visibility: visible !important; }\n" % (sh["only"], sh["only"])
            h1 = None
            if style:
                h1 = page.add_style_tag(content=style)
            page.wait_for_timeout(sh.get("waitMs", 500))
            path = os.path.join(ROOT, "docs", "redesign", "reference", sh["name"] + ".jpg")
            os.makedirs(os.path.dirname(path), exist_ok=True)
            clip = sh.get("clip")
            page.screenshot(path=path, type="jpeg", quality=sh.get("quality", 88), clip={"x": clip[0], "y": clip[1], "width": clip[2], "height": clip[3]} if clip else None)
            if h1:
                h1.evaluate("e => e.remove()")
            shots.append(os.path.relpath(path, ROOT).replace("\\", "/"))
        out["shots"] = shots
        ctx.close()
        browser.close()
    target = spec.get("out")
    if target:
        path = os.path.join(ROOT, target)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as fh:
            json.dump(out, fh, ensure_ascii=False, indent=1)
        print("wrote", target)
    print(json.dumps(out.get("result", out.get("jsError")), ensure_ascii=False)[: int(spec.get("printLimit", 6000))])


if __name__ == "__main__":
    main()
