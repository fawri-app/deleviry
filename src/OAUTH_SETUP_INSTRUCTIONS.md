# 🔐 تعليمات إعداد OAuth - FAWRI App

## نظرة عامة

تم إضافة أزرار تسجيل الدخول عبر **Google** و **Facebook** بنجاح إلى تطبيق FAWRI لجميع أنواع المستخدمين (الزبون، السائق، التاجر). لتفعيل هذه الميزة بالكامل، يجب إعداد OAuth في Supabase.

---

## ⚡ الوصول السريع لدليل الإعداد

يمكنك الوصول إلى دليل الإعداد المفصل داخل التطبيق:

1. افتح التطبيق
2. في صفحة اختيار نوع الحساب، انقر على زر **"إعداد OAuth"** في الأسفل
3. سيفتح دليل تفاعلي خطوة بخطوة باللغة العربية والإنجليزية

---

## 📋 متطلبات الإعداد

### 1. Google OAuth Setup

**الخطوات:**

1. **افتح Google Cloud Console**
   - اذهب إلى: https://console.cloud.google.com/apis/credentials
   - سجل الدخول بحساب Google الخاص بك

2. **أنشئ OAuth 2.0 Client ID**
   - اضغط على "Create Credentials"
   - اختر "OAuth 2.0 Client ID"
   - نوع التطبيق: **Web application**
   - الاسم: `FAWRI App`

3. **أضف Authorized Redirect URIs**
   ```
   https://[your-project-id].supabase.co/auth/v1/callback
   ```
   استبدل `[your-project-id]` برقم مشروع Supabase الخاص بك

4. **انسخ البيانات**
   - Client ID
   - Client Secret

5. **افتح Supabase Dashboard**
   - اذهب إلى: Authentication → Providers → Google
   - فعّل Google Provider
   - الصق Client ID و Client Secret
   - احفظ التغييرات

**الدليل الرسمي:**
https://supabase.com/docs/guides/auth/social-login/auth-google

---

### 2. Facebook OAuth Setup

**الخطوات:**

1. **افتح Facebook Developers**
   - اذهب إلى: https://developers.facebook.com/apps
   - سجل الدخول بحساب Facebook الخاص بك

2. **أنشئ تطبيق Facebook جديد**
   - اضغط على "Create App"
   - نوع التطبيق: **Consumer**
   - اسم التطبيق: `FAWRI`
   - البريد الإلكتروني للتواصل: بريدك الإلكتروني

3. **أضف Facebook Login**
   - من قائمة Products، ابحث عن "Facebook Login"
   - اضغط "Set Up"
   - اختر "Web"

4. **إعدادات Facebook Login**
   - اذهب إلى: Settings → Basic
   - انسخ:
     - App ID
     - App Secret
   - اذهب إلى: Facebook Login → Settings
   - في "Valid OAuth Redirect URIs"، أضف:
   ```
   https://[your-project-id].supabase.co/auth/v1/callback
   ```

5. **افتح Supabase Dashboard**
   - اذهب إلى: Authentication → Providers → Facebook
   - فعّل Facebook Provider
   - الصق App ID و App Secret
   - احفظ التغييرات

6. **اجعل التطبيق عاماً (Production)**
   - في Facebook Developer Dashboard
   - اذهب إلى: App Mode
   - غيّر من "Development" إلى "Live"

**الدليل الرسمي:**
https://supabase.com/docs/guides/auth/social-login/auth-facebook

---

## 🔧 كيفية عمل OAuth في FAWRI

### تدفق التسجيل/الدخول:

1. **المستخدم ينقر على زر Google أو Facebook**
   - يتم تخزين نوع المستخدم (customer/driver/merchant) في localStorage
   - يتم إعادة توجيه المستخدم إلى صفحة تسجيل الدخول لـ Google/Facebook

2. **المستخدم يوافق على الأذونات**
   - يسمح للتطبيق بالوصول للمعلومات الأساسية

3. **إعادة التوجيه إلى FAWRI**
   - يتم استرجاع البيانات من Google/Facebook
   - يتم إنشاء session في Supabase
   - يتم تسجيل دخول المستخدم تلقائياً

4. **إنشاء الملف الشخصي**
   - يتم إنشاء ملف شخصي للمستخدم في قاعدة البيانات
   - يتم توجيه المستخدم إلى Dashboard المناسب

---

## ✅ التحقق من نجاح الإعداد

بعد إكمال الإعداد:

1. افتح التطبيق
2. اختر نوع حساب (زبون، سائق، أو تاجر)
3. انقر على زر "Google" أو "Facebook"
4. إذا تم إعادة التوجيه لصفحة تسجيل الدخول، الإعداد ناجح ✓
5. إذا ظهرت رسالة خطأ "Provider is not enabled"، راجع الخطوات أعلاه

---

## 🚨 حل المشاكل الشائعة

### خطأ: "Provider is not enabled"
**الحل:**
- تأكد من تفعيل Provider في Supabase Dashboard
- تأكد من حفظ Client ID/Secret بشكل صحيح

### خطأ: "Redirect URI mismatch"
**الحل:**
- تأكد من أن Redirect URI في Google/Facebook يطابق تماماً:
  ```
  https://[your-project-id].supabase.co/auth/v1/callback
  ```

### خطأ: "Invalid Client ID"
**الحل:**
- تحقق من Client ID و Client Secret
- تأكد من عدم وجود مسافات إضافية عند النسخ

### لا يعمل Facebook في Development Mode
**الحل:**
- غيّر Facebook App إلى "Live" mode
- أضف حسابك كـ "App Tester" إذا كنت في Development mode

---

## 📱 الميزات المتوفرة

### ✅ تم التنفيذ:

- ✓ أزرار Google و Facebook في صفحات تسجيل الدخول والتسجيل
- ✓ معالج OAuth Callback في App.tsx
- ✓ تخزين نوع المستخدم قبل OAuth redirect
- ✓ إنشاء ملف شخصي تلقائي بعد OAuth
- ✓ دعم جميع أنواع المستخدمين (customer, driver, merchant)
- ✓ دعم اللغات الثلاث (العربية، الإنجليزية، العبرية)
- ✓ دليل إعداد تفاعلي داخل التطبيق
- ✓ رسائل توضيحية وإشعارات

---

## 🔐 الأمان

- يتم تخزين Session في localStorage بشكل آمن
- Client Secret لا يتم تسريبه للـ frontend
- جميع الطلبات تستخدم HTTPS
- يتم التحقق من المستخدم في كل طلب API

---

## 📞 الدعم

إذا واجهت أي مشاكل:

1. راجع الدليل التفاعلي داخل التطبيق
2. راجع وثائق Supabase الرسمية
3. تحقق من console.log في المتصفح لمزيد من التفاصيل

---

## 🎉 ملاحظات نهائية

- **مهم:** بدون إعداد OAuth في Supabase، ستظهر رسالة خطأ عند النقر على الأزرار
- الإعداد يستغرق حوالي 10-15 دقيقة لكل provider
- بعد الإعداد، سيعمل OAuth لجميع المستخدمين تلقائياً
- لا حاجة لإعادة نشر التطبيق بعد إعداد OAuth

---

**©KAWAMLEH - FAWRI Development Team**
