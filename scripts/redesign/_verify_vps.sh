systemctl restart majid-systems.service
sleep 7
echo "service: $(systemctl is-active majid-systems.service)"
for p in /en /fa /journey /en/explore /en/contact /meet-majid /sitemap.xml; do
  printf '%-16s %s\n' "$p" "$(curl -s -o /dev/null -w '%{http_code} %{time_total}s' -k -H 'Host: quantiviq.xyz' "https://127.0.0.1$p")"
done
echo "theme-color /en: $(curl -s -k -H 'Host: quantiviq.xyz' https://127.0.0.1/en | grep -o 'theme-color" content="[^"]*"' | head -1)"
echo "umami script: $(curl -s -o /dev/null -w '%{http_code}' -k -H 'Host: quantiviq.xyz' https://127.0.0.1/_q/script.js)"
echo "robots /meet-majid: $(curl -s -I -k -H 'Host: quantiviq.xyz' https://127.0.0.1/meet-majid | grep -i 'x-robots-tag' | tr -d '\r')"
echo "BUILD_ID: $(cat /opt/majid-systems/.next/BUILD_ID)"
cd /opt/majid-systems && echo "git: $(git log --oneline -1)" && echo "lock modified: $(git status --porcelain package-lock.json)"
