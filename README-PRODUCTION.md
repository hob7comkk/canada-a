# 🚀 Client Management System - Production Deployment

## 📋 نظرة عامة

نظام إدارة العملاء للخدمات المهاجرة - جاهز للنشر على Hostinger

## 🔧 المتطلبات

- **Node.js** 18+ 
- **MongoDB** (Atlas أو Hosted)
- **Cloudinary** account
- **Hostinger** hosting account

## 📁 هيكل المشروع

```
client/
├── backend/                 # Backend API
│   ├── controllers/         # API Controllers
│   ├── models/            # Database Models
│   ├── routes/            # API Routes
│   ├── middlewares/       # Security Middlewares
│   ├── utils/             # Utilities
│   ├── server.js          # Main server file
│   └── package.json       # Backend dependencies
├── src/                   # Frontend React App
│   ├── components/        # React Components
│   ├── pages/             # Page Components
│   ├── services/          # API Services
│   └── store/             # Redux Store
├── dist/                  # Built frontend (generated)
└── deploy.sh              # Deployment script
```

## 🚀 خطوات النشر السريع

### 1. إعداد البيئة المحلية:
```bash
# Clone المشروع
git clone <your-repo>
cd client

# تشغيل سكريبت النشر
chmod +x deploy.sh
./deploy.sh
```

### 2. رفع الملفات لـ Hostinger:
1. ارفع كل الملفات إلى **public_html**
2. تأكد من رفع مجلد **backend** كاملاً

### 3. إعداد Hostinger:
1. أنشئ **Node.js App** في hPanel
2. أضف **Environment Variables**
3. ابدأ التطبيق

## 🔒 إعدادات الأمان

### Environment Variables المطلوبة:
```bash
NODE_ENV=production
PORT=5000
CLIENT_URL=https://yourdomain.com
MONGODB_URI=mongodb+srv://...
JWT_ACCESS_SECRET=your_secure_key
JWT_REFRESH_SECRET=your_secure_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### نصائح الأمان:
- ✅ **Helmet** للأمان
- ✅ **Rate Limiting** 
- ✅ **CORS** محكم
- ✅ **XSS Protection**
- ✅ **MongoDB Sanitization**
- ✅ **HttpOnly Cookies**

## 📊 المميزات

### Frontend:
- ✅ **React 18** مع Vite
- ✅ **Redux Toolkit** لإدارة الحالة
- ✅ **React Router** للتنقل
- ✅ **Tailwind CSS** للتصميم
- ✅ **Responsive Design**
- ✅ **RTL Support** للعربية
- ✅ **Auto-refresh** كل 5 ثوان
- ✅ **Pagination** للعملاء

### Backend:
- ✅ **Express.js** API
- ✅ **MongoDB** مع Mongoose
- ✅ **JWT Authentication**
- ✅ **File Upload** مع Cloudinary
- ✅ **Security Middlewares**
- ✅ **Error Handling**
- ✅ **Auto-cleanup** للملفات

## 🎯 الصفحات المتاحة

### Admin Pages:
- `/admin/dashboard` - لوحة التحكم
- `/admin/details/:id` - تفاصيل العميل
- `/admin/documents/:id` - وثائق العميل
- `/admin/stages/:id` - مراحل العميل

### Client Pages:
- `/client/landing` - الصفحة الرئيسية للعميل
- `/client/details` - تفاصيل العميل
- `/client/documents` - وثائق العميل
- `/client/stages` - مراحل العميل

## 🔧 الصيانة

### تحديث المشروع:
```bash
git pull origin main
./deploy.sh
```

### مراقبة الأداء:
- تحقق من **Logs** في Hostinger Panel
- راقب **Database Performance**
- تحقق من **Cloudinary Usage**

## 📞 الدعم

للحصول على المساعدة:
1. تحقق من **HOSTINGER_SETUP.md**
2. راجع **Logs** في Hostinger
3. تأكد من **Environment Variables**

---
**ملاحظة:** تأكد من تغيير جميع المفاتيح الافتراضية قبل النشر!
