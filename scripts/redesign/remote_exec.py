#!/usr/bin/env python3
"""Run a command on the quantiviq VPS (root@171.22.24.45) and print its output. Password from the local file, never printed.
Usage: _remote.py "<command>" [timeout]   |   _remote.py --file <local-script.sh> [timeout]"""
import sys, paramiko
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
PW = open(r"C:\Users\ma.asghari\.dsh\var\quantiviq-ssh.password").read().strip()
c = paramiko.SSHClient()
c.set_missing_host_key_policy(paramiko.AutoAddPolicy())
c.connect("171.22.24.45", username="root", password=PW, timeout=20)
if sys.argv[1] == "--file":
    cmd = "bash -s < /dev/stdin"
    timeout = int(sys.argv[3]) if len(sys.argv) > 3 else 900
    si, so, se = c.exec_command(cmd, timeout=timeout)
    si.write(open(sys.argv[2], encoding="utf-8").read()); si.channel.shutdown_write()
else:
    cmd = sys.argv[1]
    timeout = int(sys.argv[2]) if len(sys.argv) > 2 else 900
    si, so, se = c.exec_command(cmd, timeout=timeout)
out = so.read().decode("utf-8", "replace"); err = se.read().decode("utf-8", "replace")
code = so.channel.recv_exit_status()
print(out, end="")
if err.strip():
    print("[stderr]", err[-1500:])
print("[exit %d]" % code)
c.close()
