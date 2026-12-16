import sys, re, urllib.request
sys.stdout.reconfigure(encoding="utf-8")
for p in ["/en/system", "/en/solutions", "/en/about", "/fa/about"]:
    try:
        h = urllib.request.urlopen(urllib.request.Request("https://quantiviq.xyz" + p, headers={"User-Agent": "qv-audit"}), timeout=30).read().decode("utf-8", "replace")
        head = h.split("</head>")[0]
        print(p, "| bytes", len(h), "| hreflang mentions:", len(re.findall("(?i)hreflang", h)), "| rel=alternate:", len(re.findall('rel="alternate"', h)))
        for m in re.findall(r"<link[^>]*(?:alternate|canonical)[^>]*>", head)[:6]: print("    ", m[:170])
    except Exception as e:
        print(p, "ERROR", e)
