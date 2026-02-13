# 👨‍💻 ملاحظات المطور | Developer Notes

## نظام الدردشة - فوري FAWRI

---

## 🏗️ البنية المعمارية | Architecture

### Three-Tier Architecture

```
┌─────────────────┐
│    Frontend     │  ChatSystem Component
│   (React/TS)    │
└────────┬────────┘
         │
         │ HTTPS/REST
         │
┌────────▼────────┐
│     Server      │  Hono Web Server
│   (Deno/TS)     │  /chat endpoints
└────────┬────────┘
         │
         │ KV Store
         │
┌────────▼────────┐
│    Database     │  Supabase
│   (PostgreSQL)  │  kv_store table
└─────────────────┘
```

---

## 🔧 كيفية إضافة ميزات جديدة | Adding New Features

### مثال: إضافة إرسال الصور | Example: Adding Image Sharing

#### 1. Backend - إضافة Endpoint جديد

```typescript
// في supabase/functions/server/index.tsx

app.post("/make-server-a7c3985e/chat/upload-image", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user || error) {
      return c.json({ error: 'غير مصرح' }, 401);
    }

    // استلام الصورة
    const formData = await c.req.formData();
    const file = formData.get('image');
    
    // رفع إلى Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('chat-images')
      .upload(`${user.id}/${Date.now()}.jpg`, file);
    
    if (uploadError) {
      return c.json({ error: 'فشل رفع الصورة' }, 500);
    }

    // الحصول على رابط الصورة
    const { data: urlData } = await supabase.storage
      .from('chat-images')
      .createSignedUrl(uploadData.path, 3600 * 24 * 7); // أسبوع

    return c.json({ imageUrl: urlData.signedUrl });
  } catch (error) {
    console.error('Upload image error:', error);
    return c.json({ error: 'خطأ في الخادم' }, 500);
  }
});
```

#### 2. Frontend - إضافة وظيفة الرفع

```typescript
// في components/chat/ChatSystem.tsx

const uploadImage = async (file: File) => {
  try {
    const formData = new FormData();
    formData.append('image', file);

    const response = await fetch(
      `https://${projectId}.supabase.co/functions/v1/make-server-a7c3985e/chat/upload-image`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        },
        body: formData
      }
    );

    const data = await response.json();
    return data.imageUrl;
  } catch (error) {
    console.error('Upload error:', error);
    throw error;
  }
};

const sendImageMessage = async (imageUrl: string) => {
  await sendMessage({
    conversationId: activeConversation.id,
    content: imageUrl,
    type: 'image'
  });
};
```

#### 3. UI - إضافة زر الرفع

```tsx
<Button 
  variant="outline" 
  size="sm" 
  className="p-2"
  onClick={() => fileInputRef.current?.click()}
>
  <ImageIcon className="h-4 w-4" />
</Button>

<input
  ref={fileInputRef}
  type="file"
  accept="image/*"
  className="hidden"
  onChange={handleImageSelect}
/>
```

---

## 📊 Data Flow

### إرسال رسالة | Sending a Message

```
User Types Message
        ↓
   Send Button Clicked
        ↓
   sendMessage() called
        ↓
   POST /chat/send
        ↓
   Server validates user
        ↓
   Save to KV Store
        ↓
   Return message object
        ↓
   Update local state
        ↓
   UI shows new message
```

---

## 🔐 Authentication Flow

### كيفية التعامل مع المصادقة | Handling Authentication

```typescript
// الحصول على Access Token
const session = authHelpers.getSession();
const accessToken = session?.session?.access_token;

// إرسال مع كل طلب
headers: {
  'Authorization': `Bearer ${accessToken}`
}

// التحقق في السيرفر
const accessToken = c.req.header('Authorization')?.split(' ')[1];
const { data: { user }, error } = await supabase.auth.getUser(accessToken);

if (!user || error) {
  return c.json({ error: 'غير مصرح' }, 401);
}
```

---

## 💾 Data Storage

### KV Store Structure

```typescript
// Conversation Key
`conv:${userId1}:${userId2}` → Conversation Object

