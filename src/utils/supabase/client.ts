import { createClient } from '@supabase/supabase-js'
import { projectId, publicAnonKey } from './info'

// Create a single instance of the Supabase client
const supabaseUrl = `https://${projectId}.supabase.co`
const supabaseKey = publicAnonKey

export const supabase = createClient(supabaseUrl, supabaseKey)

// API Base URL for server requests
export const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-a7c3985e`

// Auth utilities
export const authHelpers = {
  async signUp(userData: {
    email: string
    password: string
    name: string
    phoneNumber: string
    userType: 'customer' | 'driver' | 'merchant'
    userSubtype?: string
    city: string
  }) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify(userData)
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Registration failed')
      }
      
      return data
    } catch (error) {
      console.error('Sign up error:', error)
      throw error
    }
  },

  async signIn(email: string, password: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({ email, password })
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Login failed')
      }
      
      // Store session data
      if (data.session) {
        localStorage.setItem('fawri-session', JSON.stringify(data.session))
        localStorage.setItem('fawri-user', JSON.stringify(data.user))
        localStorage.setItem('fawri-profile', JSON.stringify(data.profile))
      }
      
      return data
    } catch (error) {
      console.error('Sign in error:', error)
      throw error
    }
  },

  async signOut() {
    try {
      localStorage.removeItem('fawri-session')
      localStorage.removeItem('fawri-user')
      localStorage.removeItem('fawri-profile')
      
      // Also call Supabase signOut for completeness
      await supabase.auth.signOut()
    } catch (error) {
      console.error('Sign out error:', error)
    }
  },

  getSession() {
    try {
      const sessionData = localStorage.getItem('fawri-session')
      const userData = localStorage.getItem('fawri-user')
      const profileData = localStorage.getItem('fawri-profile')
      
      if (sessionData && userData && profileData) {
        return {
          session: JSON.parse(sessionData),
          user: JSON.parse(userData),
          profile: JSON.parse(profileData)
        }
      }
      
      return null
    } catch (error) {
      console.error('Get session error:', error)
      return null
    }
  },

  getAccessToken() {
    try {
      const sessionData = localStorage.getItem('fawri-session')
      if (sessionData) {
        const session = JSON.parse(sessionData)
        return session.access_token
      }
      return null
    } catch (error) {
      console.error('Get access token error:', error)
      return null
    }
  },

  async signInWithGoogle(userType: 'customer' | 'driver' | 'merchant') {
    try {
      // Store the user type before redirect
      localStorage.setItem('fawri-oauth-usertype', userType)
      
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          }
        }
      })

      if (error) throw error
      
      return data
    } catch (error) {
      console.error('Google sign in error:', error)
      throw error
    }
  },

  async signInWithFacebook(userType: 'customer' | 'driver' | 'merchant') {
    try {
      // Store the user type before redirect
      localStorage.setItem('fawri-oauth-usertype', userType)
      
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'facebook',
        options: {
          redirectTo: window.location.origin,
        }
      })

      if (error) throw error
      
      return data
    } catch (error) {
      console.error('Facebook sign in error:', error)
      throw error
    }
  },

  async handleOAuthCallback() {
    try {
      const { data: { session }, error } = await supabase.auth.getSession()
      
      if (error) throw error
      
      if (session) {
        const userType = localStorage.getItem('fawri-oauth-usertype') || 'customer'
        localStorage.removeItem('fawri-oauth-usertype')
        
        // Store session data
        localStorage.setItem('fawri-session', JSON.stringify(session))
        localStorage.setItem('fawri-user', JSON.stringify(session.user))
        
        // Create profile if needed
        const profileData = {
          userId: session.user.id,
          email: session.user.email,
          name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0],
          userType: userType,
          createdAt: new Date().toISOString()
        }
        
        localStorage.setItem('fawri-profile', JSON.stringify(profileData))
        
        return { session, userType, profile: profileData }
      }
      
      return null
    } catch (error) {
      console.error('OAuth callback error:', error)
      return null
    }
  }
}

// API utilities for making authenticated requests
export const apiHelpers = {
  async makeRequest(endpoint: string, options: RequestInit = {}) {
    try {
      const accessToken = authHelpers.getAccessToken()
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken || publicAnonKey}`,
        ...options.headers
      }

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || `Request failed with status ${response.status}`)
      }

      return data
    } catch (error) {
      console.error('API request error:', error)
      throw error
    }
  },

  // Ride booking
  async bookRide(rideData: {
    rideType: string
    from: string
    to: string
    date: string
    time: string
    passengers: number
    price: number
    paymentMethod: string
    notes?: string
  }) {
    return this.makeRequest('/rides/book', {
      method: 'POST',
      body: JSON.stringify(rideData)
    })
  },

  async getUserRides(userId: string) {
    return this.makeRequest(`/rides/user/${userId}`)
  },

  // Order management
  async createOrder(orderData: {
    merchantId: string
    items: any[]
    totalAmount: number
    deliveryAddress: string
    phoneNumber: string
    paymentMethod: string
    notes?: string
  }) {
    return this.makeRequest('/orders/create', {
      method: 'POST',
      body: JSON.stringify(orderData)
    })
  },

  async getUserOrders(userId: string) {
    return this.makeRequest(`/orders/user/${userId}`)
  },

  // Special merchant requests
  async createSpecialRequest(requestData: {
    merchantType: string
    itemDescription: string
    urgency: string
    budget: number
    location: string
    contactNumber: string
  }) {
    return this.makeRequest('/special-merchant/request', {
      method: 'POST',
      body: JSON.stringify(requestData)
    })
  },

  // Driver functions
  async getAvailableRides() {
    return this.makeRequest('/driver/available-rides')
  },

  async acceptRide(rideId: string) {
    return this.makeRequest('/driver/accept-ride', {
      method: 'POST',
      body: JSON.stringify({ rideId })
    })
  },

  // Merchant functions
  async getMerchantOrders() {
    return this.makeRequest('/merchant/orders')
  },

  async updateOrderStatus(orderId: string, status: string) {
    return this.makeRequest('/merchant/update-order-status', {
      method: 'POST',
      body: JSON.stringify({ orderId, status })
    })
  },

  // Profile management
  async getUserProfile(userId: string) {
    return this.makeRequest(`/profile/${userId}`)
  },

  async updateProfile(updates: any) {
    return this.makeRequest('/profile/update', {
      method: 'PUT',
      body: JSON.stringify(updates)
    })
  },

  // Dashboard stats
  async getDashboardStats() {
    return this.makeRequest('/stats/dashboard')
  }
}

export default supabase