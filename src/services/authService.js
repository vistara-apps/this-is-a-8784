import { supabase } from './supabaseService'

// Authentication service for handling user registration, login, and session management
const authService = {
  // Register a new user
  async register(email, password, userData = {}) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: userData.name || '',
          avatar_url: userData.avatarUrl || '',
        }
      }
    })
    
    if (error) throw error
    
    // Create a profile record for the new user
    if (data?.user) {
      const { error: profileError } = await supabase
        .from('profiles')
        .insert([
          {
            id: data.user.id,
            email: data.user.email,
            full_name: userData.name || '',
            avatar_url: userData.avatarUrl || '',
            subscription_status: 'trial',
            created_at: new Date().toISOString()
          }
        ])
      
      if (profileError) {
        console.error('Error creating user profile:', profileError)
      }
    }
    
    return data
  },
  
  // Login with email and password
  async login(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })
    
    if (error) throw error
    return data
  },
  
  // Logout the current user
  async logout() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    return true
  },
  
  // Get the current user session
  async getSession() {
    const { data, error } = await supabase.auth.getSession()
    if (error) throw error
    return data.session
  },
  
  // Get the current user
  async getCurrentUser() {
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error) throw error
    
    // If user exists, get their profile data
    if (user) {
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()
      
      if (profileError && profileError.code !== 'PGRST116') {
        console.error('Error fetching user profile:', profileError)
      }
      
      return {
        ...user,
        profile: profile || null,
        subscriptionStatus: profile?.subscription_status || 'trial'
      }
    }
    
    return null
  },
  
  // Reset password
  async resetPassword(email) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    
    if (error) throw error
    return true
  },
  
  // Update password
  async updatePassword(newPassword) {
    const { error } = await supabase.auth.updateUser({
      password: newPassword
    })
    
    if (error) throw error
    return true
  },
  
  // Set up auth state change listener
  onAuthStateChange(callback) {
    return supabase.auth.onAuthStateChange((event, session) => {
      callback(event, session)
    })
  }
}

export default authService

