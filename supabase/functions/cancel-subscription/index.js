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
    const { subscriptionId } = await req.json()
    
    // Validate required parameters
    if (!subscriptionId) {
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
    
    // Get subscription from database
    const { data: subscriptionData, error: subscriptionError } = await supabase
      .from('subscriptions')
      .select('id, user_id, stripe_subscription_id')
      .eq('stripe_subscription_id', subscriptionId)
      .single()
    
    if (subscriptionError) {
      console.error('Error getting subscription:', subscriptionError)
      return new Response(JSON.stringify({ error: 'Subscription not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    
    // Cancel subscription at period end
    const subscription = await stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: true,
    })
    
    // Update subscription in database
    const { error: updateError } = await supabase
      .from('subscriptions')
      .update({
        status: subscription.status,
        cancel_at_period_end: subscription.cancel_at_period_end
      })
      .eq('id', subscriptionData.id)
    
    if (updateError) {
      console.error('Error updating subscription:', updateError)
    }
    
    return new Response(JSON.stringify({ 
      success: true,
      status: subscription.status,
      cancelAtPeriodEnd: subscription.cancel_at_period_end
    }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error(`Error canceling subscription: ${err.message}`)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

/* To invoke locally:
  1. Run `supabase functions serve cancel-subscription` in terminal
  2. Make a POST request to http://localhost:54321/functions/v1/cancel-subscription with body:
     {
       "subscriptionId": "sub_xxx"
     }
*/

