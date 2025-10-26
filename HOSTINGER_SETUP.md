# 🚀 Hostinger Deployment Guide

## 📋 خطوات النشر على Hostinger

### 1. إعداد Hostinger Panel

#### أ) إنشاء Node.js App:
1. ادخل على **hPanel** في Hostinger
2. اذهب إلى **Advanced** → **Node.js**
3. اضغط **Create Node.js App**
4. اختر **Node.js version 18+**
5. اختر **Domain** الخاص بك

#### ب) إعداد Environment Variables:
```bash
NODE_ENV=production
PORT=5000
CLIENT_URL=https://yourdomain.com
MONGODB_URI=mongodb+srv://c27952001_db_user:L0nl0HGzUhB3fauv@cluster0.rgvtbea.mongodb.net/client
JWT_ACCESS_SECRET=your_super_secure_production_access_key_2024_change_this
JWT_REFRESH_SECRET=your_super_secure_production_refresh_key_2024_change_this
ACCESS_TOKEN_EXPIRES=1d
REFRESH_TOKEN_EXPIRES=7d
COOKIE_SECURE=true
COOKIE_SAME_SITE=strict
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

### 2. رفع الملفات

#### أ) استخدام File Manager:
1. اذهب إلى **File Manager** في hPanel
2. ارفع كل ملفات المشروع إلى مجلد **public_html**
3. تأكد من رفع مجلد **backend** كاملاً

#### ب) أو استخدام Git:
```bash
git clone https://github.com/yourusername/your-repo.git
cd your-repo
chmod +x deploy.sh
./deploy.sh
```

### 3. إعداد قاعدة البيانات

#### أ) MongoDB Atlas:
1. ادخل على [MongoDB Atlas](https://cloud.mongodb.com)
2. اذهب إلى **Network Access**
3. أضف **IP Address** الخاص بـ Hostinger
4. أو استخدم **0.0.0.0/0** للسماح من أي مكان (أقل أماناً)

#### ب) أو استخدم MongoDB Hosted:
- Hostinger يوفر MongoDB hosting
- أو استخدم MongoDB Atlas (مجاني)

### 4. إعداد Cloudinary

#### أ) إنشاء حساب Cloudinary:
1. ادخل على [Cloudinary](https://cloudinary.com)
2. أنشئ حساب جديد
3. احصل على **Cloud Name**, **API Key**, **API Secret**
4. أضفهم في Environment Variables

### 5. تشغيل التطبيق

#### أ) في Hostinger Panel:
1. اذهب إلى **Node.js App**
2. اضغط **Start App**
3. تأكد من أن **Port** هو 5000

#### ب) أو عبر Terminal:
```bash
cd backend
npm start
```

### 6. إعداد Domain

#### أ) ربط Domain:
1. في **Domains** اضبط **A Record** ليشير للـ IP
2. أو استخدم **CNAME** للـ subdomain

#### ب) SSL Certificate:
1. Hostinger يوفر SSL مجاني
2. فعّل **SSL** من **SSL/TLS** في hPanel

## 🔒 نصائح الأمان

### 1. Environment Variables:
- **لا تشارك** ملف `.env` أبداً
- استخدم **مفاتيح قوية** للـ JWT
- غيّر **مفاتيح MongoDB** إذا لزم الأمر

### 2. CORS Settings:
```javascript
origin: process.env.CLIENT_URL || "https://yourdomain.com"
```

### 3. Rate Limiting:
- مُفعّل بالفعل في الكود
- 100 request كل 15 دقيقة في البرودكشن

### 4. Security Headers:
- **Helmet** مُفعّل
- **XSS Protection** مُفعّل
- **MongoDB Sanitization** مُفعّل

## 🐛 Troubleshooting

### مشاكل شائعة:

#### 1. Port Issues:
```bash
# تأكد من أن Port 5000 متاح
netstat -tulpn | grep :5000
```

#### 2. Database Connection:
```bash
# تأكد من MongoDB connection
node -e "console.log(process.env.MONGODB_URI)"
```

#### 3. Build Issues:
```bash
# إعادة بناء المشروع
npm run build
```

## 📞 الدعم

إذا واجهت مشاكل:
1. تحقق من **Logs** في Hostinger Panel
2. تأكد من **Environment Variables**
3. تحقق من **Database Connection**
4. تأكد من **Cloudinary Settings**

---
**ملاحظة:** تأكد من تغيير جميع المفاتيح الافتراضية قبل النشر!
