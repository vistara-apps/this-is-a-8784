// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import Stripe from 'https://esm.sh/stripe@12.0.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }
  
  try {
    // Get the request body
    const { sessionId, userId } = await req.json()
    
    // Validate required parameters
    if (!sessionId || !userId) {
      return new Response(JSON.stringify({ error: 'Missing required parameters' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    
    // Initialize Stripe
    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'))
    
    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    const supabase = createClient(supabaseUrl, supabaseKey)
    
    // Retrieve checkout session
    const session = await stripe.checkout.sessions.retrieve(sessionId)
    
    // Verify session belongs to user
    if (session.metadata?.userId !== userId) {
      return new Response(JSON.stringify({ error: 'Session does not belong to user' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    
    // Check if payment was successful
    if (session.payment_status !== 'paid') {
      return new Response(JSON.stringify({ 
        status: 'error',
        message: 'Payment not completed',
        paymentStatus: session.payment_status
      }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    
    // Determine payment type and details
    const mode = session.mode
    let amount, currency, productType
    
    if (mode === 'subscription') {
      // Get subscription details
      const subscription = await stripe.subscriptions.retrieve(session.subscription)
      const plan = subscription.items.data[0].plan
      
      amount = plan.amount
      currency = plan.currency
      productType = plan.interval === 'month' ? 'monthly' : 'annual'
      
      // Update user subscription status if not already done by webhook
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ subscription_status: 'active' })
        .eq('id', userId)
      
      if (profileError) {
        console.error('Error updating user subscription status:', profileError)
      }
    } else if (mode === 'payment') {
      // Get payment intent details
      const paymentIntent = await stripe.paymentIntents.retrieve(session.payment_intent)
      
      amount = paymentIntent.amount
      currency = paymentIntent.currency
      productType = session.metadata?.productType || 'analysis'
    }
    
    return new Response(JSON.stringify({ 
      status: 'success',
      mode,
      amount: `${(amount / 100).toFixed(2)}`,
      currency: currency.toUpperCase(),
      productType,
      date: new Date().toISOString()
    }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error(`Error verifying payment: ${err.message}`)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

/* To invoke locally:
  1. Run `supabase functions serve verify-payment` in terminal
  2. Make a POST request to http://localhost:54321/functions/v1/verify-payment with body:
     {
       "sessionId": "cs_xxx",
       "userId": "user-uuid"
     }
*/

