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
    const { priceId, userId, mode, successUrl, cancelUrl } = await req.json()
    
    // Validate required parameters
    if (!priceId || !userId || !mode || !successUrl || !cancelUrl) {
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
    
    // Get user email
    const { data: userData, error: userError } = await supabase
      .from('profiles')
      .select('email')
      .eq('id', userId)
      .single()
    
    if (userError) {
      console.error('Error getting user email:', userError)
      return new Response(JSON.stringify({ error: 'User not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    
    // Check if user already has a Stripe customer ID
    const { data: subscriptionData, error: subscriptionError } = await supabase
      .from('subscriptions')
      .select('stripe_customer_id')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .single()
    
    let customerId
    
    if (subscriptionError && subscriptionError.code !== 'PGRST116') {
      console.error('Error checking for existing customer:', subscriptionError)
    } else if (subscriptionData?.stripe_customer_id) {
      customerId = subscriptionData.stripe_customer_id
    }
    
    // If no customer ID found, check purchases table
    if (!customerId) {
      const { data: purchaseData, error: purchaseError } = await supabase
        .from('purchases')
        .select('stripe_customer_id')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()
      
      if (purchaseError && purchaseError.code !== 'PGRST116') {
        console.error('Error checking for existing customer in purchases:', purchaseError)
      } else if (purchaseData?.stripe_customer_id) {
        customerId = purchaseData.stripe_customer_id
      }
    }
    
    // If still no customer ID, create a new customer
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: userData.email,
        metadata: {
          userId: userId
        }
      })
      
      customerId = customer.id
    }
    
    // Determine product type for metadata
    const productType = mode === 'subscription' 
      ? (priceId.includes('monthly') ? 'monthly' : 'annual')
      : 'analysis'
    
    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: mode,
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        userId: userId,
        productType: productType
      }
    })
    
    return new Response(JSON.stringify({ url: session.url }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error(`Error creating checkout session: ${err.message}`)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

/* To invoke locally:
  1. Run `supabase functions serve create-checkout-session` in terminal
  2. Make a POST request to http://localhost:54321/functions/v1/create-checkout-session with body:
     {
       "priceId": "price_xxx",
       "userId": "user-uuid",
       "mode": "subscription",
       "successUrl": "http://localhost:5173/payment-success",
       "cancelUrl": "http://localhost:5173/pricing"
     }
*/

