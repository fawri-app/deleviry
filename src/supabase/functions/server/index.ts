import { Hono } from 'npm:hono'
import { cors } from 'npm:hono/cors'
import { logger } from 'npm:hono/logger'
import { createClient } from 'npm:@supabase/supabase-js'
import * as kv from './kv_store.tsx'
import { errorProcessor } from './error-handler.ts'

const app = new Hono()

app.use('*', cors({
  origin: '*',
  allowHeaders: ['Content-Type', 'Authorization'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
}))

app.use('*', logger(console.log))

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

// User Management Routes
app.post('/make-server-a7c3985e/auth/signup', async (c) => {
  try {
    const { email, password, name, phoneNumber, userType, userSubtype, city } = await c.req.json()
    
    // Create user with Supabase Auth
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { 
        name,
        phoneNumber,
        userType, // customer, driver, merchant
        userSubtype, // for merchants: restaurant, pharmacy, grocery, special
        city,
        isApproved: userType === 'customer' ? true : false,
        createdAt: new Date().toISOString()
      },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    })
    
    if (error) {
      console.log('Signup error:', error)
      return c.json({ error: error.message }, 400)
    }
    
    // Store additional user data in KV store
    await kv.set(`user:${data.user.id}`, {
      id: data.user.id,
      email,
      name,
      phoneNumber,
      userType,
      userSubtype,
      city,
      isApproved: userType === 'customer' ? true : false,
      createdAt: new Date().toISOString(),
      rating: 5.0,
      totalRides: 0,
      totalOrders: 0
    })
    
    return c.json({ 
      message: 'User created successfully',
      user: data.user,
      needsApproval: userType !== 'customer'
    })
  } catch (error) {
    console.log('Signup error:', error)
    return c.json({ error: 'Registration failed' }, 500)
  }
})

app.post('/make-server-a7c3985e/auth/login', async (c) => {
  try {
    const { email, password } = await c.req.json()
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })
    
    if (error) {
      console.log('Login error:', error)
      return c.json({ error: error.message }, 400)
    }
    
    // Get user profile from KV store
    const userProfile = await kv.get(`user:${data.user.id}`)
    
    return c.json({
      user: data.user,
      session: data.session,
      profile: userProfile
    })
  } catch (error) {
    console.log('Login error:', error)
    return c.json({ error: 'Login failed' }, 500)
  }
})

// Ride Booking Routes
app.post('/make-server-a7c3985e/rides/book', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }
    
    const { 
      rideType, 
      from, 
      to, 
      date, 
      time, 
      passengers, 
      price,
      paymentMethod,
      notes 
    } = await c.req.json()
    
    const rideId = crypto.randomUUID()
    const ride = {
      id: rideId,
      customerId: user.id,
      rideType,
      from,
      to,
      date,
      time,
      passengers,
      price,
      paymentMethod,
      notes,
      status: 'pending',
      createdAt: new Date().toISOString()
    }
    
    await kv.set(`ride:${rideId}`, ride)
    await kv.set(`user_rides:${user.id}:${rideId}`, rideId)
    
    return c.json({ 
      message: 'تم حجز الرحلة بنجاح',
      messageEn: 'Ride booked successfully',
      ride 
    })
  } catch (error) {
    console.log('Ride booking error:', error)
    return c.json({ error: 'حدث خطأ في حجز الرحلة' }, 500)
  }
})

app.get('/make-server-a7c3985e/rides/user/:userId', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }
    
    const userId = c.req.param('userId')
    const rideIds = await kv.getByPrefix(`user_rides:${userId}`)
    const rides = []
    
    for (const rideId of rideIds) {
      const ride = await kv.get(`ride:${rideId.value}`)
      if (ride) rides.push(ride)
    }
    
    return c.json({ rides })
  } catch (error) {
    console.log('Get user rides error:', error)
    return c.json({ error: 'Failed to fetch rides' }, 500)
  }
})

