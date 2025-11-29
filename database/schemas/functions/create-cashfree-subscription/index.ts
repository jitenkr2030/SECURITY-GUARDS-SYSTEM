import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { planId, userId, customerEmail, customerPhone, customerName, notifyUrl } = await req.json(); // Removed returnUrl from destructuring

    if (!planId || !userId || !customerEmail || !customerPhone || !customerName || !notifyUrl) {
      return new Response(JSON.stringify({ error: 'Missing required subscription details' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    const supabaseAdminClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Fetch plan details from your database
    const { data: plan, error: planError } = await supabaseAdminClient
      .from('subscription_plans')
      .select('*')
      .eq('id', planId)
      .single();

    if (planError || !plan) {
      console.error('Error fetching plan details:', planError?.message || 'Plan not found.');
      return new Response(JSON.stringify({ error: 'Subscription plan not found.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 404,
      });
    }

    const cashfreeAppId = Deno.env.get('CASHFREE_APP_ID');
    const cashfreeSecretKey = Deno.env.get('CASHFREE_SECRET_KEY');
    const cashfreeApiBaseUrl = Deno.env.get('CASHFREE_API_BASE_URL');
    const siteUrl = Deno.env.get('SITE_URL'); // Get SITE_URL

    if (!cashfreeAppId || !cashfreeSecretKey || !cashfreeApiBaseUrl || !siteUrl) {
      return new Response(JSON.stringify({ error: 'Cashfree API keys, base URL, or SITE_URL not configured in Supabase secrets.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    const cashfreeSubscriptionApiUrl = `${cashfreeApiBaseUrl}/pg/subscriptions`;

    // Construct return_url dynamically using SITE_URL
    const dynamicReturnUrl = `${siteUrl}/client/subscriptions?payment_status={subscription_status}&subscription_id={subscription_id}`;

    const response = await fetch(cashfreeSubscriptionApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-client-id': cashfreeAppId,
        'x-client-secret': cashfreeSecretKey,
        'x-api-version': '2022-01-01',
      },
      body: JSON.stringify({
        subscription_id: `SUB_${userId}_${Date.now()}`,
        plan_id: plan.id,
        customer_details: {
          customer_id: userId,
          customer_email: customerEmail,
          customer_phone: customerPhone,
          customer_name: customerName,
        },
        subscription_meta: {
          return_url: dynamicReturnUrl, // Use the dynamically constructed return_url
          notify_url: notifyUrl,
        },
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Cashfree Subscription API error:', data);
      return new Response(JSON.stringify({ error: data.message || 'Failed to create Cashfree subscription' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: response.status,
      });
    }

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Error in create-cashfree-subscription function:', error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});