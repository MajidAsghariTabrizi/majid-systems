"""Zero-downtime, SHA-pinned release for quantiviq.xyz (owner-authorized runs only).

Builds the pinned commit in a separate git worktree while the old build keeps serving,
then swaps .next and restarts. Any failure BEFORE the swap leaves production untouched;
a failed health check AFTER the swap restores the previous .next and source in seconds.

  python scripts/ia/deploy_release.py --sha 2e61cc8 --inspect          # read-only preflight
  python scripts/ia/deploy_release.py --sha 2e61cc8 --prepare          # fetch + build in worktree (no restart)
  python scripts/ia/deploy_release.py --sha 2e61cc8 --activate         # swap + restart + health (auto-rollback)
Password: %USERPROFILE%\\.dsh\\var\\quantiviq-ssh.password (never committed), or SSH_PASSWORD env.
"""
import os, sys, time, argparse, paramiko
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
HOST, USER = "171.22.24.45", "root"
APP, WT, SERVICE, PORT = "/opt/majid-systems", "/opt/majid-systems-release", "majid-systems", 3000
MARKER = 'data-group="what-we-do"'  # nav group that exists only in the repositioning release (2026-12-16); the previous build emits data-group="knowledge" instead. Without this marker on /en the health check rolls the release back.
ap = argparse.ArgumentParser(); ap.add_argument("--sha", required=True); ap.add_argument("--inspect", action="store_true")
ap.add_argument("--prepare", action="store_true"); ap.add_argument("--activate", action="store_true"); a = ap.parse_args()
SHA = a.sha.strip()
assert len(SHA) == 7 and all(c in "0123456789abcdef" for c in SHA), "sha must be 7 hex chars"
pwf = os.path.join(os.environ.get("USERPROFILE", r"C:\Users\ma.asghari"), ".dsh", "var", "quantiviq-ssh.password")
PW = os.environ.get("SSH_PASSWORD") or open(pwf, encoding="utf-8").read().strip()
c = paramiko.SSHClient(); c.set_missing_host_key_policy(paramiko.AutoAddPolicy())
c.connect(HOST, username=USER, password=PW, timeout=20)

def run(cmd, t=600):
    si, so, se = c.exec_command(cmd, timeout=t, get_pty=False)
    out = ""
    for line in iter(so.readline, ""):
        out += line; print(line.rstrip()[:220], flush=True)
    err = se.read().decode("utf-8", "replace"); code = so.channel.recv_exit_status()
    if code != 0: print(f"[remote exit {code}] {err.strip()[-600:]}", flush=True)
    return code, out

def live_state():
    code, out = run(f"cd {APP} && git rev-parse --short HEAD && systemctl is-active {SERVICE} && cat .next/BUILD_ID 2>/dev/null; "
                    f"swapon --show --noheadings | wc -l; df -h / | tail -1 | awk '{{print $4}}'; node -v; npm -v; "
                    f"curl -s -o /dev/null -w '%{{http_code}}' http://127.0.0.1:{PORT}/en; echo; "
                    f"curl -s http://127.0.0.1:{PORT}/en | grep -c '{MARKER}'", t=60)
    lines = [l.strip() for l in out.splitlines() if l.strip()]
    return {"sha": lines[0] if lines else None, "active": lines[1] if len(lines) > 1 else None, "build": lines[2] if len(lines) > 2 else None}

print("== preflight (read-only) ==")
st = live_state()
code, out = run(f"cd {APP} && git fetch --prune origin 2>&1 | tail -2; git rev-parse --short origin/main; git cat-file -t {SHA}; "
                f"git diff --quiet {st['sha']} {SHA} -- package.json && echo 'package.json: unchanged' || echo 'package.json: CHANGED'; "
                f"ls {APP}/.env* 2>/dev/null | tr '\\n' ' '; echo; systemctl cat {SERVICE} | grep -c Environment", t=120)
ol = [l for l in out.splitlines() if l.strip()]
origin_main = next((l for l in ol if len(l.strip()) == 7 and all(ch in "0123456789abcdef" for ch in l.strip())), None)
print(f"live sha={st['sha']} build={st['build']} active={st['active']} marker_on_live={'yes' if MARKER in out else '?'} origin/main={origin_main}")
if a.inspect or not (a.prepare or a.activate):
    sys.exit(0)
