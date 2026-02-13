import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import { createClient } from "jsr:@supabase/supabase-js@2";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Initialize Supabase client for server operations
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

// Health check endpoint
app.get("/make-server-a7c3985e/health", (c) => {
  return c.json({ status: "ok" });
});

// Authentication endpoints
app.post("/make-server-a7c3985e/auth/signup", async (c) => {
  try {
    const { email, password, name, phoneNumber, userType, userSubtype, city } = await c.req.json();

    // Validate required fields
    if (!email || !password || !name || !phoneNumber || !userType || !city) {
      return c.json({ error: 'جميع الحقول مطلوبة' }, 400);
    }

    // Create user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { 
        full_name: name,
        phone: phoneNumber,
        user_type: userType,
        user_subtype: userSubtype || null,
        city: city
      },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (authError) {
      console.error('Supabase auth error during signup:', authError);
      
      // Handle common errors in Arabic
      if (authError.message.includes('already registered')) {
        return c.json({ error: 'البريد الإلكتروني مستخدم بالفعل' }, 400);
      } else if (authError.message.includes('password')) {
        return c.json({ error: 'كلمة المرور ضعيفة جداً' }, 400);
      } else if (authError.message.includes('email')) {
        return c.json({ error: 'البريد الإلكتروني غير صحيح' }, 400);
      }
      
      return c.json({ error: 'خطأ في إنشاء الحساب' }, 400);
    }

    const userId = authData.user!.id;

    // Create user profile in KV store
    const profileData = {
      user_id: userId,
      email,
      full_name: name,
      phone_number: phoneNumber,
      user_type: userType,
      user_subtype: userSubtype || null,
      city,
      status: 'active',
      rating: userType === 'driver' ? 5.0 : null,
      total_rides: userType === 'driver' ? 0 : null,
      total_earnings: userType === 'driver' ? 0 : null,
      verification_status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    await kv.set(`user_profile:${userId}`, profileData);

    // Create type-specific data
    if (userType === 'driver') {
      const driverData = {
        driver_id: userId,
        vehicle_type: null,
        license_number: null,
        vehicle_plate: null,
        is_online: false,
        current_location: null,
        total_trips: 0,
        rating: 5.0,
        earnings_today: 0,
        status: 'offline'
      };
      await kv.set(`driver:${userId}`, driverData);
    } else if (userType === 'merchant') {
      const merchantData = {
        merchant_id: userId,
        store_name: name,
        store_type: userSubtype || 'general',
        total_products: 0,
        total_orders: 0,
        total_revenue: 0,
        store_status: 'active',
        verification_status: 'pending'
      };
      await kv.set(`merchant:${userId}`, merchantData);
    }

    console.log(`User registered successfully: ${email} (${userType})`);

    return c.json({
      message: 'تم إنشاء الحساب بنجاح',
      user: {
        id: userId,
        email: authData.user!.email,
        full_name: name,
        user_type: userType
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    return c.json({ error: 'خطأ في الخادم الداخلي' }, 500);
  }
});

app.post("/make-server-a7c3985e/auth/login", async (c) => {
  try {
    const { email, password } = await c.req.json();

    if (!email || !password) {
      return c.json({ error: 'البريد الإلكتروني وكلمة المرور مطلوبان' }, 400);
    }

    // Sign in with Supabase
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      console.error('Supabase auth error during login:', authError);
      
      if (authError.message.includes('Invalid login credentials')) {
        return c.json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' }, 401);
      } else if (authError.message.includes('Email not confirmed')) {
        return c.json({ error: 'يرجى تأكيد البريد الإلكتروني أولاً' }, 401);
      }
      
      return c.json({ error: 'خطأ في تسجيل الدخول' }, 401);
    }

    const userId = authData.user!.id;

    // Get user profile from KV store
    const profile = await kv.get(`user_profile:${userId}`);
    
    if (!profile) {
      console.error(`Profile not found for user: ${userId}`);
      return c.json({ error: 'ملف المستخدم غير موجود' }, 404);
    }

    // Update last login
    profile.last_login = new Date().toISOString();
    profile.updated_at = new Date().toISOString();
    await kv.set(`user_profile:${userId}`, profile);

    console.log(`User logged in successfully: ${email} (${profile.user_type})`);

    return c.json({
      message: 'تم تسجيل الدخول بنجاح',
      session: authData.session,
      user: authData.user,
      profile: profile
    });

  } catch (error) {
    console.error('Login error:', error);
    return c.json({ error: 'خطأ في الخادم الداخلي' }, 500);
  }
});

app.post("/make-server-a7c3985e/auth/logout", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (accessToken && accessToken !== Deno.env.get('SUPABASE_ANON_KEY')) {
      // Get user to log the logout
      const { data: { user }, error } = await supabase.auth.getUser(accessToken);
      if (user) {
        console.log(`User logged out: ${user.email}`);
      }
      
      // Sign out from Supabase
      await supabase.auth.admin.signOut(accessToken);
    }

    return c.json({ message: 'تم تسجيل الخروج بنجاح' });
  } catch (error) {
    console.error('Logout error:', error);
    return c.json({ error: 'خطأ في تسجيل الخروج' }, 500);
  }
});