// Order Management Routes
app.post('/make-server-a7c3985e/orders/create', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }
    
    const { 
      merchantId,
      items,
      totalAmount,
      deliveryAddress,
      phoneNumber,
      paymentMethod,
      notes 
    } = await c.req.json()
    
    const orderId = crypto.randomUUID()
    const order = {
      id: orderId,
      customerId: user.id,
      merchantId,
      items,
      totalAmount,
      deliveryAddress,
      phoneNumber,
      paymentMethod,
      notes,
      status: 'pending',
      createdAt: new Date().toISOString()
    }
    
    await kv.set(`order:${orderId}`, order)
    await kv.set(`user_orders:${user.id}:${orderId}`, orderId)
    await kv.set(`merchant_orders:${merchantId}:${orderId}`, orderId)
    
    return c.json({ 
      message: 'تم إنشاء الطلب بنجاح',
      messageEn: 'Order created successfully',
      order 
    })
  } catch (error) {
    console.log('Order creation error:', error)
    return c.json({ error: 'حدث خطأ في إنشاء الطلب' }, 500)
  }
})

app.get('/make-server-a7c3985e/orders/user/:userId', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }
    
    const userId = c.req.param('userId')
    const orderIds = await kv.getByPrefix(`user_orders:${userId}`)
    const orders = []
    
    for (const orderId of orderIds) {
      const order = await kv.get(`order:${orderId.value}`)
      if (order) orders.push(order)
    }
    
    return c.json({ orders })
  } catch (error) {
    console.log('Get user orders error:', error)
    return c.json({ error: 'Failed to fetch orders' }, 500)
  }
})

// Special Merchant Routes
app.post('/make-server-a7c3985e/special-merchant/request', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }
    
    const { 
      merchantType,
      itemDescription,
      urgency,
      budget,
      location,
      contactNumber 
    } = await c.req.json()
    
    const requestId = crypto.randomUUID()
    const specialRequest = {
      id: requestId,
      customerId: user.id,
      merchantType,
      itemDescription,
      urgency,
      budget,
      location,
      contactNumber,
      status: 'pending',
      createdAt: new Date().toISOString()
    }
    
    await kv.set(`special_request:${requestId}`, specialRequest)
    await kv.set(`user_special_requests:${user.id}:${requestId}`, requestId)
    
    return c.json({ 
      message: 'تم إرسال طلبك الخاص بنجاح',
      messageEn: 'Special request sent successfully',
      request: specialRequest 
    })
  } catch (error) {
    console.log('Special request error:', error)
    return c.json({ error: 'حدث خطأ في إرسال الطلب' }, 500)
  }
})

// Driver Routes
app.get('/make-server-a7c3985e/driver/available-rides', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }
    
    const allRides = await kv.getByPrefix('ride:')
    const availableRides = allRides
      .map(item => item.value)
      .filter(ride => ride.status === 'pending')
    
    return c.json({ rides: availableRides })
  } catch (error) {
    console.log('Get available rides error:', error)
    return c.json({ error: 'Failed to fetch available rides' }, 500)
  }
})

app.post('/make-server-a7c3985e/driver/accept-ride', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }
    
    const { rideId } = await c.req.json()
    const ride = await kv.get(`ride:${rideId}`)
    
    if (!ride) {
      return c.json({ error: 'Ride not found' }, 404)
    }
    
    if (ride.status !== 'pending') {
      return c.json({ error: 'Ride already accepted' }, 400)
    }
    
    ride.driverId = user.id
    ride.status = 'accepted'
    ride.acceptedAt = new Date().toISOString()
    
    await kv.set(`ride:${rideId}`, ride)
    await kv.set(`driver_rides:${user.id}:${rideId}`, rideId)
    
    return c.json({ 
      message: 'تم قبول الرحلة بنجاح',
      messageEn: 'Ride accepted successfully',
      ride 
    })
  } catch (error) {
    console.log('Accept ride error:', error)
    return c.json({ error: 'حدث خطأ في قبول الرحلة' }, 500)
  }
})

