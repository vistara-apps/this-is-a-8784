import React, { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useUser } from '../contexts/UserContext'
import { CheckCircle, ArrowRight } from 'lucide-react'
import CTAButton from '../components/CTAButton'
import paymentService from '../services/paymentService'

const CheckoutSuccessPage = () => {
  const { user, updateSubscription } = useUser()
  const navigate = useNavigate()
  const location = useLocation()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [paymentDetails, setPaymentDetails] = useState(null)
  
  // Get session ID from URL query params
  const queryParams = new URLSearchParams(location.search)
  const sessionId = queryParams.get('session_id')
  
  // Verify payment and update user status
  useEffect(() => {
    if (!user) {
      navigate('/auth')
      return
    }
    
    if (!sessionId) {
      setError('Invalid session ID')
      setLoading(false)
      return
    }
    
    const verifyPayment = async () => {
      try {
        // Call your backend to verify the payment session
        const response = await fetch('/api/verify-payment', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            sessionId,
            userId: user.userId
          }),
        })
        
        if (!response.ok) {
          throw new Error('Failed to verify payment')
        }
        
        const data = await response.json()
        
        // Update user subscription status if payment was successful
        if (data.status === 'success') {
          if (data.mode === 'subscription') {
            await updateSubscription('active')
          }
          
          setPaymentDetails(data)
        } else {
          throw new Error(data.message || 'Payment verification failed')
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    
    // For demo purposes, simulate successful payment verification
    const simulateVerification = async () => {
      try {
        setLoading(true)
        
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1500))
        
        // Update user subscription status
        await updateSubscription('active')
        
        // Set mock payment details
        setPaymentDetails({
          status: 'success',
          mode: queryParams.get('type') || 'subscription',
          amount: queryParams.get('type') === 'subscription' ? '$9.99' : '$1.99',
          date: new Date().toISOString()
        })
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    
    // Use simulation for demo, replace with verifyPayment in production
    simulateVerification()
    // verifyPayment()
  }, [user, sessionId, navigate, updateSubscription])
  
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-textPrimary">
            Verifying your payment...
          </h2>
          <p className="text-gray-600 mt-2">
            Please wait while we confirm your payment details.
          </p>
        </div>
      </div>
    )
  }
  
  if (error) {
    return (
      <div className="min-h-screen bg-background py-12">
        <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-surface rounded-lg shadow-card p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-textPrimary mb-4">
              Payment Verification Failed
            </h1>
            <p className="text-gray-600 mb-6">
              {error}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <CTAButton onClick={() => navigate('/pricing')}>
                Try Again
              </CTAButton>
              <CTAButton variant="outline" onClick={() => navigate('/')}>
                Return Home
              </CTAButton>
            </div>
          </div>
        </div>
      </div>
    )
  }
  
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-surface rounded-lg shadow-card p-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
            <h1 className="text-2xl font-bold text-textPrimary mb-2">
              Payment Successful!
            </h1>
            <p className="text-gray-600 mb-8">
              Thank you for your purchase. Your payment has been processed successfully.
            </p>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-6 mb-8">
            <h2 className="text-lg font-semibold text-textPrimary mb-4">
              Payment Details
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Amount</span>
                <span className="font-medium">{paymentDetails?.amount || '$9.99'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Date</span>
                <span className="font-medium">
                  {paymentDetails?.date 
                    ? new Date(paymentDetails.date).toLocaleDateString() 
                    : new Date().toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Payment Type</span>
                <span className="font-medium capitalize">
                  {paymentDetails?.mode || 'Subscription'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status</span>
                <span className="text-green-600 font-medium">Completed</span>
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-textPrimary">
              What's Next?
            </h2>
            <p className="text-gray-600">
              You now have full access to all features. Start by analyzing your hair or tracking your progress.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <CTAButton 
                onClick={() => navigate('/analysis')}
                className="flex items-center justify-center"
              >
                Start Hair Analysis
                <ArrowRight className="ml-2 w-4 h-4" />
              </CTAButton>
              <CTAButton 
                variant="outline" 
                onClick={() => navigate('/progress')}
              >
                View Progress Tracker
              </CTAButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CheckoutSuccessPage

