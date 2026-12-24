#!/usr/bin/env bash
# shellcheck disable=SC2029  # DIR ataylab lokal tomonda ochiladi
# Kompyuterdan (Git Bash) serverga yuklaydi va hammasini ishga tushiradi.
#   bash deploy/push.sh root@SERVER
# Kontent (backup/, 230 MB) faqat birinchi marta yuboriladi. Serverdagi .env saqlanadi.
set -euo pipefail
TARGET="${1:?Ishlatish: bash deploy/push.sh root@SERVER}"
DIR="${REMOTE_DIR:-/opt/uzswlu-web}"
cd "$(dirname "$0")/.."

LIST=(package.json package-lock.json docker-compose.yml .env.example .dockerignore .gitattributes README.md start.sh deploy apps)
if ssh "$TARGET" "test -f '$DIR/backup/.yuklandi'"; then echo "→ Kontent serverda bor, faqat kod yuboriladi"; else LIST+=(backup); echo "→ Kod va kontent yuborilmoqda"; fi
# Oldingi versiyada o'chirilgan fayllar qolib ketmasin: apps yangidan yoziladi
tar czf - --exclude=node_modules --exclude=dist --exclude=.next --exclude=.env --exclude=apps/api/uploads "${LIST[@]}" \
  | ssh "$TARGET" "set -e; mkdir -p '$DIR'; cd '$DIR'; rm -rf .yangi; mkdir .yangi; tar xzf - -C .yangi; rm -rf apps deploy; if [ -d .yangi/backup ]; then rm -rf backup; touch .yangi/backup/.yuklandi; fi; cp -r .yangi/. .; rm -rf .yangi"
ssh -t "$TARGET" "cd '$DIR' && bash start.sh"
