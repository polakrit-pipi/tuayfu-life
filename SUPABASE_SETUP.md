# คู่มือเชื่อม Supabase เพื่อเลี้ยงถ้วยฟูด้วยกัน 2 เครื่อง (ฟรี 100%)

ทำตาม 4 ขั้นตอนนี้ใช้เวลาไม่เกิน 3 นาที มือถือของพี่พีและแบมก็จะซิงค์บ้านถ้วยฟูกันแบบเรียลไทม์ทันทีครับ

---

## ขั้นที่ 1: สร้างโปรเจ็คใน Supabase (ฟรี)
1. เข้าไปที่ [https://supabase.com](https://supabase.com) แล้วล็อกอิน (ใช้ GitHub ได้เลย)
2. กด **New Project** ตั้งชื่อเช่น `tuayfu-life` เลือก Region เป็น **Singapore (ap-southeast-1)** เพื่อความเร็วในไทย แล้วรอประมาณ 1 นาที

## ขั้นที่ 2: สร้างตารางและเปิด Realtime
1. ในหน้าโปรเจ็ค Supabase คลิกเมนู **SQL Editor** ด้านซ้าย -> กด **New query**
2. เปิดไฟล์ `supabase/schema.sql` ในโฟลเดอร์นี้ คัดลอกโค้ด SQL ทั้งหมดไปวาง แล้วกด **Run**
3. เมื่อขึ้น `Success` แปลว่าสร้างตาราง `tuayfu_homes` และเปิด Realtime เรียบร้อยแล้ว

## ขั้นที่ 3: เอาคีย์มาใส่ในโปรเจ็ค
1. ไปที่ **Project Settings** (รูปฟันเฟืองด้านซ้ายล่าง) -> **API**
2. คัดลอก 2 ค่า:
   - **Project URL** (`https://xxxx.supabase.co`)
   - **anon public key** (`eyJ...`)
3. สร้างไฟล์ชื่อ `.env.local` ไว้ในโฟลเดอร์ `tuayfu-life/` (ดูตัวอย่างจาก `.env.example`):

```env
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
VITE_TUAYFU_HOME_CODE=pipi-bam-tuayfu-secret
```

> เปลี่ยน `VITE_TUAYFU_HOME_CODE` เป็นรหัสลับยาวอย่างน้อย 6 ตัวอักษรที่รู้กันแค่พี่พีกับแบมได้เลย

## ขั้นที่ 4: นำขึ้นเว็บจริง (Vercel / Netlify) เพื่อเปิดบนมือถือ 2 เครื่อง
1. อัปโหลดโฟลเดอร์ `tuayfu-life` ขึ้น GitHub แล้วเชื่อมกับ **Vercel** หรือ **Netlify** (ฟรี)
2. ในหน้าตั้งค่า **Environment Variables** ของ Vercel/Netlify ให้ใส่ตัวแปรทั้ง 3 ตัวเหมือนใน `.env.local`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_TUAYFU_HOME_CODE`
3. Deploy แล้วเปิดลิงก์เดียวกันบนมือถือทั้ง 2 เครื่อง:
   - เครื่องพี่พี แตะปุ่มมุมขวาบนให้เป็น **💙 พี่พีดูแลอยู่** (เครื่องจะจำไว้เอง)
   - เครื่องแบม แตะปุ่มมุมขวาบนให้เป็น **🌸 แบมดูแลอยู่** (เครื่องจะจำไว้เอง)
   - จุดสีเขียวตรงปุ่ม **สมุดถ้วยฟู** แปลว่าซิงค์เรียลไทม์พร้อมใช้งานแล้ว! 🐶❤️
