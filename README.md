# BakeU Mobile

React Native + Expo SDK 58. Bosh sahifa, katalog, mahsulot kartalari, sevimlilar va savat React Native komponentlarida ishlaydi. Logo, slayder rasmlari va demo katalog BakeU.UZ sayti kodidan olingan.

## Ishga tushirish

Node.js 24 LTS bilan:

```sh
npm ci
npm start
```

- Ishlayotgan Android Studio emulatorda ochish uchun terminalda `a` ni bosing.
- Telefonda Expo Go bilan sinash uchun kompyuter va telefonni bir Wi-Fi tarmog‘iga ulang va QR-kodni skanerlang.
- Brauzerda ko‘rish uchun terminalda `w` ni bosing.

Savat, sevimlilar va til tanlovi qurilmada saqlanadi. Xarita, do‘kon sahifasi, yordamchi, profil va demo buyurtma tarixi native ekranlarda ochiladi. Xarita OpenStreetMap fonini internetdan yuklaydi. GPS uchun qurilma ruxsati kerak, joylashuvni xaritada qo‘lda ham belgilash mumkin. Haqiqiy akkaunt, sotuvchiga buyurtma yuborish va server ma’lumotlari backend ulanishini kutadi.

```sh
npm test
npm run check
npm run bundle
```
