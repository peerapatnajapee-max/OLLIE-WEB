# OLLIE WEB — Blue Glass UI

เว็บไซต์ตัวอย่างธีม Blue Blur / Glassmorphism พร้อม Express API

## โครงสร้าง
- `server.js` — Backend API
- `public/index.html` — หน้า Dashboard
- `public/style.css` — ธีม Blue Glass แบบ Responsive
- `public/app.js` — ดึงข้อมูลจาก API
- `package.json` — dependencies และคำสั่งเริ่มระบบ

## รันใน Replit
1. สร้างโปรเจกต์ Node.js
2. อัปโหลดไฟล์ ZIP และแตกไฟล์ หรือคัดลอกไฟล์ตามโครงสร้าง
3. ติดตั้ง dependencies ด้วย `npm install`
4. กด Run หรือใช้ `npm start`
5. เปิด `/` เพื่อดูหน้าเว็บ
6. ทดสอบ `/api/status` และ `/api/products`

## รันบนเครื่องที่มี Node.js
```bash
npm install
npm start
```

เซิร์ฟเวอร์ใช้ `process.env.PORT` และ bind ที่ `0.0.0.0` เพื่อให้แพลตฟอร์มโฮสต์เข้าถึงได้

## หมายเหตุ
ข้อมูลสินค้าเป็นข้อมูลตัวอย่าง ยังไม่ได้เชื่อมฐานข้อมูลหรือระบบชำระเงิน
