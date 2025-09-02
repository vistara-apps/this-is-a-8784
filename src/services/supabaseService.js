import { createClient } from '@supabase/supabase-js'

// Initialize Supabase client
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

/**
 * Analysis service for handling analysis reports
 */
export const analysisService = {
  /**
   * Save an analysis report to the database
   * @param {Object} report - Analysis report data
   * @returns {Promise<Object>} Saved report
   */
  async saveAnalysisReport(report) {
    try {
      const { data, error } = await supabase
        .from('analysis_reports')
        .insert([
          {
            user_id: report.userId,
            image_url: report.imageUrl,
            estimated_loss_percentage: report.estimatedLossPercentage,
            norwood_stage: report.norwoodStage,
            analysis: report.analysis,
            recommendations: report.recommendations,
            severity: report.severity
          }
        ])
        .select()
        .single()
      
      if (error) throw error
      
      return data
    } catch (error) {
      console.error('Error saving analysis report:', error)
      throw error
    }
  },
  
  /**
   * Get all analysis reports for a user
   * @param {string} userId - User ID
   * @returns {Promise<Array>} Analysis reports
   */
  async getUserAnalysisReports(userId) {
    try {
      const { data, error } = await supabase
        .from('analysis_reports')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      
      return data || []
    } catch (error) {
      console.error('Error getting user analysis reports:', error)
      throw error
    }
  },
  
  /**
   * Get an analysis report by ID
   * @param {string} reportId - Report ID
   * @returns {Promise<Object>} Analysis report
   */
  async getAnalysisReport(reportId) {
    try {
      const { data, error } = await supabase
        .from('analysis_reports')
        .select('*')
        .eq('id', reportId)
        .single()
      
      if (error) throw error
      
      return data
    } catch (error) {
      console.error('Error getting analysis report:', error)
      throw error
    }
  },
  
  /**
   * Delete an analysis report
   * @param {string} reportId - Report ID
   * @returns {Promise<boolean>} Success status
   */
  async deleteAnalysisReport(reportId) {
    try {
      const { error } = await supabase
        .from('analysis_reports')
        .delete()
        .eq('id', reportId)
      
      if (error) throw error
      
      return true
    } catch (error) {
      console.error('Error deleting analysis report:', error)
      throw error
    }
  }
}

/**
 * Progress service for handling progress photos
 */
export const progressService = {
  /**
   * Save a progress photo to the database
   * @param {Object} photo - Progress photo data
   * @returns {Promise<Object>} Saved photo
   */
  async saveProgressPhoto(photo) {
    try {
      const { data, error } = await supabase
        .from('progress_photos')
        .insert([
          {
            user_id: photo.userId,
            image_url: photo.imageUrl
          }
        ])
        .select()
        .single()
      
      if (error) throw error
      
      return data
    } catch (error) {
      console.error('Error saving progress photo:', error)
      throw error
    }
  },
  
  /**
   * Get all progress photos for a user
   * @param {string} userId - User ID
   * @returns {Promise<Array>} Progress photos
   */
  async getUserProgressPhotos(userId) {
    try {
      const { data, error } = await supabase
        .from('progress_photos')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      
      return data || []
    } catch (error) {
      console.error('Error getting user progress photos:', error)
      throw error
    }
  },
  
  /**
   * Delete a progress photo
   * @param {string} photoId - Photo ID
   * @returns {Promise<boolean>} Success status
   */
  async deleteProgressPhoto(photoId) {
    try {
      const { error } = await supabase
        .from('progress_photos')
        .delete()
        .eq('id', photoId)
      
      if (error) throw error
      
      return true
    } catch (error) {
      console.error('Error deleting progress photo:', error)
      throw error
    }
  }
}

/**
 * User service for handling user profiles
 */
