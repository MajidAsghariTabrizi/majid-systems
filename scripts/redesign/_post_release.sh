set -e
cd /opt/majid-systems
git fetch -q origin && git reset -q --hard origin/main
echo "git: $(git log --oneline -1)"
echo "lock status after reset: [$(git status --porcelain package-lock.json)]"
npm ci --dry-run --omit=dev --no-audit --no-fund 2>&1 | tail -n 3
echo "--- swap persistence"
grep -q '/qv-build-swap' /etc/fstab || echo '/qv-build-swap none swap sw 0 0' >> /etc/fstab
grep qv-build-swap /etc/fstab
swapon --show
echo "--- service still active: $(systemctl is-active majid-systems.service); BUILD_ID $(cat .next/BUILD_ID)"
