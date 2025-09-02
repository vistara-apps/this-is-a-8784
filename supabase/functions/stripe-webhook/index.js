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
    const body = await req.text()
    const signature = req.headers.get('stripe-signature')
    
    // Initialize Stripe
    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'))
    const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')
    
    // Verify the webhook signature
    let event
    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
    } catch (err) {
      console.error(`Webhook signature verification failed: ${err.message}`)
      return new Response(JSON.stringify({ error: 'Invalid signature' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    
    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    const supabase = createClient(supabaseUrl, supabaseKey)
    
    // Handle different event types
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object
        
        // Get customer and user ID from metadata
        const customerId = session.customer
        const userId = session.metadata?.userId
        
        if (!userId) {
          console.error('No user ID found in session metadata')
          break
        }
        
        if (session.mode === 'subscription') {
          // Handle subscription checkout
          const subscriptionId = session.subscription
          
          // Get subscription details
          const subscription = await stripe.subscriptions.retrieve(subscriptionId)
          
          // Save subscription to database
          const { error } = await supabase
            .from('subscriptions')
            .insert([
              {
                user_id: userId,
                stripe_customer_id: customerId,
                stripe_subscription_id: subscriptionId,
                status: subscription.status,
                plan: subscription.items.data[0].plan.interval,
                current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
                current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
                cancel_at_period_end: subscription.cancel_at_period_end
              }
            ])
          
          if (error) {
            console.error('Error saving subscription:', error)
          }
          
          // Update user subscription status
          const { error: profileError } = await supabase
            .from('profiles')
            .update({ subscription_status: 'active' })
            .eq('id', userId)
          
          if (profileError) {
            console.error('Error updating user subscription status:', profileError)
          }
        } else if (session.mode === 'payment') {
          // Handle one-time payment
          const paymentIntentId = session.payment_intent
          
          // Get payment intent details
          const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)
          
          // Save purchase to database
          const { error } = await supabase
            .from('purchases')
            .insert([
              {
                user_id: userId,
                stripe_customer_id: customerId,
                stripe_payment_intent_id: paymentIntentId,
                product_type: session.metadata?.productType || 'analysis',
                amount: paymentIntent.amount,
                currency: paymentIntent.currency,
                status: paymentIntent.status
              }
            ])
          
          if (error) {
            console.error('Error saving purchase:', error)
          }
        }
        break
      }
      
      case 'customer.subscription.updated': {
        const subscription = event.data.object
        const customerId = subscription.customer
        
        // Find user by customer ID
        const { data: subscriptionData, error: subscriptionError } = await supabase
          .from('subscriptions')
          .select('id, user_id')
          .eq('stripe_customer_id', customerId)
          .order('created_at', { ascending: false })
          .limit(1)
          .single()
        
        if (subscriptionError) {
          console.error('Error finding subscription:', subscriptionError)
          break
        }
        
        const userId = subscriptionData.user_id
        
        // Update subscription in database
        const { error } = await supabase
          .from('subscriptions')
          .update({
            status: subscription.status,
            current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
            cancel_at_period_end: subscription.cancel_at_period_end
          })
          .eq('id', subscriptionData.id)
        
        if (error) {
          console.error('Error updating subscription:', error)
        }
        
        // Update user subscription status
        const { error: profileError } = await supabase
          .from('profiles')
          .update({ 
            subscription_status: subscription.status === 'active' ? 'active' : 'inactive' 
          })
          .eq('id', userId)
        
        if (profileError) {
          console.error('Error updating user subscription status:', profileError)
        }
        break
      }
      
      case 'customer.subscription.deleted': {
        const subscription = event.data.object
        const customerId = subscription.customer
        
        // Find user by customer ID
        const { data: subscriptionData, error: subscriptionError } = await supabase
          .from('subscriptions')
          .select('id, user_id')
          .eq('stripe_customer_id', customerId)
          .order('created_at', { ascending: false })
          .limit(1)
          .single()
        
        if (subscriptionError) {
          console.error('Error finding subscription:', subscriptionError)
          break
        }
        
        const userId = subscriptionData.user_id
        
        // Update subscription in database
        const { error } = await supabase
          .from('subscriptions')
          .update({
            status: 'canceled',
            cancel_at_period_end: false
          })
          .eq('id', subscriptionData.id)
        
        if (error) {
          console.error('Error updating subscription:', error)
        }
        
        // Update user subscription status
        const { error: profileError } = await supabase
          .from('profiles')
          .update({ subscription_status: 'inactive' })
          .eq('id', userId)
        
        if (profileError) {
          console.error('Error updating user subscription status:', profileError)
        }
        break
      }
    }
    
    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error(`Error processing webhook: ${err.message}`)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

/* To invoke locally:
  1. Run `supabase functions serve stripe-webhook` in terminal
  2. Use Stripe CLI to forward webhooks: `stripe listen --forward-to localhost:54321/functions/v1/stripe-webhook`
*/

