# BakeU Mobile

Expo SDK 58 ilovasi BakeU saytini ilova ichida ochadi. Bosh sahifa, logo, header, pastki menyu, katalog va profil saytning o‘zidan yuklanadi. Ilovaga internet kerak.

## Ishga tushirish

Node.js 24 LTS bilan:

```sh
npm ci
npm start
```

- Android Studio emulatorda ishlayotgan bo‘lsa, terminalda `a` ni bosing.
- Telefonda Expo Go bilan sinash uchun kompyuter va telefonni bitta Wi-Fi tarmog‘iga ulang va QR-kodni skanerlang.
- Brauzerda mobil o‘lchamda tekshirish uchun terminalda `w` ni bosing va DevTools’dagi telefon rejimini yoqing. Brauzer varianti saytni iframe ichida ochadi. Server iframe’ga ruxsat bermasa, sayt manzilini brauzerda to‘g‘ridan-to‘g‘ri oching.

## Sayt kodidagi o‘zgarishlarni ko‘rish

Saytning standart manzili `https://bakeuuz-production.up.railway.app/`. Shu manzilga yangi versiya chiqqach, ilovani qayta ochib yangilangan saytni ko‘rasiz.

Lokal saytda ishlash uchun avval `BakeU.UZ` reposida `npm run dev -- --host 0.0.0.0` ni ishga tushiring. Keyin shu Expo loyihasida `.env.local` fayliga o‘zingizga mos manzilni yozing:

- Android Studio emulator: `EXPO_PUBLIC_BAKEU_SITE_URL=http://10.0.2.2:5173/`
- Wi-Fi’dagi telefon: `EXPO_PUBLIC_BAKEU_SITE_URL=http://192.168.1.9:5173/` (IP’ni kompyuteringizning lokal manziliga almashtiring)
- Boshqa deploy: `EXPO_PUBLIC_BAKEU_SITE_URL=https://your-site.example/`

`.env.local` ni o‘zgartirgandan keyin Expo serverini qayta ishga tushiring. HTTP manzillar faqat Expo development rejimida ishlatiladi. HTTPS talab qiladigan sayt funksiyalarini tekshirish uchun HTTPS manzilidan foydalaning.

```sh
npm run check
npm run bundle
```