// Message Key
`msg:${conversationId}:${timestamp}:${random}` → Message Object

// User Conversations Index
`user_conversations:${userId}:${conversationId}` → conversationId

// User Profile
`user_profile:${userId}` → Profile Object
```

---

## 🎨 UI Components Breakdown

### ChatSystem Component Structure

```
ChatSystem
├── Floating Button (with unread badge)
│
└── Dialog (Modal)
    ├── Sidebar (Conversations List)
    │   ├── Search Bar
    │   ├── New Chat Button
    │   └── Conversation Items
    │       ├── Avatar
    │       ├── Name & Type Badge
    │       ├── Last Message
    │       ├── Timestamp
    │       └── Unread Counter
    │
    └── Main Area (Active Chat)
        ├── Header
        │   ├── Back Button (mobile)
        │   ├── User Info
        │   └── Action Buttons (call, video, more)
        │
        ├── Messages Area
        │   └── Message Items
        │       ├── Avatar (received)
        │       ├── Content Bubble
        │       └── Timestamp
        │
        └── Input Area
            ├── Attachment Button
            ├── Image Button
            ├── Text Input (with emoji button)
            └── Send Button
```

---

## 🔄 State Management

### Local State في ChatSystem

```typescript
const [isOpen, setIsOpen] = useState(false);
// حالة فتح/إغلاق نافذة الدردشة

const [conversations, setConversations] = useState<Conversation[]>([]);
// قائمة جميع المحادثات

const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
// المحادثة المفتوحة حالياً

const [messages, setMessages] = useState<Message[]>([]);
// رسائل المحادثة النشطة

const [messageInput, setMessageInput] = useState('');
// نص الرسالة الحالية

const [loading, setLoading] = useState(false);
// حالة التحميل

const [searchQuery, setSearchQuery] = useState('');
// نص البحث

const [searchResults, setSearchResults] = useState<User[]>([]);
// نتائج البحث

const [showNewChat, setShowNewChat] = useState(false);
// عرض شاشة البحث عن مستخدمين

const [totalUnread, setTotalUnread] = useState(0);
// إجمالي الرسائل غير المقروءة

const [polling, setPolling] = useState<NodeJS.Timeout | null>(null);
// Interval للتحديث التلقائي
```

---

## ⚡ Performance Optimization

### Best Practices

1. **Polling Strategy**
```typescript
// ابدأ polling فقط عند فتح الدردشة
useEffect(() => {
  if (isOpen) {
    const interval = setInterval(() => {
      loadConversations();
      if (activeConversation) {
        loadMessages(activeConversation.id);
      }
    }, 5000);
    
    return () => clearInterval(interval);
  }
}, [isOpen, activeConversation?.id]);
```

2. **Lazy Loading**
```typescript
// تحميل الرسائل فقط عند فتح المحادثة
const openConversation = (conversation: Conversation) => {
  setActiveConversation(conversation);
  loadMessages(conversation.id); // تحميل عند الطلب
};
```

3. **Debounced Search**
```typescript
// استخدم debounce للبحث
const debouncedSearch = useMemo(
  () => debounce((query: string) => searchUsers(query), 300),
  []
);
```

4. **Memoization**
```typescript
// استخدم useMemo للحسابات الثقيلة
const sortedConversations = useMemo(() => {
  return conversations.sort((a, b) => 
    new Date(b.lastMessageTime).getTime() - 
    new Date(a.lastMessageTime).getTime()
  );
}, [conversations]);
```

---

## 🐛 Error Handling

### Best Practices

```typescript
// 1. Try-Catch في كل async function
const loadConversations = async () => {
  try {
    const response = await fetch(url);
    // ...
  } catch (error) {
    console.error('Error loading conversations:', error);
    // عرض رسالة للمستخدم
    toast.error(t('error_occurred'));
  }
};

// 2. التحقق من الاستجابة
if (!response.ok) {
  throw new Error(data.error || 'Request failed');
}

