import React, { createContext, useContext, useState, useEffect } from 'react'
import authService from '../services/authService'
import { supabase } from '../services/supabaseService'
import paymentService from '../services/paymentService'

const UserContext = createContext()

export const useUser = () => {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error('useUser must be used within a UserProvider')
  }
  return context
}

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Initialize user session on mount
  useEffect(() => {
    const initializeUser = async () => {
      try {
        setLoading(true)
        
        // Check for existing Supabase session
        const session = await authService.getSession()
        
        if (session) {
          // Get user data from Supabase
          const userData = await authService.getCurrentUser()
          
          if (userData) {
            setUser({
              userId: userData.id,
              email: userData.email,
              name: userData.profile?.full_name || userData.email.split('@')[0],
              avatarUrl: userData.profile?.avatar_url || null,
              subscriptionStatus: userData.profile?.subscription_status || 'trial',
              createdAt: userData.profile?.created_at || userData.created_at
            })
          }
        } else {
          // Check for legacy localStorage user (for backward compatibility)
          const savedUser = localStorage.getItem('hairrevive_user')
          if (savedUser) {
            const parsedUser = JSON.parse(savedUser)
            setUser(parsedUser)
            
            // Optionally migrate legacy user to Supabase in a production app
          }
        }
      } catch (err) {
        console.error('Error initializing user:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    
    initializeUser()
    
    // Set up auth state change listener
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session) {
          // User signed in, update state
          const userData = await authService.getCurrentUser()
          
          if (userData) {
            setUser({
              userId: userData.id,
              email: userData.email,
              name: userData.profile?.full_name || userData.email.split('@')[0],
              avatarUrl: userData.profile?.avatar_url || null,
              subscriptionStatus: userData.profile?.subscription_status || 'trial',
              createdAt: userData.profile?.created_at || userData.created_at
            })
          }
        } else if (event === 'SIGNED_OUT') {
          // User signed out, clear state
          setUser(null)
        }
      }
    )
    
    // Clean up auth listener on unmount
    return () => {
      if (authListener && authListener.subscription) {
        authListener.subscription.unsubscribe()
      }
    }
  }, [])

  /**
   * Register a new user
   * @param {string} email - User email
   * @param {string} password - User password
   * @param {Object} userData - Additional user data
   */
  const register = async (email, password, userData = {}) => {
    try {
      setLoading(true)
      setError(null)
      
      const { data, error } = await authService.register(email, password, userData)
      
      if (error) throw error
      
      if (data?.user) {
        setUser({
          userId: data.user.id,
          email: data.user.email,
          name: userData.name || data.user.email.split('@')[0],
          avatarUrl: userData.avatarUrl || null,
          subscriptionStatus: 'trial',
          createdAt: new Date().toISOString()
        })
      }
      
      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  /**
   * Login an existing user
   * @param {string} email - User email
   * @param {string} password - User password
   */
  const login = async (email, password) => {
    try {
      setLoading(true)
      setError(null)
      
      const { data, error } = await authService.login(email, password)
      
      if (error) throw error
      
      if (data?.user) {
        // Get user profile data
        const userData = await authService.getCurrentUser()
        
        setUser({
          userId: userData.id,
          email: userData.email,
          name: userData.profile?.full_name || userData.email.split('@')[0],
          avatarUrl: userData.profile?.avatar_url || null,
          subscriptionStatus: userData.profile?.subscription_status || 'trial',
          createdAt: userData.profile?.created_at || userData.created_at
        })
      }
      
      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  /**
   * Logout the current user
   */
  const logout = async () => {
    try {
      setLoading(true)
      setError(null)
      
      await authService.logout()
      setUser(null)
      
      // Also clear legacy localStorage data
      localStorage.removeItem('hairrevive_user')
      
      return true
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  /**
   * Update user subscription status
   * @param {string} status - New subscription status
   */
  const updateSubscription = async (status) => {
    try {
      if (!user) return false
      
      setLoading(true)
      setError(null)
      
      // Update user profile in Supabase
      await supabase
        .from('profiles')
        .update({ subscription_status: status })
        .eq('id', user.userId)
      
      // Update local state
      const updatedUser = { ...user, subscriptionStatus: status }
      setUser(updatedUser)
      
      // Also update legacy localStorage data if it exists
      const savedUser = localStorage.getItem('hairrevive_user')
      if (savedUser) {
        const parsedUser = JSON.parse(savedUser)
        localStorage.setItem('hairrevive_user', JSON.stringify({
          ...parsedUser,
          subscriptionStatus: status
        }))
      }
      
      return true
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  /**
   * Update user profile data
   * @param {Object} updates - Profile data to update
   */
  const updateProfile = async (updates) => {
    try {
      if (!user) return false
      
      setLoading(true)
      setError(null)
      
      // Update user profile in Supabase
      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.userId)
      
      if (error) throw error
      
      // Update local state
      const updatedUser = { ...user, ...updates }
      setUser(updatedUser)
      
      return true
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  /**
   * Check if user has premium access
   * @returns {Promise<boolean>} Whether user has premium access
   */
  const checkPremiumAccess = async () => {
    try {
      if (!user) return false
      
      // First check local state for active subscription
      if (user.subscriptionStatus === 'active') {
        return true
      }
      
      // Then check with Stripe/Supabase for most up-to-date status
      const hasPremium = await paymentService.hasPremiumAccess(user.userId)
      
      // Update local state if needed
      if (hasPremium && user.subscriptionStatus !== 'active') {
        await updateSubscription('active')
      }
      
      return hasPremium
    } catch (err) {
      console.error('Error checking premium access:', err)
      return user?.subscriptionStatus === 'active'
    }
  }

  // Computed properties and context value
  const hasActiveSubscription = user?.subscriptionStatus === 'active'
  const isAuthenticated = !!user

  const value = {
    user,
    register,
    login,
    logout,
    updateSubscription,
    updateProfile,
    checkPremiumAccess,
    loading,
    error,
    isAuthenticated,
    hasActiveSubscription
  }

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  )
}