export const userService = {
  /**
   * Get a user profile by ID
   * @param {string} userId - User ID
   * @returns {Promise<Object>} User profile
   */
  async getUserProfile(userId) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()
      
      if (error && error.code !== 'PGRST116') {
        throw error
      }
      
      return data
    } catch (error) {
      console.error('Error getting user profile:', error)
      throw error
    }
  },
  
  /**
   * Update a user profile
   * @param {string} userId - User ID
   * @param {Object} updates - Profile updates
   * @returns {Promise<Object>} Updated profile
   */
  async updateUserProfile(userId, updates) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', userId)
        .select()
        .single()
      
      if (error) throw error
      
      return data
    } catch (error) {
      console.error('Error updating user profile:', error)
      throw error
    }
  },
  
  /**
   * Update user subscription status
   * @param {string} userId - User ID
   * @param {string} status - Subscription status
   * @returns {Promise<boolean>} Success status
   */
  async updateSubscriptionStatus(userId, status) {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ subscription_status: status })
        .eq('id', userId)
      
      if (error) throw error
      
      return true
    } catch (error) {
      console.error('Error updating subscription status:', error)
      throw error
    }
  }
}

/**
 * Subscription service for handling subscriptions
 */
export const subscriptionService = {
  /**
   * Save a subscription to the database
   * @param {Object} subscription - Subscription data
   * @returns {Promise<Object>} Saved subscription
   */
  async saveSubscription(subscription) {
    try {
      const { data, error } = await supabase
        .from('subscriptions')
        .insert([
          {
            user_id: subscription.userId,
            stripe_customer_id: subscription.stripeCustomerId,
            stripe_subscription_id: subscription.stripeSubscriptionId,
            status: subscription.status,
            plan: subscription.plan,
            current_period_start: subscription.currentPeriodStart,
            current_period_end: subscription.currentPeriodEnd,
            cancel_at_period_end: subscription.cancelAtPeriodEnd
          }
        ])
        .select()
        .single()
      
      if (error) throw error
      
      return data
    } catch (error) {
      console.error('Error saving subscription:', error)
      throw error
    }
  },
  
  /**
   * Get a user's subscription
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Subscription
   */
  async getUserSubscription(userId) {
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
      
      return data
    } catch (error) {
      console.error('Error getting user subscription:', error)
      return null
    }
  },
  
  /**
   * Update a subscription
   * @param {string} subscriptionId - Subscription ID
   * @param {Object} updates - Subscription updates
   * @returns {Promise<Object>} Updated subscription
   */
  async updateSubscription(subscriptionId, updates) {
    try {
      const { data, error } = await supabase
        .from('subscriptions')
        .update(updates)
        .eq('id', subscriptionId)
        .select()
        .single()
      
      if (error) throw error
      
      return data
    } catch (error) {
      console.error('Error updating subscription:', error)
      throw error
    }
  }
}

/**
 * Purchase service for handling one-time purchases
 */
export const purchaseService = {
  /**
   * Save a purchase to the database
   * @param {Object} purchase - Purchase data
   * @returns {Promise<Object>} Saved purchase
   */
  async savePurchase(purchase) {
    try {
      const { data, error } = await supabase
        .from('purchases')
        .insert([
          {
            user_id: purchase.userId,
            stripe_customer_id: purchase.stripeCustomerId,
            stripe_payment_intent_id: purchase.stripePaymentIntentId,
            product_type: purchase.productType,
            amount: purchase.amount,
            currency: purchase.currency,
            status: purchase.status
          }
        ])
        .select()
        .single()
      
      if (error) throw error
      
      return data
    } catch (error) {
      console.error('Error saving purchase:', error)
      throw error
    }
  },
  
  /**
   * Get all purchases for a user
   * @param {string} userId - User ID
   * @returns {Promise<Array>} Purchases
   */
  async getUserPurchases(userId) {
    try {
      const { data, error } = await supabase
        .from('purchases')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      
      return data || []
    } catch (error) {
      console.error('Error getting user purchases:', error)
      throw error
    }
  },
  
  /**
   * Update a purchase
   * @param {string} purchaseId - Purchase ID
   * @param {Object} updates - Purchase updates
   * @returns {Promise<Object>} Updated purchase
   */
  async updatePurchase(purchaseId, updates) {
    try {
      const { data, error } = await supabase
        .from('purchases')
        .update(updates)
        .eq('id', purchaseId)
        .select()
        .single()
      
      if (error) throw error
      
      return data
    } catch (error) {
      console.error('Error updating purchase:', error)
      throw error
    }
  }
}

export default supabase

