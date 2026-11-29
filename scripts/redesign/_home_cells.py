import sys, json, subprocess
sys.stdout.reconfigure(encoding="utf-8")
cells = [(1440, 900, "/en"), (390, 844, "/en"), (360, 800, "/en"), (1440, 900, "/fa"), (390, 844, "/fa"), (768, 1024, "/en"), (1920, 1080, "/en")]
for w, h, path in cells:
    out = subprocess.run([sys.executable, "scripts/redesign/home_probe.py", "--base", "http://127.0.0.1:4312", "--path", path, "--w", str(w), "--h", str(h)], capture_output=True, text=True, encoding="utf-8").stdout
    try:
        d = json.loads(out)
    except Exception as e:
        print(w, h, path, "PARSE FAIL", out[:200]); continue
    keys = list(d.keys())
    chips = d.get("chips") or d.get("nodes") or []
    print(path, "%dx%d" % (w, h), "keys:", keys[:14])
    print("   ", json.dumps({k: d[k] for k in d if k not in ("chips", "nodes", "boxes")}, ensure_ascii=False)[:600])
    if chips:
        print("    chips:", json.dumps(chips[:7], ensure_ascii=False)[:700])
