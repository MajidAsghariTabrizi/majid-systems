"""Pre-release backup of the live quantiviq.xyz deployment (owner-authorized runs only).

Snapshot taken BEFORE activating a new build, so the previous production state can be restored
even if git or the deploy script are unavailable. Read-only against the running application.

  python scripts/ia/release_backup.py            # create /root/backups/pre-<ts>/, print path + sizes
  python scripts/ia/release_backup.py --list     # list existing backups

Contents of the backup directory
  HEAD-SHA.txt            live commit the backup was taken from (rollback target)
  BUILD_ID.txt            .next/BUILD_ID of the serving build
  service-state.txt       systemctl is-active majid-systems at backup time
  next-build.tar.gz       the serving .next directory
  source.tar.gz           git archive HEAD (tracked source at HEAD-SHA)
  nginx-sites-available/  nginx site configs (dereferenced)
  nginx-sites-enabled/    enabled site symlinks as files
  nginx.conf              /etc/nginx/nginx.conf
  majid-systems.service.txt  systemctl cat output
  env-files.txt           names of .env* files and their sizes (VALUES ARE NOT COPIED)

Password: %USERPROFILE%\\.dsh\\var\\quantiviq-ssh.password (never committed), or SSH_PASSWORD env.
"""
import os, sys, argparse, paramiko
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
HOST, USER = "171.22.24.45", "root"
APP, SERVICE = "/opt/majid-systems", "majid-systems"
ap = argparse.ArgumentParser(); ap.add_argument("--list", action="store_true"); a = ap.parse_args()
pwf = os.path.join(os.environ.get("USERPROFILE", r"C:\Users\ma.asghari"), ".dsh", "var", "quantiviq-ssh.password")
PW = os.environ.get("SSH_PASSWORD") or open(pwf, encoding="utf-8").read().strip()
c = paramiko.SSHClient(); c.set_missing_host_key_policy(paramiko.AutoAddPolicy())
c.connect(HOST, username=USER, password=PW, timeout=20)


def run(cmd, t=900):
    si, so, se = c.exec_command(cmd, timeout=t, get_pty=False)
    out = ""
    for line in iter(so.readline, ""):
        out += line; print(line.rstrip()[:220], flush=True)
    err = se.read().decode("utf-8", "replace"); code = so.channel.recv_exit_status()
    if code != 0: print(f"[remote exit {code}] {err.strip()[-600:]}", flush=True)
    return code, out


if a.list:
    run("ls -la /root/backups 2>/dev/null | tail -20", t=30)
    sys.exit(0)

run("mkdir -p /root/backups", t=30)
code, out = run(
    "set -e; TS=$(date +%Y%m%d-%H%M%S); B=/root/backups/pre-$TS; mkdir -p $B/nginx-sites-available $B/nginx-sites-enabled; "
    f"cd {APP}; "
    "git rev-parse HEAD > $B/HEAD-SHA.txt; git rev-parse --short HEAD > $B/HEAD-SHA-short.txt; "
    "git status --porcelain > $B/git-status.txt; "
    "cat .next/BUILD_ID > $B/BUILD_ID.txt 2>/dev/null || echo unknown > $B/BUILD_ID.txt; "
    f"(systemctl is-active {SERVICE} || true) > $B/service-state.txt; "
    "tar czf $B/next-build.tar.gz .next; "
    "git archive --format=tar.gz -o $B/source.tar.gz HEAD; "
    "cp -L /etc/nginx/sites-available/* $B/nginx-sites-available/ 2>/dev/null || true; "
    "cp -L /etc/nginx/sites-enabled/* $B/nginx-sites-enabled/ 2>/dev/null || true; "
    "cp /etc/nginx/nginx.conf $B/nginx.conf 2>/dev/null || true; "
    f"systemctl cat {SERVICE} > $B/majid-systems.service.txt 2>/dev/null || true; "
    "ls -la .env* > $B/env-files.txt 2>/dev/null || true; "
    "echo ---; cat $B/HEAD-SHA-short.txt; cat $B/BUILD_ID.txt; cat $B/service-state.txt; du -sh $B; ls -la $B; echo BACKUP=$B",
    t=900)
bpath = next((l.split("=", 1)[1].strip() for l in out.splitlines() if l.startswith("BACKUP=")), None)
print("BACKUP_PATH=" + str(bpath))
