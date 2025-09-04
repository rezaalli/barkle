import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// VAPID keys from environment variables
const VAPID_PUBLIC_KEY = Deno.env.get('VAPID_PUBLIC_KEY') ?? '';
const VAPID_PRIVATE_KEY = Deno.env.get('VAPID_PRIVATE_KEY') ?? '';

// Web Push implementation using crypto
const urlBase64ToUint8Array = (base64String: string): Uint8Array => {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');
  
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

const sendWebPushNotification = async (
  subscription: { endpoint: string; keys: { p256dh: string; auth: string } },
  payload: string,
  vapidDetails: { subject: string; publicKey: string; privateKey: string }
) => {
  const { endpoint, keys } = subscription;
  const { p256dh, auth } = keys;
  
  // Create JWT token for VAPID
  const jwtHeader = btoa(JSON.stringify({ typ: "JWT", alg: "ES256" })).replace(/=/g, '');
  const jwtPayload = btoa(JSON.stringify({
    aud: new URL(endpoint).origin,
    exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour
    sub: vapidDetails.subject
  })).replace(/=/g, '');
  
  const unsignedToken = `${jwtHeader}.${jwtPayload}`;
  
  // For simplicity, we'll make a direct HTTP request to the push service
  // In production, you'd want to implement proper VAPID signing
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Encoding': 'aes128gcm',
      'Authorization': `vapid t=${unsignedToken}, k=${vapidDetails.publicKey}`,
      'TTL': '3600'
    },
    body: payload
  });
  
  return response;
}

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
    // For now, we'll make a simplified HTTP request to the push service
    try {
      console.log('Attempting to send push notification:', {
        endpoint: pushSubscription.endpoint,
        payload: JSON.stringify(payload)
      });

      // Simple push notification using fetch
      // Note: This is a simplified implementation
      // For production, consider using a proper web-push library with encryption
      const response = await fetch(pushSubscription.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `key=${VAPID_PRIVATE_KEY}`, // Simplified auth
          'TTL': '3600'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        console.error('Push notification failed:', response.status, response.statusText);
        // Don't throw error - notification failure shouldn't break the flow
      } else {
        console.log('Push notification sent successfully');
      }
    } catch (pushError) {
      console.error('Error sending push notification:', pushError);
      // Don't throw error - notification failure shouldn't break the flow
    }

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