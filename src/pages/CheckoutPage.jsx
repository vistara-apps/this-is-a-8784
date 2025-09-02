import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Elements } from '@stripe/react-stripe-js'
import { loadStripe } from '@stripe/stripe-js'
import { useUser } from '../contexts/UserContext'
import StripeCheckout from '../components/StripeCheckout'
import paymentService from '../services/paymentService'
import { Shield, CreditCard, CheckCircle } from 'lucide-react'
import CTAButton from '../components/CTAButton'

// Initialize Stripe
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY)

const CheckoutPage = () => {
  const { user, updateSubscription } = useUser()
  const navigate = useNavigate()
  const location = useLocation()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [checkoutUrl, setCheckoutUrl] = useState(null)
  
  // Get checkout parameters from URL query params
  const queryParams = new URLSearchParams(location.search)
  const productType = queryParams.get('type') || 'subscription'
  const plan = queryParams.get('plan') || 'monthly'
  
  // Set product details based on type and plan
  const productDetails = {
    subscription: {
      monthly: {
        title: 'Pro Subscription',
        price: '$9.99',
        interval: 'per month',
        description: 'Unlimited analyses and personalized recommendations'
      },
      annual: {
        title: 'Premium Annual',
        price: '$99.99',
        interval: 'per year',
        description: 'Best value with 2 months free'
      }
    },
    analysis: {
      oneTime: {
        title: 'One-Time Analysis',
        price: '$1.99',
        interval: 'one-time payment',
        description: 'Single analysis with recommendations'
      }
    }
  }
  
  // Get current product details
  const currentProduct = productType === 'subscription'
    ? productDetails.subscription[plan]
    : productDetails.analysis.oneTime
  
  // Create checkout session when component mounts
  useEffect(() => {
    if (!user) {
      navigate('/auth', { state: { from: location.pathname + location.search } })
      return
    }
    
    const createCheckoutSession = async () => {
      try {
        setLoading(true)
        setError(null)
        
        let url
        if (productType === 'subscription') {
          url = await paymentService.createSubscriptionCheckout(
            user.userId,
            plan,
            `${window.location.origin}/checkout-success`,
            `${window.location.origin}/pricing`
          )
        } else {
          url = await paymentService.createOneTimeCheckout(
            user.userId,
            'analysis',
            `${window.location.origin}/checkout-success`,
            `${window.location.origin}/pricing`
          )
        }
        
        setCheckoutUrl(url)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    
    createCheckoutSession()
  }, [user, productType, plan, navigate, location])
  
  // Handle successful payment
  const handlePaymentSuccess = async (paymentIntent) => {
    try {
      setLoading(true)
      
      // Update user subscription status
      if (productType === 'subscription') {
        await updateSubscription('active')
      }
      
      setSuccess(true)
      
      // Redirect after a short delay
      setTimeout(() => {
        navigate(productType === 'subscription' ? '/analysis' : '/analysis')
      }, 2000)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }
  
  // Handle payment error
  const handlePaymentError = (error) => {
    setError(error.message)
  }
  
  // Redirect to Stripe Checkout
  const handleRedirectToStripe = () => {
    if (checkoutUrl) {
      window.location.href = checkoutUrl
    }
  }
  
  if (success) {
    return (
      <div className="min-h-screen bg-background py-12">
        <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-surface rounded-lg shadow-card p-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
            <h1 className="text-2xl font-bold text-textPrimary mb-4">
              Payment Successful!
            </h1>
            <p className="text-gray-600 mb-6">
              Thank you for your purchase. You now have access to all features.
            </p>
            <CTAButton onClick={() => navigate('/analysis')}>
              Continue to Analysis
            </CTAButton>
          </div>
        </div>
      </div>
    )
  }
  
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-textPrimary mb-2">
            Complete Your Purchase
          </h1>
          <p className="text-gray-600">
            You're just one step away from unlocking premium hair analysis features
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Order Summary */}
          <div className="md:col-span-1">
            <div className="bg-surface rounded-lg shadow-card p-6 sticky top-6">
              <h2 className="text-xl font-semibold text-textPrimary mb-4">
                Order Summary
              </h2>
              
              <div className="border-b pb-4 mb-4">
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Product</span>
                  <span className="font-medium">{currentProduct.title}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Price</span>
                  <span className="font-medium">{currentProduct.price}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Billing</span>
                  <span className="font-medium">{currentProduct.interval}</span>
                </div>
              </div>
              
              <div className="flex justify-between text-lg font-semibold">
                <span>Total</span>
                <span>{currentProduct.price}</span>
              </div>
              
              <div className="mt-6 text-sm text-gray-500">
                <p className="flex items-center">
                  <Shield className="w-4 h-4 mr-2" />
                  Secure payment processing
                </p>
                <p className="flex items-center mt-1">
                  <CreditCard className="w-4 h-4 mr-2" />
                  We accept all major credit cards
                </p>
              </div>
            </div>
          </div>
          
          {/* Payment Form */}
          <div className="md:col-span-2">
            <div className="bg-surface rounded-lg shadow-card p-6">
              <h2 className="text-xl font-semibold text-textPrimary mb-6">
                Payment Method
              </h2>
              
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}
              
              {checkoutUrl ? (
                <div className="space-y-6">
                  <p className="text-gray-600">
                    Click the button below to proceed to our secure payment page.
                  </p>
                  <CTAButton 
                    onClick={handleRedirectToStripe}
                    disabled={loading}
                    className="w-full"
                  >
                    {loading ? 'Preparing Checkout...' : 'Proceed to Secure Checkout'}
                  </CTAButton>
                </div>
              ) : (
                <div className="flex items-center justify-center h-40">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                </div>
              )}
              
              <div className="mt-8 pt-6 border-t">
                <h3 className="font-medium text-gray-900 mb-3">
                  What's included:
                </h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  {productType === 'subscription' ? (
                    <>
                      <li>• Unlimited AI hair analyses</li>
                      <li>• Personalized regrowth recommendations</li>
                      <li>• Progress tracking with photo comparison</li>
                      <li>• Detailed analytics and reports</li>
                      <li>• Priority customer support</li>
                    </>
                  ) : (
                    <>
                      <li>• One complete AI hair analysis</li>
                      <li>• Personalized recommendations</li>
                      <li>• Norwood scale assessment</li>
                      <li>• Hair loss percentage calculation</li>
                    </>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CheckoutPage

