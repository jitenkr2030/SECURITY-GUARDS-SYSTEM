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
    const { planId, organizationId, customerEmail, customerName, siteUrl } = await req.json();

    if (!planId || !organizationId || !customerEmail || !customerName || !siteUrl) {
      return new Response(JSON.stringify({ error: 'Missing required subscription details: planId, organizationId, customerEmail, customerName, siteUrl.' }), {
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
      .select('id, name, price, currency, billing_cycle')
      .eq('id', planId)
      .single();

    if (planError || !plan) {
      console.error('Error fetching plan details:', planError?.message || 'Plan not found.');
      return new Response(JSON.stringify({ error: 'Subscription plan not found.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 404,
      });
    }

    const paypalClientId = Deno.env.get('PAYPAL_CLIENT_ID');
    const paypalClientSecret = Deno.env.get('PAYPAL_CLIENT_SECRET');
    const paypalApiBaseUrl = Deno.env.get('PAYPAL_API_BASE_URL'); // e.g., https://api-m.sandbox.paypal.com or https://api-m.paypal.com

    if (!paypalClientId || !paypalClientSecret || !paypalApiBaseUrl) {
      return new Response(JSON.stringify({ error: 'PayPal API keys or base URL not configured in Supabase secrets.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    // 1. Obtain an access token
    const authResponse = await fetch(`${paypalApiBaseUrl}/v1/oauth2/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${btoa(`${paypalClientId}:${paypalClientSecret}`)}`,
      },
      body: 'grant_type=client_credentials',
    });

    const authData = await authResponse.json();
    if (!authResponse.ok) {
      console.error('PayPal Auth Error:', authData);
      return new Response(JSON.stringify({ error: authData.error_description || 'Failed to get PayPal access token.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: authResponse.status,
      });
    }
    const accessToken = authData.access_token;

    // 2. Create a PayPal Product (if not already created, or use a static one)
    // For simplicity, we'll assume a product exists or create a generic one.
    // In a real app, you'd manage products and plans via PayPal API or dashboard.
    // This is a simplified example.
    const productId = `PROD-${organizationId}`; // Unique product ID per organization or a static one
    const createProductResponse = await fetch(`${paypalApiBaseUrl}/v1/catalogs/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        name: `GuardsManagementApp - ${plan.name}`,
        description: `Subscription for ${plan.name} plan.`,
        type: 'SERVICE',
        category: 'SOFTWARE',
        image_url: `${siteUrl}/logo.png`, // Replace with your app logo
        home_url: siteUrl,
      }),
    });

    const productData = await createProductResponse.json();
    if (!createProductResponse.ok && productData.name !== 'DUPLICATE_RESOURCE') {
      console.error('PayPal Create Product Error:', productData);
      // Don't fail if product already exists
    }
    const actualProductId = productData.id || productId; // Use existing ID if duplicate, otherwise new one

    // 3. Create a PayPal Plan (if not already created, or use a static one)
    // This is also simplified. In production, you'd map your internal plans to PayPal plans.
    const paypalPlanId = `PLAN-${plan.id}`; // Unique PayPal plan ID based on your internal plan ID
    const createPaypalPlanResponse = await fetch(`${paypalApiBaseUrl}/v1/billing/plans`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        product_id: actualProductId,
        name: plan.name,
        description: plan.description || plan.name,
        status: 'ACTIVE',
        billing_cycles: [
          {
            frequency: {
              interval_unit: plan.billing_cycle.toUpperCase() === 'ANNUAL' ? 'YEAR' : 'MONTH', // Map 'annual' to 'YEAR', others to 'MONTH'
              interval_count: 1,
            },
            tenure_type: 'REGULAR',
            sequence: 1,
            total_cycles: 0, // For continuous billing
            pricing_scheme: {
              fixed_price: {
                value: plan.price.toFixed(2),
                currency_code: plan.currency,
              },
            },
          },
        ],
        payment_preferences: {
          auto_bill_outstanding: true,
          setup_fee: {
            value: "0.00",
            currency_code: plan.currency,
          },
          setup_fee_failure_action: 'CONTINUE',
          // The following is for trial periods, if applicable
          // if (plan.has_trial) {
          //   setup_fee: { value: "0.00", currency_code: plan.currency },
          //   setup_fee_failure_action: 'CONTINUE',
          //   payment_failure_threshold: 3,
          // }
        },
        taxes: {
          percentage: "0", // Assuming taxes are handled separately or not applicable for this example
          inclusive: false,
        },
      }),
    });

    const paypalPlanData = await createPaypalPlanResponse.json();
    if (!createPaypalPlanResponse.ok && paypalPlanData.name !== 'DUPLICATE_RESOURCE') {
      console.error('PayPal Create Plan Error:', paypalPlanData);
      // Don't fail if plan already exists
    }
    const actualPaypalPlanId = paypalPlanData.id || paypalPlanId; // Use existing ID if duplicate, otherwise new one

    // 4. Create a PayPal Subscription
    const createSubscriptionResponse = await fetch(`${paypalApiBaseUrl}/v1/billing/subscriptions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        plan_id: actualPaypalPlanId,
        subscriber: {
          name: {
            given_name: customerName.split(' ')[0],
            surname: customerName.split(' ').slice(1).join(' '),
          },
          email_address: customerEmail,
        },
        application_context: {
          return_url: `${siteUrl}/client/subscriptions?payment_status=success&payment_gateway=paypal&subscription_id={paypal_subscription_id}`,
          cancel_url: `${siteUrl}/client/subscriptions?payment_status=cancelled&payment_gateway=paypal`,
          brand_name: 'GuardsManagementApp',
          locale: 'en-US',
          shipping_preference: 'NO_SHIPPING',
          user_action: 'SUBSCRIBE_NOW',
          payment_method: {
            payer_selected: 'PAYPAL',
            payee_preferred: 'IMMEDIATE_PAYMENT_REQUIRED',
          },
        },
        custom_id: organizationId, // Use organizationId as custom_id for linking
        // quantity: 1, // If your plan is quantity-based
      }),
    });

    const subscriptionData = await createSubscriptionResponse.json();
    if (!createSubscriptionResponse.ok) {
      console.error('PayPal Create Subscription Error:', subscriptionData);
      return new Response(JSON.stringify({ error: subscriptionData.message || 'Failed to create PayPal subscription.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: createSubscriptionResponse.status,
      });
    }

    const approvalLink = subscriptionData.links.find((link: any) => link.rel === 'approve');
    if (!approvalLink) {
      return new Response(JSON.stringify({ error: 'No approval link found for PayPal subscription.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    return new Response(JSON.stringify({ approval_url: approvalLink.href, paypal_subscription_id: subscriptionData.id }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Error in create-paypal-subscription function:', error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});