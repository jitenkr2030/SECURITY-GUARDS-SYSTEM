import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8';
import Stripe from 'https://esm.sh/stripe@16.2.0?target=deno';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { planId, organizationId, customerEmail, customerName } = await req.json();

    if (!planId || !organizationId || !customerEmail || !customerName) {
      return new Response(JSON.stringify({ error: 'Missing required subscription details: planId, organizationId, customerEmail, customerName.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    const supabaseAdminClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Fetch plan details from your database, including stripe_price_id
    const { data: plan, error: planError } = await supabaseAdminClient
      .from('subscription_plans')
      .select('id, name, price, currency, billing_cycle, stripe_price_id')
      .eq('id', planId)
      .single();

    if (planError || !plan) {
      console.error('Error fetching plan details:', planError?.message || 'Plan not found.');
      return new Response(JSON.stringify({ error: 'Subscription plan not found or missing Stripe Price ID.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 404,
      });
    }

    if (!plan.stripe_price_id) {
        return new Response(JSON.stringify({ error: `Stripe Price ID not configured for plan: ${plan.name}.` }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400,
        });
    }

    const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY');
    const siteUrl = Deno.env.get('SITE_URL');

    if (!stripeSecretKey || !siteUrl) {
      return new Response(JSON.stringify({ error: 'Stripe Secret Key or SITE_URL not configured in Supabase secrets.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: '2024-06-20', // Use a recent API version
      httpClient: Stripe.createFetchHttpClient(),
    });

    // Check if organization already has a Stripe customer ID
    let stripeCustomerId: string | null = null;
    const { data: organization, error: orgError } = await supabaseAdminClient
      .from('organizations')
      .select('stripe_customer_id')
      .eq('id', organizationId)
      .single();

    if (orgError) {
      console.error('Error fetching organization for Stripe customer ID:', orgError.message);
      // Proceed without customer ID if there's an error, Stripe will create a new one
    } else if (organization?.stripe_customer_id) {
      stripeCustomerId = organization.stripe_customer_id;
    }

    // If no Stripe customer ID, create one
    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: customerEmail,
        name: customerName,
        metadata: {
          organization_id: organizationId,
        },
      });
      stripeCustomerId = customer.id;

      // Save the new Stripe customer ID to your organization table
      const { error: updateOrgError } = await supabaseAdminClient
        .from('organizations')
        .update({ stripe_customer_id: stripeCustomerId })
        .eq('id', organizationId);

      if (updateOrgError) {
        console.error('Error saving Stripe customer ID to organization:', updateOrgError.message);
        // Log but don't fail, as the customer is created in Stripe
      }
    }

    const checkoutSession = await stripe.checkout.sessions.create({
      customer: stripeCustomerId,
      mode: 'subscription',
      line_items: [
        {
          price: plan.stripe_price_id,
          quantity: 1,
        },
      ],
      success_url: `${siteUrl}/client/subscriptions?payment_status=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/client/subscriptions?payment_status=cancelled`,
      subscription_data: {
        metadata: {
          organization_id: organizationId,
          plan_id: plan.id,
        },
      },
      metadata: {
        organization_id: organizationId,
        plan_id: plan.id,
      },
    });

    return new Response(JSON.stringify({ checkout_session_url: checkoutSession.url }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Error in create-stripe-checkout-session function:', error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});