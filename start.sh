#!/usr/bin/env bash
# Hammasini bitta buyruq bilan ishga tushiradi: baza, kontent, API, sayt, zaxira nusxa, HTTPS.
#   bash start.sh           serverda, .env dagi domenlar bilan
#   bash start.sh --local   shu kompyuterda, http://localhost:3030
# Qayta ishga tushirsa bo'ladi: ma'lumotlar saqlanadi, kod yangilanadi.
set -euo pipefail
cd "$(dirname "$0")"

LOCAL=0; [ "${1:-}" = --local ] && LOCAL=1
die() { echo "✗ $*" >&2; exit 1; }
val() { grep -E "^$1=" .env | tail -n 1 | cut -d= -f2- | tr -d '\r'; }
put() { sed -i "s|^$1=.*|$1=$2|" .env; }
hex() { od -An -N"$1" -tx1 /dev/urandom | tr -d ' \n'; }
busy() { (exec 3<>"/dev/tcp/127.0.0.1/$1") 2>/dev/null; }

command -v docker >/dev/null || die "Docker yo'q. O'rnatish: https://docs.docker.com/engine/install/"
docker info >/dev/null 2>&1 || die "Docker ishlamayapti yoki ruxsat yo'q (Docker Desktop'ni oching yoki root bilan bering)"
docker compose version >/dev/null 2>&1 || die "docker compose (v2) kerak"

NEW=0
if [ ! -f .env ]; then
  NEW=1; umask 077; tr -d '\r' < .env.example > .env
  for p in WEB_PORT API_PORT; do n="$(val $p)"; while busy "$n"; do n=$((n + 1)); done; put $p "$n"; done
fi
for k in DB_PASSWORD APPEALS_KEY INTERNAL_KEY; do [ -n "$(val $k)" ] || put $k "$(hex 32)"; done
[ -n "$(val ADMIN_PASSWORD)" ] || [ $NEW = 0 ] || put ADMIN_PASSWORD "$(hex 10)"
SITE="$(val SITE_DOMAIN)"; BACK="$(val BACK_DOMAIN)"; WEB_PORT="$(val WEB_PORT)"; API_PORT="$(val API_PORT)"
[ -n "$SITE" ] && [ -n "$BACK" ] || die ".env da SITE_DOMAIN va BACK_DOMAIN yozing"
URL="https://$SITE"
[ $LOCAL = 0 ] || { URL="http://localhost:$WEB_PORT"; export SITE_URL="$URL"; }
[ -f backup/content.sql ] || echo "! backup/content.sql yo'q: sayt kontentsiz ochiladi"

mkdir -p backups
# Konteyner ichidagi oddiy foydalanuvchi o'qiy olsin
[ ! -d backup ] || chmod -R a+rX backup 2>/dev/null || true
# Yangi kod mazmunni ham o'zgartirishi mumkin: avval hozirgi bazadan nusxa olinadi. Kundalik nusxalar bilan birga 14 kundan keyin o'chadi
if docker volume inspect uzswlu-web_db >/dev/null 2>&1; then
  OLD="backups/db-$(date +%F-%H%M%S)-yangilashdan-oldin.sql.gz"
  docker compose up -d --wait db >/dev/null 2>&1 || die "Baza ishga tushmadi: docker compose logs db"
  (umask 077; docker compose exec -T db pg_dump -U uzswlu --clean --if-exists uzswlu | gzip > backups/nusxa.part) || die "Baza nusxasi olinmadi, yangilash boshlanmadi"
  mv backups/nusxa.part "$OLD"
  echo "✓ Baza nusxasi: $OLD"
fi
echo "== Yig'ish va ishga tushirish (birinchi marta bir necha daqiqa)"
docker compose build
docker compose up -d --remove-orphans || { docker compose logs --tail=40 init api; die "Ishga tushmadi, sababi yuqorida"; }
for _ in $(seq 60); do
  [ "$(docker inspect -f '{{.State.Health.Status}}' "$(docker compose ps -q web)" 2>/dev/null)" = healthy ] && break
  sleep 3
done
curl -fsS -o /dev/null -m 20 "http://127.0.0.1:$WEB_PORT/" || { docker compose logs --tail=40 web api; die "Sayt javob bermayapti"; }
curl -fsS -o /dev/null -m 20 "http://127.0.0.1:$API_PORT/v1/health" || die "API javob bermayapti"
echo "✓ Sayt va API ishlayapti"

