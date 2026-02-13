# نظام الدردشة الفوري | FAWRI Chat System

## نظرة عامة | Overview

نظام دردشة شامل ومتكامل يسمح لجميع أنواع المستخدمين (الزبائن، السائقين، التجار) بالتواصل مع بعضهم البعض في الوقت الفعلي.

A comprehensive chat system that allows all user types (customers, drivers, merchants) to communicate with each other in real-time.

---

## المميزات الرئيسية | Key Features

### 1. دردشة فردية | One-to-One Chat
- محادثات خاصة بين أي مستخدمين
- Private conversations between any users

### 2. الوقت الفعلي | Real-time
- تحديث تلقائي للرسائل كل 5 ثواني
- Automatic message updates every 5 seconds
- إشعارات فورية للرسائل الجديدة
- Instant notifications for new messages

### 3. البحث عن المستخدمين | User Search
- البحث عن المستخدمين حسب الاسم أو البريد الإلكتروني
- Search for users by name or email
- تصفية حسب نوع المستخدم (زبون، سائق، تاجر)
- Filter by user type (customer, driver, merchant)

### 4. عداد الرسائل غير المقروءة | Unread Message Counter
- عرض عدد الرسائل غير المقروءة
- Display unread message count
- تحديد المحادثات غير المقروءة
- Mark unread conversations

### 5. دعم متعدد اللغات | Multi-language Support
- العربية | Arabic
- English | الإنجليزية
- עברית | العبرية

### 6. واجهة مستخدم عصرية | Modern UI
- تصميم متجاوب (Responsive)
- Responsive design
- دعم RTL/LTR
- RTL/LTR support
- أنيميشن سلس
- Smooth animations

---

## الاستخدام | Usage

### في لوحة التحكم | In Dashboard

يتم دمج نظام الدردشة تلقائياً في جميع لوحات التحكم:

The chat system is automatically integrated in all dashboards:

```tsx
<ChatSystem
  currentUserId={session.user.id}
  currentUserName={session.profile.full_name}
  currentUserType="customer" // or "driver" or "merchant"
/>
```

### فتح نافذة الدردشة | Opening Chat Window

- انقر على زر الدردشة العائم في أسفل اليسار
- Click the floating chat button at bottom-left
- يظهر عداد الرسائل غير المقروءة على الزر
- Unread message count appears on the button

### بدء محادثة جديدة | Starting New Conversation

1. انقر على أيقونة المستخدمين | Click users icon
2. ابحث عن المستخدم المطلوب | Search for the user
3. انقر على المستخدم لبدء المحادثة | Click user to start chat

### إرسال رسالة | Sending Message

1. اختر محادثة من القائمة | Select conversation from list
2. اكتب رسالتك | Type your message
3. اضغط Enter أو زر الإرسال | Press Enter or send button

---

## البنية التقنية | Technical Architecture

### Backend Endpoints

#### 1. إنشاء/الحصول على محادثة | Get/Create Conversation
```
POST /chat/conversation
Body: { participantId: string }
```

#### 2. قائمة المحادثات | List Conversations
```
GET /chat/conversations
```

#### 3. إرسال رسالة | Send Message
```
POST /chat/send
Body: { conversationId: string, content: string, type: 'text' }
```

#### 4. الحصول على الرسائل | Get Messages
```
GET /chat/messages/:conversationId
```

#### 5. تحديد كمقروء | Mark as Read
```
POST /chat/mark-read
Body: { conversationId: string }
```

#### 6. البحث عن مستخدمين | Search Users
```
GET /chat/search-users?q=searchQuery&type=userType
```

### Frontend Components

#### ChatSystem.tsx
المكون الرئيسي للدردشة | Main chat component
- إدارة الحالة | State management
- التفاعل مع API | API interaction
- واجهة المستخدم | User interface

---

## قاعدة البيانات | Database Structure

### Conversation Object
```typescript
{
  id: string                    // معرف المحادثة
  participants: Array<{         // المشاركون
    userId: string
    name: string
    userType: string
    avatar: string | null
  }>
  lastMessage: string | null    // آخر رسالة
  lastMessageTime: string       // وقت آخر رسالة
  unreadCount: {                // عدد غير المقروء
    [userId]: number
  }
  createdAt: string
  updatedAt: string
}
```

### Message Object
```typescript
{
  id: string
  conversationId: string
  senderId: string
  senderName: string
  content: string
  type: 'text' | 'image'
  timestamp: string
  status: 'sent' | 'delivered' | 'read'
  readBy: string[]
}
```

---

## الأمان | Security

### المصادقة | Authentication
- جميع الطلبات تتطلب access token
- All requests require access token
- التحقق من المستخدم في كل عملية
- User verification in every operation

### الخصوصية | Privacy
- المستخدمون يرون فقط محادثاتهم
- Users only see their conversations
- لا يمكن الوصول لمحادثات الآخرين
- Cannot access others' conversations

### التحقق | Validation
- التحقق من صحة البيانات المُدخلة
- Input data validation
- منع الرسائل الفارغة
- Prevent empty messages
- التحقق من المشاركين في المحادثة
- Verify conversation participants

---

## التحسينات المستقبلية | Future Enhancements

### قريباً | Coming Soon
- [ ] إرسال الصور | Image sharing
- [ ] إرسال الموقع | Location sharing  
- [ ] مؤشر الكتابة | Typing indicator
- [ ] رسائل صوتية | Voice messages
- [ ] مكالمات صوتية/فيديو | Audio/Video calls
- [ ] إرسال الملفات | File sharing
- [ ] الرموز التعبيرية | Emoji picker
- [ ] محادثات جماعية | Group chats
- [ ] حذف الرسائل | Delete messages
- [ ] تعديل الرسائل | Edit messages
- [ ] البحث في الرسائل | Search in messages
- [ ] الأرشفة | Archive conversations

---

## الدعم | Support

للحصول على الدعم أو الإبلاغ عن مشاكل:
For support or bug reports:

**المطور | Developer:** ©KAWAMLEH
**التطبيق | Application:** فوري FAWRI

---

## الترخيص | License

© 2025 فوري FAWRI - جميع الحقوق محفوظة
© 2025 FAWRI - All Rights Reserved

تطوير | Developed by: **©KAWAMLEH**