// 3. معالجة حالات محددة
if (response.status === 401) {
  // غير مصرح - redirect للدخول
  authHelpers.signOut();
  window.location.reload();
} else if (response.status === 404) {
  // غير موجود
  toast.error('المحادثة غير موجودة');
}
```

---

## 🧪 Testing Tips

### Manual Testing Checklist

```typescript
// 1. اختبر السيناريوهات الأساسية
✓ إنشاء محادثة جديدة
✓ إرسال رسالة
✓ استقبال رسالة
✓ تحديد كمقروء

// 2. اختبر حالات الخطأ
✓ رسالة فارغة
✓ مستخدم غير موجود
✓ انقطاع الإنترنت
✓ session منتهي

// 3. اختبر الأداء
✓ قائمة محادثات طويلة
✓ محادثة بمئات الرسائل
✓ البحث بنتائج كثيرة
✓ استخدام على شبكة بطيئة

// 4. اختبر التوافق
✓ أحجام شاشات مختلفة
✓ متصفحات مختلفة
✓ RTL و LTR
✓ اللغات الثلاث
```

---

## 📝 Code Style Guidelines

### TypeScript Types

```typescript
// استخدم interfaces للأشياء المعقدة
interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  timestamp: string;
}

// استخدم type للأشياء البسيطة
type MessageType = 'text' | 'image' | 'location';

// استخدم enums للثوابت
enum UserType {
  Customer = 'customer',
  Driver = 'driver',
  Merchant = 'merchant'
}
```

### Naming Conventions

```typescript
// Components: PascalCase
ChatSystem, MessageItem, ConversationList

// Functions: camelCase
loadConversations, sendMessage, markAsRead

// Constants: UPPER_SNAKE_CASE
const MAX_MESSAGE_LENGTH = 1000;
const POLLING_INTERVAL = 5000;

// Variables: camelCase
const activeConversation = ...;
const messageInput = ...;
```

---

## 🔮 Future Enhancements - Implementation Guide

### 1. WebSocket للوقت الفعلي الحقيقي

```typescript
// استخدم Supabase Realtime
const channel = supabase
  .channel('chat-messages')
  .on('postgres_changes', 
    { 
      event: 'INSERT', 
      schema: 'public', 
      table: 'messages' 
    },
    (payload) => {
      // تحديث الرسائل فوراً
      setMessages(prev => [...prev, payload.new]);
    }
  )
  .subscribe();
```

### 2. مؤشر الكتابة

```typescript
// Backend
app.post("/chat/typing", async (c) => {
  const { conversationId, isTyping } = await c.req.json();
  
  // بث الحالة للمشاركين الآخرين
  await broadcast('typing-status', {
    conversationId,
    userId: user.id,
    isTyping
  });
  
  return c.json({ success: true });
});

// Frontend
const handleTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
  setMessageInput(e.target.value);
  
  // أرسل حالة الكتابة
  debouncedTypingStatus(true);
};
```

### 3. رسائل صوتية

```typescript
// استخدم Web Audio API
const recordAudio = async () => {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const mediaRecorder = new MediaRecorder(stream);
  
  // ...logic
  
  mediaRecorder.ondataavailable = (e) => {
    // رفع الملف الصوتي
    uploadAudioMessage(e.data);
  };
};
```

---

## 🛡️ Security Best Practices

### Input Validation

```typescript
// في Backend
const validateMessage = (content: string) => {
  if (!content || typeof content !== 'string') {
    throw new Error('محتوى غير صالح');
  }
  
  if (content.length > 5000) {
    throw new Error('الرسالة طويلة جداً');
  }
  
  // منع XSS
  const sanitized = content
    .replace(/</g, '<')
    .replace(/>/g, '>');
  
  return sanitized;
};
```

### Rate Limiting

```typescript
// حد عدد الرسائل في الدقيقة
const rateLimitKey = `rate_limit:${userId}`;
const count = await kv.get(rateLimitKey) || 0;

if (count > 30) {
  return c.json({ error: 'تم تجاوز الحد المسموح' }, 429);
}

