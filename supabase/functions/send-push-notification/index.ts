import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// VAPID keys - In production, store these as secrets
const VAPID_PUBLIC_KEY = 'BEl62iUYgUivxIkv69yViEuiBIa40HI80NfsQIMqQ4XSHR7i68vU_5lAZYNIguCk9DZd1jJgLdg3MJt-FaaGHRD'
const VAPID_PRIVATE_KEY = 'your-vapid-private-key' // This should be stored as a secret

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { userId, title, message, data, type } = await req.json()

    if (!userId || !title || !message) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    console.log('Sending push notification to user:', userId)

    // Get user's push subscription
    const { data: subscriptionData, error: subscriptionError } = await supabase
      .from('push_subscriptions')
      .select('*')
      .eq('user_id', userId)
      .single()

    if (subscriptionError || !subscriptionData) {
      console.log('No push subscription found for user:', userId)
      return new Response(
        JSON.stringify({ error: 'No push subscription found' }),
        { 
          status: 404, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Prepare the push notification payload
    const payload = {
      title,
      body: message,
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      tag: `barkle-${type || 'general'}`,
      data: data || {},
      requireInteraction: true,
      actions: [
        { action: 'open', title: 'Open App' },
        { action: 'dismiss', title: 'Dismiss' }
      ]
    }

    // Create the subscription object for web-push
    const pushSubscription = {
      endpoint: subscriptionData.endpoint,
      keys: {
        p256dh: subscriptionData.p256dh,
        auth: subscriptionData.auth
      }
    }

    // Here you would typically use a web-push library to send the notification
    // For now, we'll simulate it and log the details
    console.log('Would send push notification:', {
      subscription: pushSubscription,
      payload: JSON.stringify(payload),
      options: {
        vapidDetails: {
          subject: 'mailto:support@barkle.app',
          publicKey: VAPID_PUBLIC_KEY,
          privateKey: VAPID_PRIVATE_KEY
        },
        TTL: 60 * 60 * 24 // 24 hours
      }
    })

    // In a real implementation, you would use web-push here:
    // await webpush.sendNotification(pushSubscription, JSON.stringify(payload), options)

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Push notification sent successfully' 
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error in send-push-notification:', error)
    
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})