# 👨‍💻 دليل المطور - نظام التصميم الجديد
## تطبيق فوري FAWRI - إصدار 2025

---

## 📚 **جدول المحتويات**

1. [مقدمة](#مقدمة)
2. [نظام الألوان](#نظام-الألوان)
3. [المكونات المحسّنة](#المكونات-المحسنة)
4. [الأنماط المخصصة](#الأنماط-المخصصة)
5. [أفضل الممارسات](#أفضل-الممارسات)
6. [أمثلة عملية](#أمثلة-عملية)

---

## 🎯 **مقدمة**

مرحباً بك في دليل المطور لنظام التصميم المحدّث لتطبيق فوري! هذا الدليل يساعدك على استخدام المكونات والأنماط الجديدة بشكل فعّال.

### ما الجديد؟
- ✨ نظام ألوان محدّث بالكامل
- 🎨 تدرجات لونية حديثة
- 🔘 أزرار تفاعلية محسّنة
- 📝 حقول إدخال عصرية
- 🎴 بطاقات Glass Morphism
- 🏷️ شارات ديناميكية

---

## 🎨 **نظام الألوان**

### الألوان الأساسية

```css
/* الألوان المتاحة */
--primary: #ff7043          /* البرتقالي الرئيسي */
--primary-secondary: #ff9557 /* البرتقالي الثانوي */
--primary-accent: #ff5370    /* اللون المميز */

/* ألوان العلامة التجارية */
--fawri-orange: #ff7043
--fawri-red: #ff5370
--fawri-gold: #ffdb4d
--fawri-blue: #56b4fc
--fawri-purple: #a855f7
--fawri-green: #34d399
--fawri-cyan: #06b6d4
--fawri-pink: #ec4899
```

### استخدام الألوان في الكود

```tsx
// في Tailwind Classes
<div className="bg-primary text-primary-foreground">
  محتوى بلون أساسي
</div>

// باستخدام متغيرات CSS
<div style={{ backgroundColor: 'var(--fawri-blue)' }}>
  محتوى بلون أزرق
</div>

// في الأنماط المباشرة
<div className="text-[#ff7043]">
  نص ملون
</div>
```

---

## 🔘 **الأزرار المحسّنة**

### الأنواع المتاحة

#### 1. الزر الأساسي (Default)
```tsx
import { Button } from './components/ui/button';

<Button variant="default">
  زر أساسي
</Button>
```
**الاستخدام:** للإجراءات الرئيسية والمهمة

#### 2. الزر التدميري (Destructive)
```tsx
<Button variant="destructive">
  حذف
</Button>
```
**الاستخدام:** لإجراءات الحذف والتحذيرات

#### 3. الزر الحدودي (Outline)
```tsx
<Button variant="outline">
  إلغاء
</Button>
```
**الاستخدام:** للإجراءات الثانوية

#### 4. الزر الثانوي (Secondary)
```tsx
<Button variant="secondary">
  معلومات إضافية
</Button>
```
**الاستخدام:** للمعلومات الإضافية

#### 5. الزر الشفاف (Ghost)
```tsx
<Button variant="ghost">
  تفاصيل
</Button>
```
**الاستخدام:** للروابط والإجراءات الخفيفة

### الأحجام المتاحة

```tsx
<Button size="sm">صغير</Button>
<Button size="default">عادي</Button>
<Button size="lg">كبير</Button>
<Button size="icon"><Icon /></Button>
```

### مثال كامل

```tsx
<div className="flex gap-4">
  <Button 
    variant="default" 
    size="lg"
    onClick={handleSubmit}
  >
    إرسال الطلب
  </Button>
  
  <Button 
    variant="outline"
    size="lg"
    onClick={handleCancel}
  >
    إلغاء
  </Button>
</div>
```

---

## 📝 **حقول الإدخال**

### الاستخدام الأساسي

```tsx
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';

<div className="space-y-2">
  <Label htmlFor="email">البريد الإلكتروني</Label>
  <Input 
    id="email"
    type="email"
    placeholder="example@fawri.com"
    className="fawri-input"
  />
</div>
```

### مع التحقق من الأخطاء

```tsx
const [email, setEmail] = useState('');
const [error, setError] = useState('');

<div className="space-y-2">
  <Label htmlFor="email">البريد الإلكتروني</Label>
  <Input 
    id="email"
    type="email"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    className={error ? 'border-destructive' : ''}
    aria-invalid={!!error}
  />
  {error && (
    <p className="text-sm text-destructive">{error}</p>
  )}
</div>
```

### Textarea مخصص

```tsx
<div className="space-y-2">
  <Label htmlFor="message">الرسالة</Label>
  <textarea
    id="message"
    className="fawri-textarea w-full"
    rows={4}
    placeholder="اكتب رسالتك هنا..."
  />
</div>
```

---

## 🎴 **البطاقات**

### بطاقة أساسية

```tsx
import { Card, CardHeader, CardTitle, CardContent } from './components/ui/card';

<Card className="card-modern">
  <CardHeader>
    <CardTitle>عنوان البطاقة</CardTitle>
  </CardHeader>
  <CardContent>
    <p>محتوى البطاقة</p>
  </CardContent>
</Card>
```

### بطاقة Glass Morphism

```tsx
<Card className="glass-dark">
  <CardContent className="p-6">
    <h3 className="text-xl mb-4">محتوى شفاف</h3>
    <p className="text-gray-300">نص مع تأثير Glass</p>
  </CardContent>
</Card>
```

### بطاقة FAWRI المميزة

```tsx
<Card className="card-fawri">
  <CardHeader>
    <CardTitle className="text-primary">عنوان مميز</CardTitle>
  </CardHeader>
  <CardContent>
    <div className="space-y-4">
      <p>محتوى خاص بعلامة FAWRI</p>
      <Button variant="default">إجراء</Button>
    </div>
  </CardContent>
</Card>
```

---

## 🏷️ **الشارات (Badges)**

### الأنواع

```tsx
import { Badge } from './components/ui/badge';

// شارة أساسية
<Badge variant="default">جديد</Badge>

// شارة ثانوية
<Badge variant="secondary">عادي</Badge>

// شارة تدميرية
<Badge variant="destructive">خطر</Badge>

// شارة حدودية
<Badge variant="outline">معلومات</Badge>
```

### مع أيقونات

```tsx
import { Star } from 'lucide-react';

<Badge variant="default" className="fawri-badge-primary">
  <Star className="w-3 h-3" />
  <span>مميز</span>
</Badge>
```

### الأنماط المخصصة

```tsx
<Badge className="fawri-badge-success">
  نجح ✓
</Badge>

<Badge className="fawri-badge-info">
  معلومة ℹ
</Badge>
```

---

## 🎭 **التأثيرات الحركية**

### Hover Effects

```tsx
// رفع العنصر
<div className="fawri-hover-lift">
  محتوى يرتفع عند المرور
</div>

// تكبير العنصر
<div className="fawri-hover-scale">
  محتوى يتكبر عند المرور
</div>

// توهج
<div className="fawri-hover-glow">
  محتوى متوهج
</div>
```

### العناصر القابلة للنقر

```tsx
<div 
  className="fawri-clickable cursor-pointer"
  onClick={handleClick}
>
  اضغط هنا
</div>
```

---

## 🌈 **التدرجات اللونية**

### التدرجات المتاحة

```tsx
// تدرج أساسي
<div className="bg-[var(--gradient-primary)] p-6 rounded-xl">
  محتوى بتدرج أساسي
</div>

// تدرج الأزرار
<div className="bg-[var(--gradient-button)] p-6 rounded-xl">
  محتوى بتدرج الأزرار
</div>

// تدرج النجاح
<div className="bg-[var(--gradient-success)] p-6 rounded-xl">
  محتوى بتدرج أخضر
</div>

// تدرج المعلومات
<div className="bg-[var(--gradient-info)] p-6 rounded-xl">
  محتوى بتدرج أزرق
</div>
```

### استخدام التدرجات في النصوص

```tsx
<h1 className="bg-gradient-to-r from-primary via-red-500 to-orange-500 bg-clip-text text-transparent">
  نص بتدرج لوني
</h1>
```

---

## 📱 **الاستجابة للموبايل**

### Breakpoints

```tsx
// استخدم هذه الأنماط للاستجابة
<div className="
  px-4 md:px-6 lg:px-8
  text-sm md:text-base lg:text-lg
  grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3
">
  محتوى استجابي
</div>
```

### أحجام الأزرار للموبايل

```tsx
<Button 
  className="w-full md:w-auto"
  size="default"
>
  زر استجابي
</Button>
```

---

## ✨ **أمثلة عملية**

### نموذج تسجيل دخول كامل

```tsx
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Card, CardHeader, CardTitle, CardContent } from './components/ui/card';

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <Card className="card-modern max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl text-center">
          تسجيل الدخول
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">البريد الإلكتروني</Label>
          <Input 
            id="email"
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="password">كلمة المرور</Label>
          <Input 
            id="password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        
        <Button 
          variant="default" 
          size="lg"
          className="w-full"
        >
          دخول
        </Button>
      </CardContent>
    </Card>
  );
}
```

### بطاقة خدمة تفاعلية

```tsx
import { Car, ChevronRight } from 'lucide-react';

function ServiceCard({ title, description, onClick }) {
  return (
    <Card 
      className="card-modern cursor-pointer fawri-hover-lift"
      onClick={onClick}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 bg-opacity-20 flex items-center justify-center">
            <Car className="w-6 h-6 text-blue-400" />
          </div>
          <Badge variant="default">جديد</Badge>
        </div>
        
        <h4 className="text-white font-semibold text-lg mb-2">
          {title}
        </h4>
        
        <p className="text-gray-400 text-sm mb-4">
          {description}
        </p>
        
        <div className="flex items-center justify-between">
          <span className="text-primary text-sm font-medium">
            اكتشف الآن
          </span>
          <ChevronRight className="w-4 h-4 text-primary" />
        </div>
      </CardContent>
    </Card>
  );
}
```

### قائمة إحصائيات

```tsx
import { TrendingUp, DollarSign, Users, Star } from 'lucide-react';

function StatsGrid() {
  const stats = [
    { 
      title: 'إجمالي الرحلات', 
      value: '1,234',
      icon: TrendingUp,
      color: 'text-blue-400'
    },
    { 
      title: 'الأرباح', 
      value: '$12,345',
      icon: DollarSign,
      color: 'text-green-400'
    },
    { 
      title: 'العملاء', 
      value: '567',
      icon: Users,
      color: 'text-purple-400'
    },
    { 
      title: 'التقييم', 
      value: '4.9',
      icon: Star,
      color: 'text-yellow-400'
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <Card key={index} className="glass-dark hover:border-primary/50 transition-all">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">{stat.title}</p>
                <p className="text-2xl font-bold text-white">{stat.value}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center">
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
```

---

## 🎯 **أفضل الممارسات**

### 1. استخدام الألوان

```tsx
// ✅ جيد
<Button variant="default">إجراء رئيسي</Button>
<Button variant="outline">إجراء ثانوي</Button>

// ❌ تجنب
<Button className="bg-red-500">زر مخصص</Button>
```

### 2. الاتساق في الأحجام

```tsx
// ✅ جيد
<div className="space-y-4">
  <Button size="lg">زر 1</Button>
  <Button size="lg">زر 2</Button>
</div>

// ❌ تجنب
<div className="space-y-4">
  <Button size="lg">زر 1</Button>
  <Button size="sm">زر 2</Button>
</div>
```

### 3. التباعد المتسق

```tsx
// ✅ جيد
<div className="space-y-6">
  <Card>محتوى 1</Card>
  <Card>محتوى 2</Card>
</div>

// ✅ أيضاً جيد
<div className="grid gap-6">
  <Card>محتوى 1</Card>
  <Card>محتوى 2</Card>
</div>
```

### 4. الاستجابة للموبايل

```tsx
// ✅ جيد
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {items.map(item => <Card key={item.id}>{item.content}</Card>)}
</div>
```

---

## 🔍 **تصحيح الأخطاء الشائعة**

### مشكلة: الألوان لا تظهر بشكل صحيح
```tsx
// ❌ خطأ
<div className="bg-primary-500"> // لا يوجد primary-500

// ✅ صحيح
<div className="bg-primary">
```

### مشكلة: التأثيرات الحركية لا تعمل
```tsx
// ❌ خطأ - نسيان transition
<div className="hover:scale-105">

// ✅ صحيح
<div className="transition-all duration-300 hover:scale-105">
```

### مشكلة: البطاقات غير متجاوبة
```tsx
// ❌ خطأ
<Card className="w-96">

// ✅ صحيح
<Card className="w-full max-w-md">
```

---

## 📚 **موارد إضافية**

### الوثائق
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Radix UI](https://www.radix-ui.com/)
- [Lucide Icons](https://lucide.dev/)

### الملفات المرجعية
- `/styles/globals.css` - جميع الأنماط المخصصة
- `/components/ui/` - مكونات UI الأساسية
- `/ENHANCEMENTS_SUMMARY.md` - ملخص التحسينات
- `/COMPREHENSIVE_REVIEW.md` - المراجعة الشاملة

---

## 🎓 **خلاصة**

هذا الدليل يغطي جميع المكونات والأنماط الجديدة في نظام التصميم. استخدم الأمثلة المقدمة كنقطة بداية وعدّل حسب احتياجاتك.

### نصائح سريعة:
- ✅ استخدم المكونات الجاهزة قدر الإمكان
- ✅ اتبع نظام الألوان المحدد
- ✅ حافظ على الاتساق في الأحجام والتباعد
- ✅ اختبر على أجهزة متعددة
- ✅ راجع الوثائق عند الحاجة

---

**© 2025 FAWRI TRANSPORT | Developer Guide by ©KAWAMLEH**
