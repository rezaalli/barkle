import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    
    const user = userData.user;
    if (!user) throw new Error("User not authenticated");

    const { dogId } = await req.json();
    if (!dogId) throw new Error("Dog ID is required");

    // Check if user has boosts remaining
    const { data: subscriber, error: subError } = await supabaseClient
      .from("subscribers")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (subError || !subscriber) {
      throw new Error("Subscription not found");
    }

    if (!subscriber.subscribed) {
      throw new Error("Premium subscription required");
    }

    if (subscriber.boosts_remaining <= 0) {
      throw new Error("No boosts remaining this month");
    }

    // Verify the dog belongs to the user
    const { data: dog, error: dogError } = await supabaseClient
      .from("dogs")
      .select("id")
      .eq("id", dogId)
      .eq("owner_id", user.id)
      .single();

    if (dogError || !dog) {
      throw new Error("Dog not found or not owned by user");
    }

    // Deduct a boost
    const { error: updateError } = await supabaseClient
      .from("subscribers")
      .update({ 
        boosts_remaining: subscriber.boosts_remaining - 1,
        updated_at: new Date().toISOString()
      })
      .eq("user_id", user.id);

    if (updateError) throw updateError;

    // Record the boost usage
    await supabaseClient.from("user_perk_redemptions").insert({
      user_id: user.id,
      perk_type: "boost",
      metadata: { dog_id: dogId, boost_timestamp: new Date().toISOString() }
    });

    return new Response(JSON.stringify({ 
      success: true, 
      boosts_remaining: subscriber.boosts_remaining - 1 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : "Unknown error" 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});