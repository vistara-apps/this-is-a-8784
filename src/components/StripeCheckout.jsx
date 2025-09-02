import React, { useState, useEffect } from 'react'
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js'
import { useUser } from '../contexts/UserContext'
import CTAButton from './CTAButton'

const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      color: '#32325d',
      fontFamily: '"Helvetica Neue", Helvetica, sans-serif',
      fontSmoothing: 'antialiased',
      fontSize: '16px',
      '::placeholder': {
        color: '#aab7c4'
      }
    },
    invalid: {
      color: '#fa755a',
      iconColor: '#fa755a'
    }
  },
  hidePostalCode: true
}

/**
 * Stripe Checkout Component for inline payment processing
 */
const StripeCheckout = ({ 
  amount, 
  currency = 'usd', 
  description, 
  onSuccess, 
  onError,
  buttonText = 'Pay Now',
  isSubscription = false,
  planInterval = 'month'
}) => {
  const stripe = useStripe()
  const elements = useElements()
  const { user } = useUser()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [clientSecret, setClientSecret] = useState('')
  
  // Create payment intent when component mounts
  useEffect(() => {
    if (!user) return
    
    const createPaymentIntent = async () => {
      try {
        setLoading(true)
        setError(null)
        
        // Call your backend to create a payment intent
        const response = await fetch('/api/create-payment-intent', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount,
            currency,
            description,
            userId: user.id,
            isSubscription,
            planInterval
          }),
        })
        
        if (!response.ok) {
          throw new Error('Failed to create payment intent')
        }
        
        const data = await response.json()
        setClientSecret(data.clientSecret)
      } catch (err) {
        setError(err.message)
        if (onError) onError(err)
      } finally {
        setLoading(false)
      }
    }
    
    createPaymentIntent()
  }, [amount, currency, description, user, isSubscription, planInterval])
  
  const handleSubmit = async (event) => {
    event.preventDefault()
    
    if (!stripe || !elements) {
      // Stripe.js has not loaded yet
      return
    }
    
    setLoading(true)
    setError(null)
    
    try {
      const cardElement = elements.getElement(CardElement)
      
      // Confirm payment with Stripe
      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            email: user.email,
          },
        }
      })
      
      if (error) {
        throw error
      }
      
      if (paymentIntent.status === 'succeeded') {
        if (onSuccess) onSuccess(paymentIntent)
      } else {
        throw new Error(`Payment status: ${paymentIntent.status}`)
      }
    } catch (err) {
      setError(err.message)
      if (onError) onError(err)
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-gray-50 p-4 rounded-lg">
        <CardElement options={CARD_ELEMENT_OPTIONS} />
      </div>
      
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}
      
      <CTAButton
        type="submit"
        disabled={!stripe || loading || !clientSecret}
        className="w-full"
      >
        {loading ? 'Processing...' : buttonText}
      </CTAButton>
      
      <p className="text-xs text-gray-500 text-center">
        Your payment is secured with SSL encryption. We never store your card details.
      </p>
    </form>
  )
}

export default StripeCheckout

