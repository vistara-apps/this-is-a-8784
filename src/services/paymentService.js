import { loadStripe } from '@stripe/stripe-js'
import { supabase } from './supabaseService'

// Initialize Stripe with publishable key
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY)

// Product and price IDs from Stripe dashboard
const PRODUCTS = {
  SUBSCRIPTION: {
    MONTHLY: import.meta.env.VITE_STRIPE_MONTHLY_PRICE_ID || 'price_monthly',
    ANNUAL: import.meta.env.VITE_STRIPE_ANNUAL_PRICE_ID || 'price_annual'
  },
  ONE_TIME: {
    ANALYSIS: import.meta.env.VITE_STRIPE_ANALYSIS_PRICE_ID || 'price_analysis'
  }
}

/**
 * Payment service for handling Stripe integration
 */
const paymentService = {
  /**
   * Create a checkout session for subscription
   * @param {string} userId - User ID
   * @param {string} plan - Subscription plan ('monthly' or 'annual')
   * @param {string} successUrl - URL to redirect after successful payment
   * @param {string} cancelUrl - URL to redirect after cancelled payment
   * @returns {Promise<string>} Checkout URL
   */
  async createSubscriptionCheckout(userId, plan = 'monthly', successUrl, cancelUrl) {
    try {
      // Get the price ID based on the plan
      const priceId = plan.toLowerCase() === 'annual' 
        ? PRODUCTS.SUBSCRIPTION.ANNUAL 
        : PRODUCTS.SUBSCRIPTION.MONTHLY
      
      // Create a checkout session via Supabase Edge Function
      const { data, error } = await supabase.functions.invoke('create-checkout-session', {
        body: {
          priceId,
          userId,
          mode: 'subscription',
          successUrl: successUrl || `${window.location.origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
          cancelUrl: cancelUrl || `${window.location.origin}/pricing`
        }
      })
      
      if (error) throw error
      
      return data.url
    } catch (error) {
      console.error('Error creating subscription checkout:', error)
      throw error
    }
  },
  
  /**
   * Create a checkout session for one-time purchase
   * @param {string} userId - User ID
   * @param {string} productType - Product type ('analysis')
   * @param {string} successUrl - URL to redirect after successful payment
   * @param {string} cancelUrl - URL to redirect after cancelled payment
   * @returns {Promise<string>} Checkout URL
   */
  async createOneTimeCheckout(userId, productType = 'analysis', successUrl, cancelUrl) {
    try {
      // Get the price ID based on the product type
      const priceId = PRODUCTS.ONE_TIME[productType.toUpperCase()]
      
      if (!priceId) {
        throw new Error(`Invalid product type: ${productType}`)
      }
      
      // Create a checkout session via Supabase Edge Function
      const { data, error } = await supabase.functions.invoke('create-checkout-session', {
        body: {
          priceId,
          userId,
          mode: 'payment',
          successUrl: successUrl || `${window.location.origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
          cancelUrl: cancelUrl || `${window.location.origin}/pricing`
        }
      })
      
      if (error) throw error
      
      return data.url
    } catch (error) {
      console.error('Error creating one-time checkout:', error)
      throw error
    }
  },
  
  /**
   * Get customer subscription status
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Subscription data
   */
  async getSubscriptionStatus(userId) {
    try {
      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()
      
      if (error && error.code !== 'PGRST116') {
        throw error
      }
      
      return data || { status: 'inactive' }
    } catch (error) {
      console.error('Error getting subscription status:', error)
      return { status: 'error', message: error.message }
    }
  },
  
  /**
   * Check if user has access to premium features
   * @param {string} userId - User ID
   * @returns {Promise<boolean>} Whether user has premium access
   */
  async hasPremiumAccess(userId) {
    try {
      // Check subscription status
      const subscription = await this.getSubscriptionStatus(userId)
      
      if (subscription.status === 'active') {
        return true
      }
      
      // Check one-time purchases
      const { data, error } = await supabase
        .from('purchases')
        .select('*')
        .eq('user_id', userId)
        .eq('status', 'completed')
        .order('created_at', { ascending: false })
        .limit(1)
      
      if (error) throw error
      
      return data && data.length > 0
    } catch (error) {
      console.error('Error checking premium access:', error)
      return false
    }
  },
  
  /**
   * Cancel a subscription
   * @param {string} subscriptionId - Stripe subscription ID
   * @returns {Promise<Object>} Result of cancellation
   */
  async cancelSubscription(subscriptionId) {
    try {
      const { data, error } = await supabase.functions.invoke('cancel-subscription', {
        body: { subscriptionId }
      })
      
      if (error) throw error
      
      return data
    } catch (error) {
      console.error('Error cancelling subscription:', error)
      throw error
    }
  },
  
  /**
   * Get Stripe customer portal URL
   * @param {string} userId - User ID
   * @returns {Promise<string>} Customer portal URL
   */
  async getCustomerPortalUrl(userId) {
    try {
      const { data, error } = await supabase.functions.invoke('create-portal-session', {
        body: { userId }
      })
      
      if (error) throw error
      
      return data.url
    } catch (error) {
      console.error('Error getting customer portal URL:', error)
      throw error
    }
  },
  
  /**
   * Get Stripe instance
   * @returns {Promise<Stripe>} Stripe instance
   */
  getStripe() {
    return stripePromise
  }
}

export default paymentService
export { PRODUCTS }

