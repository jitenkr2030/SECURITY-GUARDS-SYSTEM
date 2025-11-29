import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { amount, currency, order_id, customer_details, order_meta } = await req.json();

    if (!amount || !currency || !order_id || !customer_details) {
      return new Response(JSON.stringify({ error: 'Missing required payment details' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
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

    const cashfreeApiUrl = `${cashfreeApiBaseUrl}/pg/orders`;

    // Construct return_url dynamically using SITE_URL
    const dynamicReturnUrl = `${siteUrl}/client/invoices?payment_status={payment_status}&order_id={order_id}&payment_id={payment_id}`;

    const response = await fetch(cashfreeApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-client-id': cashfreeAppId,
        'x-client-secret': cashfreeSecretKey,
        'x-api-version': '2022-01-01',
      },
      body: JSON.stringify({
        order_id: order_id,
        order_amount: amount, // This 'amount' now includes tax from the frontend
        order_currency: currency,
        customer_details: customer_details,
        order_meta: {
          ...order_meta, // Keep existing order_meta properties
          return_url: dynamicReturnUrl, // Override or set return_url
          notify_url: 'YOUR_CASHFREE_ORDER_WEBHOOK_URL_HERE', // IMPORTANT: This should be a dedicated webhook for order status updates if you need server-side updates.
        },
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Cashfree API error:', data);
      return new Response(JSON.stringify({ error: data.message || 'Failed to create Cashfree order' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: response.status,
      });
    }

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Error in create-cashfree-order function:', error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});