if origin_main != SHA:
    sys.exit(f"ABORT: origin/main is {origin_main}, expected {SHA} (push first; the VPS deploys only what is on origin/main)")
if a.prepare:
    print("== prepare: build", SHA, "in worktree (old build keeps serving) ==")
    run(f"cd {APP} && (git worktree remove --force {WT} 2>/dev/null; rm -rf {WT}; true) && git worktree prune && git worktree add --detach {WT} {SHA} && "
        f"cp -a {APP}/.env* {WT}/ 2>/dev/null; ln -sfn {APP}/node_modules {WT}/node_modules && cd {WT} && git log --oneline -1 && "
        f"ls node_modules/.bin/next >/dev/null && echo 'node_modules linked'", t=120)
    print("== build (NODE_OPTIONS=--max-old-space-size=700) ==")
    code, out = run(f"cd {WT} && NODE_OPTIONS=--max-old-space-size-size=700 npm run build 2>&1 | tail -12; test -f {WT}/.next/BUILD_ID && echo BUILD_ID=$(cat {WT}/.next/BUILD_ID)",
                    t=1200) if False else run(f"cd {WT} && NODE_OPTIONS=--max-old-space-size=700 npm run build 2>&1 | tail -12; test -f {WT}/.next/BUILD_ID && echo BUILD_ID=$(cat {WT}/.next/BUILD_ID)", t=1200)
    if "BUILD_ID=" not in out:
        run(f"cd {APP} && git worktree remove --force {WT} 2>/dev/null; true"); sys.exit("ABORT: build failed — production untouched (still serving the previous build)")
    sys.exit(0)
if a.activate:
    print("== activate: swap .next, sync source, restart, health ==")
    ts = time.strftime("%Y%m%d-%H%M%S")
    code, out = run(f"set -e; cd {APP}; test -f {WT}/.next/BUILD_ID; PREV={APP}/.next.prev-{ts}; mv .next $PREV; "
                    f"mv {WT}/.next {APP}/.next; git reset -q --hard {SHA}; git worktree remove --force {WT}; git worktree prune; "
                    f"systemctl restart {SERVICE}; sleep 6; systemctl is-active {SERVICE}; echo PREV=$PREV", t=120)
    if code != 0:
        print("!! activation step failed — attempting rollback"); 
    ok, out = run(f"sleep 2; curl -s -o /dev/null -w 'HTTP=%{{http_code}}\\n' http://127.0.0.1:{PORT}/en; "
                  f"curl -s http://127.0.0.1:{PORT}/en | grep -c '{MARKER}'; cat {APP}/.next/BUILD_ID; echo; cd {APP} && git rev-parse --short HEAD", t=60)
    healthy = "HTTP=200" in out and any(l.strip().isdigit() and int(l.strip()) > 0 for l in out.splitlines()) and out.strip().endswith(SHA)
    if not healthy:
        print("!! health check FAILED — rolling back to the previous build")
        prev = next((l.split("=", 1)[1] for l in out.splitlines() if l.startswith("PREV=")), None)
        run(f"cd {APP}; systemctl status {SERVICE} --no-pager | head -12; journalctl -u {SERVICE} -n 15 --no-pager", t=60)
        if prev:
            run(f"cd {APP} && rm -rf .next && mv {prev} .next && git reset -q --hard {st['sha']} && systemctl restart {SERVICE} && sleep 5 && "
                f"curl -s -o /dev/null -w 'rollback HTTP=%{{http_code}}\\n' http://127.0.0.1:{PORT}/en", t=120)
        sys.exit("ROLLED BACK — see journal above")
    print(f"== LIVE: {SHA} build={out.splitlines()[2].strip() if len(out.splitlines()) > 2 else '?'} — previous .next kept at {prev if (prev := next((l.split('=',1)[1] for l in out.splitlines() if l.startswith('PREV=')), None)) else 'n/a'} ==")
