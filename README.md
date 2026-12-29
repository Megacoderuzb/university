# O‘zDJTU sayti

uzswlu.uz ning yangi versiyasi: Next.js 16 (sayt va admin panel), NestJS 12 (API), PostgreSQL.

```
apps/web   sayt (uz, ru, en, cn) va /admin
apps/api   API, murojaatlar, eski saytdan import
start.sh   hammasini bitta buyruq bilan ishga tushiradi (Docker)
deploy     serverga yuklash skripti va Caddy sozlamasi
backup     boshlang‘ich kontent, 56 MB (barcha sahifalar, 10 yangilik, 10 e’lon, 10 tadbir), git’ga kirmaydi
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
- Sahifalardagi PDF va boshqa hujjatlar (3 GB) serverda saqlanmaydi, uzswlu.uz dagi asl fayliga havola. **Rasmiy domen yangi saytga o‘tishidan oldin** eski fayllarni boshqa manzilga (masalan, eski.uzswlu.uz) ko‘chirib, havolalarni almashtiring, aks holda ular ochilmaydi.
- Baza nusxasi har kuni `backups/` ga tushadi, 14 kun saqlanadi. Har yangilashdan oldin ham nusxa olinadi (`backups/db-…-yangilashdan-oldin.sql.gz`). Qaytarish: `gunzip -c backups/FAYL | docker compose exec -T db psql -q -U uzswlu uzswlu`. `uploads` hajmi va `.env` dagi `APPEALS_KEY` ni alohida zaxiralang: kalit yo‘qolsa, murojaatlarni o‘qib bo‘lmaydi.
- Birinchi kirishdan keyin admin hisobida ikki bosqichli kirishni yoqing va `.env` dagi `ADMIN_PASSWORD` ni bo‘shating.

## Dizayn

Rang va shrift nomlari `apps/web/src/app/globals.css` dagi `@theme` da, shakl va o‘lchamlar `apps/web/src/app/styles/tokens.css` da, scroll bar `styles/scroll.css` da. Bosiladigan narsalarning tayyor sinflari (`btn-main`, `card-link`, `row-link`, `tlink`) `globals.css` da izohi bilan yozilgan: yangi sahifada shulardan foydalaning.

Oldin uch xil dizayn bo‘lgan, `/v2` va `/v3` bilan boshlanadigan havolalar endi shu sahifaning asosiy manziliga olib boradi.

## Admin panel: nima qayerdan o‘zgaradi

- **Sayt sozlamalari**: talaba va xodimlar soni, tashkil etilgan yil, reytinglar, binolar, aloqa, havolalar, elektron xizmatlar. Matndagi `{founded}`, `{partners}` kabi belgilar shu sonlarni oladi: son bitta joyda turadi.
- **Qabul va kontrakt**: mavsum sanalari, kvota, kontrakt miqdori, fanlar. Sana yozilmasa sayt “qabul yopiq” deydi.
- **Xalqaro hamkorlar**: ro‘yxat. Saytdagi hamkorlar va davlatlar soni shundan sanaladi.
- **Sayt suratlari**, **Tuzilma**, **Qidiruv so‘zlari**: bo‘lim suratlari, tuzilma sxemasi, qidiruvdagi sinonim va takliflar.
- **Sayt yozuvlari**: tugma, sarlavha va izohlarning hammasi, 4 tilda.

O‘zgarish saytda bir daqiqa ichida chiqadi. Kodda faqat boshlang‘ich qiymatlar bor: `apps/api/src/common/site-data.ts` va `partners.ts`.

## Dasturchi uchun: Docker’siz ishga tushirish

Kerak: Node.js 22+, PostgreSQL 16+.

1. `npm install`
2. Baza oching: `CREATE ROLE uzswlu LOGIN PASSWORD 'uzswlu'; CREATE DATABASE uzswlu OWNER uzswlu;`
3. `apps/api/.env.example` ni `apps/api/.env`, `apps/web/.env.example` ni `apps/web/.env` qilib nusxalang. `APPEALS_KEY` va `INTERNAL_KEY` uchun `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` bilan ikkita kalit yarating. `INTERNAL_KEY` ikkala faylda bir xil bo‘lsin. `ADMIN_EMAIL` va `ADMIN_PASSWORD` ni yozing.
4. `npm run db:migrate`
5. Kontent: `backup/uploads` papkasini `apps/api/uploads` ga nusxalang va `npm run db:load` ni bering (faqat bo‘sh bazaga yuklaydi). `backup` bo‘lmasa bu qadamni tashlab keting.
   Keyin har ikki holatda ham `npm run db:seed`: yetishmagan menyu yozuvlarini qo‘shadi va birinchi adminni yaratadi.
6. Ikki terminalda: `npm run dev:api` va `npm run dev:web`. Sayt http://localhost:3000, admin http://localhost:3000/admin

## Eski saytdan ko‘chirish

`npm run import` sahifalar, fakultet va kafedralar, xodimlar hamda har turdagi oxirgi 60 ta xabarni oladi. Qayta ishga tushirsa bo‘ladi.

- Har turdan oxirgi 10 ta xabar, hujjatlarsiz: `npm run import -- --limit=10 --no-docs`
- Barcha yangiliklar: `npm run import -- --only=news --news-pages=all` (5300+ xabar, bir necha soat)
- **Diqqat:** `--only=pages` va `--only=units` admin panelda qilingan tahrirlarni eski sayt matni bilan almashtiradi. Xabarlar esa ustidan yozilmaydi.

- Katta videolar ham eski saytga havola. Domen yangi saytga o‘tishidan oldin ularni YouTube’ga joylab, havolasini admin panelda almashtiring.

## Ovoz chiqarib o‘qish

“Maxsus imkoniyatlar” panelida. Brauzerning o‘z ovozi (`speechSynthesis`) ishlatiladi, sayt matnni hech qayerga yubormaydi (Edge va Chrome’dagi “online” ovozlarni brauzerning o‘zi internet orqali oladi). O‘zbekcha ovoz Microsoft Edge’da bor. Ovoz topilmasa turkchasi olinadi, u ham bo‘lmasa sahifada xabar chiqadi. Kod: `apps/web/src/components/reader.tsx`, `apps/web/src/lib/speech.ts`.

## Tekshirish

`npm test` avval sayt funksiyalarini tekshiradi, keyin API testlari alohida `uzswlu_test` bazasida ishlaydi va uni har safar tozalaydi. Baza oldindan ochilgan bo‘lsin.
