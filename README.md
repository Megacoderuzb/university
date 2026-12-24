# O‘zDJTU sayti

uzswlu.uz ning yangi versiyasi: Next.js 16 (sayt va admin panel), NestJS 12 (API), PostgreSQL.

```
apps/web   sayt (uz, ru, en, cn) va /admin
apps/api   API, murojaatlar, eski saytdan import
start.sh   hammasini bitta buyruq bilan ishga tushiradi (Docker)
deploy     serverga yuklash skripti va Caddy sozlamasi
backup     ko‘chirilgan kontent (baza nusxasi va fayllar), git’ga kirmaydi
```

## Bitta buyruq bilan ishga tushirish (Docker)

**DNS (bir marta):** `university.abduvaxobov.uz` va `back.university.abduvaxobov.uz` uchun server IP’siga A yozuv qo‘shing.

**Serverga yuklash va ishga tushirish**, kompyuterdan Git Bash’da:

```
bash deploy/push.sh root@SERVER
```

Kod `/opt/uzswlu-web` ga tushadi va `start.sh` o‘zi: kalit va parollarni yaratadi (`.env`), bazani ochib kontentni yuklaydi, API va saytni yig‘ib ishga tushiradi, HTTPS’ni sozlaydi, oxirida admin login va parolini ko‘rsatadi. Keyingi yangilanishlar ham shu buyruq: baza, fayllar va `.env` saqlanadi.

- Server ichida qayta ishga tushirish: `cd /opt/uzswlu-web && bash start.sh`
- Shu kompyuterda sinash (Docker Desktop, Git Bash): `bash start.sh --local`, sayt http://localhost:3030
- Serverda Caddy allaqachon ishlayotgan bo‘lsa, `start.sh` unga `/etc/caddy/uzswlu-web.caddy` faylini va bitta `import` qatorini qo‘shadi. 80/443 bo‘sh bo‘lsa, o‘zining Caddy’sini yoqadi.
- `back.` domenida API (`/v1/...`) va fayllar (`/uploads/...`) ochiladi. Sayt o‘z domenidagi `/api` orqali ishlaydi: login cookie’si begona domenga chiqmaydi, CORS kerak emas.
- Domenni almashtirish: `.env` da `SITE_DOMAIN` va `BACK_DOMAIN` ni o‘zgartirib, `bash start.sh`. Rasmiy domenda `NOINDEX=` ni bo‘sh qoldiring, aks holda sayt Google’da chiqmaydi.
- Eski xabarlar rasmi va hujjatlar (4 GB dan ortiq) orqa fonda yuklanadi: `docker compose logs -f files`
- Baza nusxasi har kuni `backups/` ga tushadi, 14 kun saqlanadi. `uploads` hajmi va `.env` dagi `APPEALS_KEY` ni alohida zaxiralang: kalit yo‘qolsa, murojaatlarni o‘qib bo‘lmaydi.
- Birinchi kirishdan keyin admin hisobida ikki bosqichli kirishni yoqing va `.env` dagi `ADMIN_PASSWORD` ni bo‘shating.

## Dasturchi uchun: Docker’siz ishga tushirish

Kerak: Node.js 22+, PostgreSQL 16+.

1. `npm install`
2. Baza oching: `CREATE ROLE uzswlu LOGIN PASSWORD 'uzswlu'; CREATE DATABASE uzswlu OWNER uzswlu;`
3. `apps/api/.env.example` ni `apps/api/.env`, `apps/web/.env.example` ni `apps/web/.env` qilib nusxalang. `APPEALS_KEY` va `INTERNAL_KEY` uchun `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` bilan ikkita kalit yarating. `INTERNAL_KEY` ikkala faylda bir xil bo‘lsin. `ADMIN_EMAIL` va `ADMIN_PASSWORD` ni yozing.
4. `npm run db:migrate`
5. Kontent: `backup/uploads` papkasini `apps/api/uploads` ga nusxalang va `npm run db:load` ni bering (faqat bo‘sh bazaga yuklaydi). So‘ng `npm run docs:fetch` eski xabarlarning rasmlarini, keyin PDF va boshqa hujjatlarni eski saytdan yuklab oladi (4 GB dan ortiq, eski sayt ishlab turgan paytda bajaring; to‘xtab qolsa, qayta bering). `backup` bo‘lmasa bu qadamni tashlab keting.
   Keyin har ikki holatda ham `npm run db:seed`: yetishmagan menyu yozuvlarini qo‘shadi va birinchi adminni yaratadi.
6. Ikki terminalda: `npm run dev:api` va `npm run dev:web`. Sayt http://localhost:3000, admin http://localhost:3000/admin

## Eski saytdan ko‘chirish

`npm run import` sahifalar, fakultet va kafedralar, xodimlar hamda har turdagi oxirgi 60 ta xabarni oladi. Qayta ishga tushirsa bo‘ladi.

- Barcha yangiliklar: `npm run import -- --only=news --news-pages=all` (5300+ xabar, bir necha soat)
- **Diqqat:** `--only=pages` va `--only=units` admin panelda qilingan tahrirlarni eski sayt matni bilan almashtiradi. Xabarlar esa ustidan yozilmaydi.

- Ko‘chmagan fayllar ro‘yxati: `backup/kochmagan-fayllar.txt`. Undagi katta videolar hali eski saytga havola. Domen yangi saytga o‘tishidan oldin ularni YouTube’ga joylab, havolasini admin panelda almashtiring.

## Tekshirish

`npm test` alohida `uzswlu_test` bazasida ishlaydi va uni har safar tozalaydi. Baza oldindan ochilgan bo‘lsin.