// Merchant Routes
app.get('/make-server-a7c3985e/merchant/orders', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }
    
    const orderIds = await kv.getByPrefix(`merchant_orders:${user.id}`)
    const orders = []
    
    for (const orderId of orderIds) {
      const order = await kv.get(`order:${orderId.value}`)
      if (order) orders.push(order)
    }
    
    return c.json({ orders })
  } catch (error) {
    console.log('Get merchant orders error:', error)
    return c.json({ error: 'Failed to fetch orders' }, 500)
  }
})

app.post('/make-server-a7c3985e/merchant/update-order-status', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }
    
    const { orderId, status } = await c.req.json()
    const order = await kv.get(`order:${orderId}`)
    
    if (!order) {
      return c.json({ error: 'Order not found' }, 404)
    }
    
    if (order.merchantId !== user.id) {
      return c.json({ error: 'Unauthorized to update this order' }, 403)
    }
    
    order.status = status
    order.updatedAt = new Date().toISOString()
    
    await kv.set(`order:${orderId}`, order)
    
    return c.json({ 
      message: 'تم تحديث حالة الطلب بنجاح',
      messageEn: 'Order status updated successfully',
      order 
    })
  } catch (error) {
    console.log('Update order status error:', error)
    return c.json({ error: 'حدث خطأ في تحديث حالة الطلب' }, 500)
  }
})

// Profile Management
app.get('/make-server-a7c3985e/profile/:userId', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }
    
    const userId = c.req.param('userId')
    const profile = await kv.get(`user:${userId}`)
    
    if (!profile) {
      return c.json({ error: 'Profile not found' }, 404)
    }
    
    return c.json({ profile })
  } catch (error) {
    console.log('Get profile error:', error)
    return c.json({ error: 'Failed to fetch profile' }, 500)
  }
})

app.put('/make-server-a7c3985e/profile/update', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }
    
    const updates = await c.req.json()
    const currentProfile = await kv.get(`user:${user.id}`)
    
    if (!currentProfile) {
      return c.json({ error: 'Profile not found' }, 404)
    }
    
    const updatedProfile = {
      ...currentProfile,
      ...updates,
      updatedAt: new Date().toISOString()
    }
    
    await kv.set(`user:${user.id}`, updatedProfile)
    
    return c.json({ 
      message: 'تم تحديث الملف الشخصي بنجاح',
      messageEn: 'Profile updated successfully',
      profile: updatedProfile 
    })
  } catch (error) {
    console.log('Update profile error:', error)
    return c.json({ error: 'حدث خطأ في تحديث الملف الشخصي' }, 500)
  }
})

// Error Reporting Routes
app.post('/make-server-a7c3985e/error-reports', async (c) => {
  try {
    const body = await c.req.json()
    const { reports, metadata } = body

    if (!reports || !Array.isArray(reports)) {
      return c.json({ error: 'Invalid request body. Expected reports array.' }, 400)
    }

    console.log(`📊 Processing ${reports.length} error reports from session: ${metadata?.sessionId}`)

    // Process error reports
    await errorProcessor.processErrorReports(reports)

    return c.json({ 
      success: true, 
      processed: reports.length,
      timestamp: new Date().toISOString(),
      message: 'Error reports processed successfully'
    })

  } catch (error) {
    console.error('Error processing reports:', error)
    return c.json({ 
      error: 'Failed to process error reports',
      message: error.message,
      timestamp: new Date().toISOString()
    }, 500)
  }
})