render() {
  sed -e "s|{\$SITE_DOMAIN}|$SITE|g" -e "s|{\$BACK_DOMAIN}|$BACK|g" \
      -e "s|{\$WEB_UPSTREAM}|127.0.0.1:$WEB_PORT|g" -e "s|{\$API_UPSTREAM}|127.0.0.1:$API_PORT|g" deploy/Caddyfile
}
# Serverdagi mavjud Caddy'ga alohida fayl va bitta import qatori qo'shadi. Xato chiqsa, avvalgi holat qaytadi.
host_caddy() {
  local dir=/etc/caddy main=/etc/caddy/Caddyfile bak
  if ! grep -qF 'import uzswlu-web.caddy' $main && grep -vE '^[[:space:]]*#' $main | grep -qF -e "$BACK" -e "//$SITE" ; then
    echo "! $BACK yoki $SITE $main da allaqachon yozilgan. Fayl o'zgartirilmadi."; return 1
  fi
  bak="$(mktemp -d)"; cp -p $main "$bak/"; if [ -f $dir/uzswlu-web.caddy ]; then cp -p $dir/uzswlu-web.caddy "$bak/"; fi
  render > $dir/uzswlu-web.caddy; chmod 644 $dir/uzswlu-web.caddy
  grep -qF 'import uzswlu-web.caddy' $main || printf '\n# O‘zDJTU sayti (uzswlu-web/start.sh)\nimport uzswlu-web.caddy\n' >> $main
  if caddy validate --config $main --adapter caddyfile >"$bak/log" 2>&1 && systemctl reload caddy; then
    echo "✓ Serverdagi Caddy'ga qo'shildi: $dir/uzswlu-web.caddy (avvalgi nusxa: $bak)"; return 0
  fi
  tail -n 5 "$bak/log"; cp -p "$bak/Caddyfile" $main
  if [ -f "$bak/uzswlu-web.caddy" ]; then cp -p "$bak/uzswlu-web.caddy" $dir/; else rm -f $dir/uzswlu-web.caddy; fi
  systemctl reload caddy || true
  echo "! Caddy sozlamasi qabul qilinmadi, avvalgi holat qaytarildi."; return 1
}

PROXY=1
if [ $LOCAL = 0 ]; then
  if [ -n "$(docker compose --profile proxy ps -q caddy 2>/dev/null)" ] || ! { busy 80 || busy 443; }; then
    docker compose --profile proxy up -d caddy
    docker compose --profile proxy exec -T caddy caddy reload --config /etc/caddy/Caddyfile >/dev/null 2>&1 || true
    echo "✓ HTTPS: ichki Caddy ishlayapti"
  elif [ -f /etc/caddy/Caddyfile ] && command -v caddy >/dev/null && systemctl is-active -q caddy; then
    if [ "$(id -u)" -eq 0 ]; then host_caddy || PROXY=0
    else echo "! Serverdagi Caddy'ga qo'shish uchun root kerak: sudo bash start.sh"; PROXY=0; fi
  else
    echo "! 80/443 portlar boshqa dasturda band. Unga shu ikki manzilni ulang:"; PROXY=0
  fi
  [ $PROXY = 1 ] || { render > deploy/uzswlu-web.caddy; echo "  Tayyor sozlama: $PWD/deploy/uzswlu-web.caddy"; }
  if [ $PROXY = 1 ]; then
    echo "== Domenlarni tekshirish"
    for u in "$URL/" "https://$BACK/v1/health"; do
      ok=0; for _ in $(seq 12); do curl -fsS -o /dev/null -m 10 "$u" 2>/dev/null && { ok=1; break; }; sleep 5; done
      if [ $ok = 1 ]; then echo "✓ $u"; else echo "✗ $u ochilmadi. DNS'da A yozuv shu serverga qaraganini tekshiring"; fi
    done
  fi
fi

echo
echo "Sayt:    $URL"
echo "Admin:   $URL/admin"
if [ $LOCAL = 1 ]; then echo "Backend: http://localhost:$API_PORT/v1/health"; else echo "Backend: https://$BACK/v1/health"; fi
echo "Login:   $(val ADMIN_EMAIL)"
if [ $NEW = 1 ]; then
  echo "Parol:   $(val ADMIN_PASSWORD)"
  echo "Kalitlar .env faylida. APPEALS_KEY ni alohida saqlang: yo'qolsa, murojaatlarni o'qib bo'lmaydi."
else echo "Parol:   birinchi kirish uchun .env dagi ADMIN_PASSWORD"; fi
