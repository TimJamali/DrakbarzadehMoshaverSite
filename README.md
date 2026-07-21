# مرکز مشاوره تحصیلی دکتر اکبرزاده سقای

وبسایت حرفه‌ای مشاوره تحصیلی با قابلیت‌های کامل مدیریت دانش‌آموزان، گزارش کار روزانه، و پنل مدیریت.

## 🛠️ تکنولوژی‌های استفاده شده

- **Frontend & Backend**: Next.js 16 (App Router) با TypeScript
- **پایگاه داده**: PostgreSQL با Drizzle ORM
- **احراز هویت**: JWT با jose + bcrypt
- **استایل**: CSS خالص با فونت Vazirmatn
- **زبان رابط کاربری**: فارسی (RTL)

## 📋 پیش‌نیازها

- Node.js v18 یا بالاتر
- PostgreSQL 14 یا بالاتر
- npm یا yarn

## 🚀 نصب و راه‌اندازی

### ۱. کلون کردن پروژه

```bash
git clone <your-repo-url>
cd educational-consulting
```

### ۲. نصب وابستگی‌ها

```bash
npm install
```

### ۳. تنظیم فایل محیطی

```bash
cp .env.example .env
```

فایل `.env` را باز کرده و مقادیر زیر را تنظیم کنید:

```env
# پایگاه داده
DATABASE_URL=postgresql://username:password@localhost:5432/consulting_db

# کلید امنیتی JWT (یک رشته تصادفی طولانی)
JWT_SECRET=your_very_long_random_secret_here

# اطلاعات ادمین
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=YourSecurePassword@123
ADMIN_PHONE=09123456789
ADMIN_FIRST_NAME=نام
ADMIN_LAST_NAME=نام خانوادگی
```

### ۴. راه‌اندازی پایگاه داده PostgreSQL

```bash
# ایجاد دیتابیس
psql -U postgres -c "CREATE DATABASE consulting_db;"

# اعمال Schema (ساختار جداول به صورت خودکار ایجاد می‌شود)
npx drizzle-kit push
```

### ۵. اجرای پروژه در حالت توسعه

```bash
npm run dev
```

### ۶. اجرای پروژه در حالت تولید

```bash
npm run build
npm start
```

## 📱 صفحات وبسایت

| صفحه | آدرس | توضیح |
|------|------|-------|
| صفحه اصلی | `/` | معرفی مشاور، خدمات، تیم |
| رزرو مشاوره | `/appointment` | فرم درخواست مشاوره |
| ورود/ثبت‌نام | `/auth` | احراز هویت کاربران |
| داشبورد کاربری | `/dashboard` | پنل دانش‌آموز |
| پنل مدیریت | `/admin` | پنل ادمین |

## 🔐 احراز هویت

### ورود ادمین
- از ایمیل و رمز عبور تعریف شده در `.env` استفاده کنید
- `ADMIN_EMAIL` و `ADMIN_PASSWORD`

### ثبت‌نام کاربران
- کاربران پس از ثبت‌نام، باید توسط ادمین تأیید شوند
- تا قبل از تأیید، امکان ورود وجود ندارد

## 📊 ویژگی‌های اصلی

### پنل کاربری (دانش‌آموز)
- ✅ ثبت گزارش کار روزانه با چندین درس
- ✅ مشاهده تاریخچه گزارش‌ها و بازخورد مشاور
- ✅ سیستم اعلان‌ها
- ✅ ویرایش پروفایل و تغییر رمز عبور

### پنل مدیریت
- ✅ تأیید یا رد کاربران جدید
- ✅ مشاهده تمامی گزارش‌های مطالعاتی
- ✅ ارسال بازخورد به گزارش‌ها (۵ نوع واکنش)
- ✅ مدیریت درخواست‌های مشاوره
- ✅ خروجی CSV از گزارش‌ها
- ✅ آمار و داشبورد کلی

## 📲 تنظیم سرویس پیامک

فایل `src/lib/sms.ts` را برای اتصال به سرویس پیامک خود ویرایش کنید.

سرویس‌دهنده‌های ایرانی پشتیبانی شده:
- **کاوه‌نگار** (Kavenegar)
- **ملی پیامک** (Melipayamak)
- **فراز اس‌ام‌اس** (Farazsms)
- **آموت اس‌ام‌اس** (Amootsms)

در فایل `.env`:
```env
SMS_ENABLED=true
SMS_API_URL=https://api.kavenegar.com/v1/YOUR_KEY/sms/send.json
SMS_API_KEY=your_api_key
SMS_SENDER_NUMBER=1000xxx
```

## 🔒 امنیت

- رمزهای عبور با bcrypt (12 rounds) هش می‌شوند
- JWT در کوکی httpOnly ذخیره می‌شود
- تمامی ورودی‌ها اعتبارسنجی می‌شوند
- رمزهای ایرانی (09XXXXXXXXX) تأیید می‌شوند
- هیچ اطلاعات حساسی در کد کلاینت وجود ندارد

## 🌐 استقرار (Deployment)

### روی VPS یا سرور لینوکس:

```bash
# ساخت پروژه
npm run build

# اجرا با PM2
npm install -g pm2
pm2 start "npm start" --name consulting-website
pm2 save
pm2 startup
```

### تنظیم Nginx (اختیاری):
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 📞 پشتیبانی

برای هرگونه سوال یا مشکل، با مرکز مشاوره تحصیلی دکتر اکبرزاده سقای تماس بگیرید.

---

© تمامی حقوق برای مرکز مشاوره تحصیلی دکتر اکبرزاده سقای محفوظ است
