# O‘zDJTU sayti

uzswlu.uz ning yangi versiyasi: Next.js 16 (sayt va admin panel), NestJS 12 (API), PostgreSQL.

```
apps/web   sayt (uz, ru, en, cn) va /admin
apps/api   API, murojaatlar, eski saytdan import
deploy     nginx sozlamasi
backup     ko‘chirilgan kontent (baza nusxasi va fayllar), git’ga kirmaydi
```

## Kompyuterda ishga tushirish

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

## Serverga qo‘yish

`.env.example` ni `.env` qilib to‘ldiring, sertifikatlarni `deploy/certs` ga qo‘ying, so‘ng:

```
docker compose up -d --build
docker compose exec api node dist/src/db/seed.js
```

- Baza va `uploads` hajmini har kuni zaxiralang.
- `APPEALS_KEY` ni alohida, xavfsiz joyda saqlang. U yo‘qolsa, murojaatlarni o‘qib bo‘lmaydi.
- Birinchi kirishdan keyin admin hisobida ikki bosqichli kirishni yoqing va `.env` dan `ADMIN_PASSWORD` ni o‘chiring.

## Tekshirish

`npm test` alohida `uzswlu_test` bazasida ishlaydi va uni har safar tozalaydi. Baza oldindan ochilgan bo‘lsin.