await kv.set(rateLimitKey, count + 1, { ex: 60 }); // expire في دقيقة
```

---

## 📚 Helpful Resources

### Documentation
- [Supabase Docs](https://supabase.com/docs)
- [Hono.js Docs](https://hono.dev/)
- [React TypeScript](https://react-typescript-cheatsheet.netlify.app/)

### Tools
- [Postman](https://www.postman.com/) - API testing
- [React DevTools](https://react.dev/learn/react-developer-tools)
- [TypeScript Playground](https://www.typescriptlang.org/play)

---

## 🎯 Common Pitfalls to Avoid

### ❌ Don't Do This

```typescript
// 1. لا تنس معالجة الأخطاء
const sendMessage = async () => {
  const response = await fetch(url); // ❌ no error handling
  const data = await response.json();
};

// 2. لا تخزن بيانات حساسة في localStorage
localStorage.setItem('password', password); // ❌ never!

// 3. لا تثق في المدخلات من المستخدم
const query = userInput; // ❌ validate first
await db.query(query);

// 4. لا تنس تنظيف useEffect
useEffect(() => {
  const interval = setInterval(...);
  // ❌ forgot to return cleanup function
});
```

### ✅ Do This Instead

```typescript
// 1. معالجة الأخطاء دائماً
const sendMessage = async () => {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed');
    const data = await response.json();
  } catch (error) {
    console.error(error);
    toast.error('حدث خطأ');
  }
};

// 2. استخدم طرق آمنة للتخزين
// استخدم httpOnly cookies أو secure session storage

// 3. تحقق من المدخلات
const sanitizedQuery = validateAndSanitize(userInput);
await db.query(sanitizedQuery);

// 4. نظف دائماً
useEffect(() => {
  const interval = setInterval(...);
  return () => clearInterval(interval); // ✅
}, []);
```

---

## 🎓 Learning Path

### للمطورين الجدد | For New Developers

1. **فهم البنية الأساسية**
   - اقرأ ChatSystem.tsx
   - افهم Data Flow
   - راجع server endpoints

2. **ابدأ بتعديلات صغيرة**
   - غيّر الألوان
   - أضف نص جديد
   - عدّل التصميم

3. **أضف ميزات بسيطة**
   - عداد الأحرف
   - تأكيد الحذف
   - Emoji shortcuts

4. **ميزات متقدمة**
   - WebSocket
   - File sharing
   - Group chat

---

## 💡 Pro Tips

```typescript
// 1. استخدم constants للقيم المكررة
const POLLING_INTERVAL = 5000;
const MAX_MESSAGE_LENGTH = 1000;

// 2. استخدم helper functions
const formatTime = (timestamp: string) => {
  // logic here
};

// 3. استخدم custom hooks
const useChat = (conversationId: string) => {
  const [messages, setMessages] = useState([]);
  // ...
  return { messages, sendMessage, loading };
};

// 4. استخدم TypeScript بشكل كامل
interface Props {
  userId: string;
  onClose: () => void;
}

// 5. استخدم async/await بدلاً من .then()
// ✅ Clean
const data = await fetchData();

// ❌ Messy
fetchData().then(data => { ... });
```

---

## 📞 Need Help?

للأسئلة والمساعدة:
For questions and assistance:

**Developer:** ©KAWAMLEH
**Documentation:** See related guides
**Code:** Review implementation files

---

## ✅ Checklist قبل Deploy

```
□ جميع الأخطاء معالجة
□ التحقق من المدخلات يعمل
□ الترجمات كاملة
□ التصميم متجاوب
□ الأداء محسّن
□ الأمان مراجع
□ الكود نظيف ومنظم
□ التوثيق محدّث
□ الاختبارات تمر
□ لا console.log في production
```

---

**Happy Coding! 🚀**

تذكر: الكود النظيف هو كود يسهل قراءته وصيانته.
Remember: Clean code is code that's easy to read and maintain.

---

© 2025 فوري FAWRI - Developer Notes
Developed by ©KAWAMLEH