// Profile endpoints
app.get("/make-server-a7c3985e/profile/:userId", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const userId = c.req.param('userId');
    
    // Verify user is authenticated
    if (!accessToken || accessToken === Deno.env.get('SUPABASE_ANON_KEY')) {
      return c.json({ error: 'يجب تسجيل الدخول أولاً' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (!user || error) {
      return c.json({ error: 'غير مصرح' }, 401);
    }

    // Users can only access their own profile
    if (user.id !== userId) {
      return c.json({ error: 'غير مصرح بالوصول لهذا الملف' }, 403);
    }

    const profile = await kv.get(`user_profile:${userId}`);
    if (!profile) {
      return c.json({ error: 'الملف غير موجود' }, 404);
    }

    return c.json({ profile });
  } catch (error) {
    console.error('Get profile error:', error);
    return c.json({ error: 'خطأ في الخادم الداخلي' }, 500);
  }
});

app.put("/make-server-a7c3985e/profile/update", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken || accessToken === Deno.env.get('SUPABASE_ANON_KEY')) {
      return c.json({ error: 'يجب تسجيل الدخول أولاً' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (!user || error) {
      return c.json({ error: 'غير مصرح' }, 401);
    }

    const updates = await c.req.json();
    const userId = user.id;

    const currentProfile = await kv.get(`user_profile:${userId}`);
    if (!currentProfile) {
      return c.json({ error: 'الملف غير موجود' }, 404);
    }

    // Update profile
    const updatedProfile = {
      ...currentProfile,
      ...updates,
      user_id: userId, // Ensure this can't be changed
      updated_at: new Date().toISOString()
    };

    await kv.set(`user_profile:${userId}`, updatedProfile);

    return c.json({ 
      message: 'تم تحديث الملف بنجاح',
      profile: updatedProfile 
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return c.json({ error: 'خطأ في الخادم الداخلي' }, 500);
  }
});

// Dashboard stats endpoint
app.get("/make-server-a7c3985e/stats/dashboard", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken || accessToken === Deno.env.get('SUPABASE_ANON_KEY')) {
      return c.json({ error: 'يجب تسجيل الدخول أولاً' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (!user || error) {
      return c.json({ error: 'غير مصرح' }, 401);
    }

    const profile = await kv.get(`user_profile:${user.id}`);
    if (!profile) {
      return c.json({ error: 'الملف غير موجود' }, 404);
    }

    let stats = {};

    if (profile.user_type === 'driver') {
      const driverData = await kv.get(`driver:${user.id}`) || {};
      stats = {
        total_trips: driverData.total_trips || 0,
        earnings_today: driverData.earnings_today || 0,
        rating: driverData.rating || 5.0,
        status: driverData.status || 'offline'
      };
    } else if (profile.user_type === 'merchant') {
      const merchantData = await kv.get(`merchant:${user.id}`) || {};
      stats = {
        total_products: merchantData.total_products || 0,
        total_orders: merchantData.total_orders || 0,
        total_revenue: merchantData.total_revenue || 0,
        store_status: merchantData.store_status || 'active'
      };
    } else if (profile.user_type === 'customer') {
      // Get customer rides and orders count
      const customerRides = await kv.getByPrefix(`ride:customer:${user.id}`) || [];
      const customerOrders = await kv.getByPrefix(`order:customer:${user.id}`) || [];
      
      stats = {
        total_rides: customerRides.length,
        total_orders: customerOrders.length,
        account_status: profile.status || 'active'
      };
    }

    return c.json({ stats });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return c.json({ error: 'خطأ في الخادم الداخلي' }, 500);
  }
});

// ==================== CHAT ENDPOINTS ====================

// Get or create conversation between two users
app.post("/make-server-a7c3985e/chat/conversation", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken || accessToken === Deno.env.get('SUPABASE_ANON_KEY')) {
      return c.json({ error: 'يجب تسجيل الدخول أولاً' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (!user || error) {
      return c.json({ error: 'غير مصرح' }, 401);
    }

    const { participantId } = await c.req.json();
    
    if (!participantId) {
      return c.json({ error: 'معرف المشارك مطلوب' }, 400);
    }

    // Create unique conversation ID based on both user IDs (sorted to ensure consistency)
    const userIds = [user.id, participantId].sort();
    const conversationId = `conv:${userIds[0]}:${userIds[1]}`;

    // Check if conversation already exists
    let conversation = await kv.get(conversationId);

    if (!conversation) {
      // Get participant profile
      const participantProfile = await kv.get(`user_profile:${participantId}`);
      const userProfile = await kv.get(`user_profile:${user.id}`);

      // Create new conversation
      conversation = {
        id: conversationId,
        participants: [
          {
            userId: user.id,
            name: userProfile?.full_name || 'User',
            userType: userProfile?.user_type || 'customer',
            avatar: null
          },
          {
            userId: participantId,
            name: participantProfile?.full_name || 'User',
            userType: participantProfile?.user_type || 'customer',
            avatar: null
          }
        ],
        lastMessage: null,
        lastMessageTime: new Date().toISOString(),
        unreadCount: {
          [user.id]: 0,
          [participantId]: 0
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await kv.set(conversationId, conversation);
      
      // Add to user's conversation lists
      await kv.set(`user_conversations:${user.id}:${conversationId}`, conversationId);
      await kv.set(`user_conversations:${participantId}:${conversationId}`, conversationId);
    }

    return c.json({ conversation });
  } catch (error) {
    console.error('Get/Create conversation error:', error);
    return c.json({ error: 'خطأ في الخادم الداخلي' }, 500);
  }
});

// Get all conversations for a user
app.get("/make-server-a7c3985e/chat/conversations", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken || accessToken === Deno.env.get('SUPABASE_ANON_KEY')) {
      return c.json({ error: 'يجب تسجيل الدخول أولاً' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (!user || error) {
      return c.json({ error: 'غير مصرح' }, 401);
    }

    // Get all conversation IDs for this user
    const conversationIds = await kv.getByPrefix(`user_conversations:${user.id}:`);
    
    // Get full conversation data
    const conversations = [];
    for (const id of conversationIds) {
      const conversation = await kv.get(id);
      if (conversation) {
        conversations.push(conversation);
      }
    }

    // Sort by last message time
    conversations.sort((a, b) => 
      new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime()
    );

    return c.json({ conversations });
  } catch (error) {
    console.error('Get conversations error:', error);
    return c.json({ error: 'خطأ في الخادم الداخلي' }, 500);
  }
});

// Send a message
app.post("/make-server-a7c3985e/chat/send", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken || accessToken === Deno.env.get('SUPABASE_ANON_KEY')) {
      return c.json({ error: 'يجب تسجيل الدخول أولاً' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (!user || error) {
      return c.json({ error: 'غير مصرح' }, 401);
    }

    const { conversationId, content, type = 'text' } = await c.req.json();
    
    if (!conversationId || !content) {
      return c.json({ error: 'معرف المحادثة والمحتو�� مطلوبان' }, 400);
    }

    // Get conversation
    const conversation = await kv.get(conversationId);
    if (!conversation) {
      return c.json({ error: 'المحادثة غير موجودة' }, 404);
    }

    // Verify user is participant
    const isParticipant = conversation.participants.some((p: any) => p.userId === user.id);
    if (!isParticipant) {
      return c.json({ error: 'غير مصرح' }, 403);
    }

    // Get sender profile
    const senderProfile = await kv.get(`user_profile:${user.id}`);

    // Create message
    const messageId = `msg:${conversationId}:${Date.now()}:${Math.random().toString(36).substr(2, 9)}`;
    const message = {
      id: messageId,
      conversationId,
      senderId: user.id,
      senderName: senderProfile?.full_name || 'User',
      content,
      type,
      timestamp: new Date().toISOString(),
      status: 'sent',
      readBy: [user.id]
    };

    await kv.set(messageId, message);

    // Update conversation
    const otherParticipant = conversation.participants.find((p: any) => p.userId !== user.id);
    conversation.lastMessage = content;
    conversation.lastMessageTime = message.timestamp;
    conversation.updatedAt = message.timestamp;
    
    // Increment unread count for other participant
    if (otherParticipant) {
      conversation.unreadCount[otherParticipant.userId] = 
        (conversation.unreadCount[otherParticipant.userId] || 0) + 1;
    }

    await kv.set(conversationId, conversation);

    return c.json({ message, conversation });
  } catch (error) {
    console.error('Send message error:', error);
    return c.json({ error: 'خطأ في الخادم الداخلي' }, 500);
  }
});

// Get messages for a conversation
app.get("/make-server-a7c3985e/chat/messages/:conversationId", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken || accessToken === Deno.env.get('SUPABASE_ANON_KEY')) {
      return c.json({ error: 'يجب تسجيل الدخول أولاً' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (!user || error) {
      return c.json({ error: 'غير مصرح' }, 401);
    }

    const conversationId = c.req.param('conversationId');

    // Get conversation
    const conversation = await kv.get(conversationId);
    if (!conversation) {
      return c.json({ error: 'المحادثة غير موجودة' }, 404);
    }

    // Verify user is participant
    const isParticipant = conversation.participants.some((p: any) => p.userId === user.id);
    if (!isParticipant) {
      return c.json({ error: 'غير مصرح' }, 403);
    }

    // Get all messages for this conversation
    const messages = await kv.getByPrefix(`msg:${conversationId}:`);
    
    // Sort messages by timestamp
    const sortedMessages = messages.sort((a: any, b: any) => 
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    return c.json({ messages: sortedMessages });
  } catch (error) {
    console.error('Get messages error:', error);
    return c.json({ error: 'خطأ في الخادم الداخلي' }, 500);
  }
});

// Mark conversation as read
app.post("/make-server-a7c3985e/chat/mark-read", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken || accessToken === Deno.env.get('SUPABASE_ANON_KEY')) {
      return c.json({ error: 'يجب تسجيل الدخول أولاً' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (!user || error) {
      return c.json({ error: 'غير مصرح' }, 401);
    }

    const { conversationId } = await c.req.json();
    
    if (!conversationId) {
      return c.json({ error: 'معرف المحادثة مطلوب' }, 400);
    }

    // Get conversation
    const conversation = await kv.get(conversationId);
    if (!conversation) {
      return c.json({ error: 'المحادثة غير موجودة' }, 404);
    }

    // Reset unread count for this user
    conversation.unreadCount[user.id] = 0;
    await kv.set(conversationId, conversation);

    return c.json({ message: 'تم تحديد المحادثة كمقروءة' });
  } catch (error) {
    console.error('Mark read error:', error);
    return c.json({ error: 'خطأ في الخادم الداخلي' }, 500);
  }
});

// Search for users to chat with
app.get("/make-server-a7c3985e/chat/search-users", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken || accessToken === Deno.env.get('SUPABASE_ANON_KEY')) {
      return c.json({ error: 'يجب تسجيل الدخول أولاً' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (!user || error) {
      return c.json({ error: 'غير مصرح' }, 401);
    }

    const query = c.req.query('q') || '';
    const userType = c.req.query('type') || 'all';

    // Get all user profiles
    const allProfiles = await kv.getByPrefix('user_profile:');
    
    // Filter profiles (exclude current user)
    let filteredProfiles = allProfiles.filter((profile: any) => {
      if (profile.user_id === user.id) return false;
      
      // Filter by user type if specified
      if (userType !== 'all' && profile.user_type !== userType) return false;
      
      // Search by name or email
      if (query) {
        const searchQuery = query.toLowerCase();
        const nameMatch = profile.full_name?.toLowerCase().includes(searchQuery);
        const emailMatch = profile.email?.toLowerCase().includes(searchQuery);
        return nameMatch || emailMatch;
      }
      
      return true;
    });

    // Limit results
    filteredProfiles = filteredProfiles.slice(0, 20);

    // Format response
    const users = filteredProfiles.map((profile: any) => ({
      userId: profile.user_id,
      name: profile.full_name,
      email: profile.email,
      userType: profile.user_type,
      avatar: null
    }));

    return c.json({ users });
  } catch (error) {
    console.error('Search users error:', error);
    return c.json({ error: 'خطأ في الخادم الداخلي' }, 500);
  }
});

// Create demo accounts endpoint (for testing)
app.post("/make-server-a7c3985e/auth/create-demo-accounts", async (c) => {
  try {
    const demoAccounts = [
      {
        email: 'customer@fawri.test',
        password: 'Customer123!',
        name: 'أحمد الزبون',
        phoneNumber: '+970599123456',
        userType: 'customer' as const,
        city: 'رام الله'
      },
      {
        email: 'driver@fawri.test',
        password: 'Driver123!',
        name: 'محمد السائق',
        phoneNumber: '+970599234567',
        userType: 'driver' as const,
        city: 'القدس'
      },
      {
        email: 'merchant@fawri.test',
        password: 'Merchant123!',
        name: 'متجر فوري',
        phoneNumber: '+970599345678',
        userType: 'merchant' as const,
        userSubtype: 'restaurant',
        city: 'رام الله'
      }
    ];

    const results = [];

    for (const account of demoAccounts) {
      try {
        // Check if user already exists
        const { data: existingUser } = await supabase.auth.admin.getUserByEmail(account.email);
        
        if (existingUser) {
          results.push({
            email: account.email,
            status: 'exists',
            message: `الحساب ${account.email} موجود بالفعل`
          });
          continue;
        }

        // Create user
        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
          email: account.email,
          password: account.password,
          user_metadata: {
            full_name: account.name,
            phone: account.phoneNumber,
            user_type: account.userType,
            user_subtype: account.userSubtype || null,
            city: account.city
          },
          email_confirm: true
        });

        if (authError) {
          results.push({
            email: account.email,
            status: 'error',
            message: authError.message
          });
          continue;
        }

        const userId = authData.user!.id;

        // Create profile
        const profileData = {
          user_id: userId,
          email: account.email,
          full_name: account.name,
          phone_number: account.phoneNumber,
          user_type: account.userType,
          user_subtype: account.userSubtype || null,
          city: account.city,
          status: 'active',
          rating: account.userType === 'driver' ? 5.0 : null,
          total_rides: account.userType === 'driver' ? 0 : null,
          total_earnings: account.userType === 'driver' ? 0 : null,
          verification_status: 'verified',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };

        await kv.set(`user_profile:${userId}`, profileData);

        // Create type-specific data
        if (account.userType === 'driver') {
          const driverData = {
            driver_id: userId,
            vehicle_type: 'sedan',
            license_number: 'DEMO123',
            vehicle_plate: 'ABC-123',
            is_online: false,
            current_location: null,
            total_trips: 0,
            rating: 5.0,
            earnings_today: 0,
            status: 'offline'
          };
          await kv.set(`driver:${userId}`, driverData);
        } else if (account.userType === 'merchant') {
          const merchantData = {
            merchant_id: userId,
            store_name: account.name,
            store_type: account.userSubtype || 'general',
            total_products: 0,
            total_orders: 0,
            total_revenue: 0,
            store_status: 'active',
            verification_status: 'verified'
          };
          await kv.set(`merchant:${userId}`, merchantData);
        }

        results.push({
          email: account.email,
          status: 'created',
          message: `تم إنشاء ${account.email} بنجاح`,
          credentials: {
            email: account.email,
            password: account.password,
            userType: account.userType
          }
        });

      } catch (error: any) {
        results.push({
          email: account.email,
          status: 'error',
          message: error.message
        });
      }
    }

    console.log('Demo accounts creation completed:', results);

    return c.json({
      message: 'اكتملت عملية إنشاء الحسابات التجريبية',
      results,
      usage: 'استخدم هذه الحسابات لتسجيل الدخول والاختبار'
    });

  } catch (error) {
    console.error('Demo accounts creation error:', error);
    return c.json({ error: 'خطأ في إنشاء الحسابات التجريبية' }, 500);
  }
});

Deno.serve(app.fetch);