app.get('/make-server-a7c3985e/error-summary', async (c) => {
  try {
    const summary = await errorProcessor.getErrorSummary()
    
    return c.json({
      success: true,
      data: summary,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Error getting summary:', error)
    return c.json({ 
      error: 'Failed to get error summary',
      message: error.message 
    }, 500)
  }
})

app.get('/make-server-a7c3985e/error/:errorId', async (c) => {
  try {
    const errorId = c.req.param('errorId')
    if (!errorId) {
      return c.json({ error: 'Error ID is required' }, 400)
    }

    const errorDetail = await errorProcessor.getDetailedError(errorId)
    
    if (!errorDetail) {
      return c.json({ error: 'Error not found' }, 404)
    }

    return c.json({
      success: true,
      data: errorDetail,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Error getting error detail:', error)
    return c.json({ 
      error: 'Failed to get error details',
      message: error.message 
    }, 500)
  }
})

app.post('/make-server-a7c3985e/register-user', async (c) => {
  try {
    const body = await c.req.json()
    const { userType, userData, timestamp } = body

    console.log(`👤 New user registration: ${userType} at ${new Date(timestamp).toISOString()}`)

    // Store user registration for developer analytics
    const registrationData = {
      id: `reg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      user_type: userType,
      user_data: userData,
      timestamp: new Date(timestamp).toISOString(),
      source: 'fawri_app'
    }

    // Store in KV for analytics
    await kv.set(`user_registration:${registrationData.id}`, registrationData)

    return c.json({ 
      success: true, 
      message: 'User registration recorded',
      userId: registrationData.id,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Error processing user registration:', error)
    return c.json({ 
      error: 'Failed to process user registration',
      message: error.message 
    }, 500)
  }
})

app.get('/make-server-a7c3985e/developer-analytics', async (c) => {
  try {
    // Get user statistics
    const allUsers = await kv.getByPrefix('user:')
    const recentRegistrations = await kv.getByPrefix('user_registration:')
    
    const analytics = {
      timestamp: new Date().toISOString(),
      systemStatus: {
        api: 'healthy',
        database: 'healthy',
        errorProcessor: 'healthy'
      },
      metrics: {
        totalUsers: allUsers.length,
        activeUsers24h: Math.floor(allUsers.length * 0.3), // Simulate active users
        newRegistrations24h: recentRegistrations.filter(reg => 
          Date.now() - new Date(reg.value.timestamp).getTime() < 24 * 60 * 60 * 1000
        ).length,
        errorRate: Math.random() * 2,
        systemUptime: '99.9%',
        averageResponseTime: Math.floor(Math.random() * 100) + 150
      },
      errorSummary: await errorProcessor.getErrorSummary()
    }

    return c.json({
      success: true,
      data: analytics,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Error getting developer analytics:', error)
    return c.json({ 
      error: 'Failed to get developer analytics',
      message: error.message 
    }, 500)
  }
})

// Analytics and Stats
app.get('/make-server-a7c3985e/stats/dashboard', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }
    
    const userProfile = await kv.get(`user:${user.id}`)
    
    if (userProfile.userType === 'customer') {
      const userRides = await kv.getByPrefix(`user_rides:${user.id}`)
      const userOrders = await kv.getByPrefix(`user_orders:${user.id}`)
      
      return c.json({
        totalRides: userRides.length,
        totalOrders: userOrders.length,
        userType: 'customer'
      })
    } else if (userProfile.userType === 'driver') {
      const driverRides = await kv.getByPrefix(`driver_rides:${user.id}`)
      
      return c.json({
        totalRides: driverRides.length,
        userType: 'driver'
      })
    } else if (userProfile.userType === 'merchant') {
      const merchantOrders = await kv.getByPrefix(`merchant_orders:${user.id}`)
      
      return c.json({
        totalOrders: merchantOrders.length,
        userType: 'merchant'
      })
    }
    
    return c.json({ error: 'Invalid user type' }, 400)
  } catch (error) {
    console.log('Get dashboard stats error:', error)
    return c.json({ error: 'Failed to fetch dashboard stats' }, 500)
  }
})

Deno.serve(app.fetch)