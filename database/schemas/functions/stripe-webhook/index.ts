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

  const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY');
  const stripeWebhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');

  if (!stripeSecretKey || !stripeWebhookSecret) {
    return new Response(JSON.stringify({ error: 'Stripe API keys or webhook secret not configured in Supabase secrets.' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }

  const stripe = new Stripe(stripeSecretKey, {
    apiVersion: '2024-06-20',
    httpClient: Stripe.createFetchHttpClient(),
  });

  const signature = req.headers.get('stripe-signature');
  const body = await req.text(); // Read body as text for signature verification

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature!, stripeWebhookSecret);
  } catch (err) {
    console.error(`Stripe webhook signature verification failed: ${err.message}`);
    return new Response(JSON.stringify({ error: `Webhook Error: ${err.message}` }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }

  const supabaseAdminClient = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '' // Use service role key for admin access
  );

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        const checkoutSession = event.data.object as Stripe.Checkout.Session;
        const organizationIdFromSession = checkoutSession.metadata?.organization_id;
        const planIdFromSession = checkoutSession.metadata?.plan_id;
        const stripeCustomerId = checkoutSession.customer as string;
        const stripeSubscriptionId = checkoutSession.subscription as string;

        if (!organizationIdFromSession || !planIdFromSession || !stripeSubscriptionId) {
          console.error('Missing metadata in checkout.session.completed event:', checkoutSession);
          break;
        }

        // Update the organization's stripe_customer_id if not already set
        if (stripeCustomerId) {
          const { error: updateOrgError } = await supabaseAdminClient
            .from('organizations')
            .update({ stripe_customer_id: stripeCustomerId })
            .eq('id', organizationIdFromSession);
          if (updateOrgError) {
            console.error('Error updating organization with Stripe customer ID:', updateOrgError.message);
          }
        }

        // Fetch plan details to get name, amount, currency, billing_cycle
        const { data: planDetails, error: planDetailsError } = await supabaseAdminClient
          .from('subscription_plans')
          .select('name, price, currency, billing_cycle')
          .eq('id', planIdFromSession)
          .single();

        if (planDetailsError || !planDetails) {
          console.error('Error fetching plan details for subscription:', planDetailsError?.message);
          break;
        }

        // Insert or update the subscription record
        const { error: upsertSubError } = await supabaseAdminClient
          .from('subscriptions')
          .upsert(
            {
              organization_id: organizationIdFromSession,
              gateway_subscription_id: stripeSubscriptionId,
              payment_gateway: 'stripe',
              plan_name: planDetails.name,
              amount: planDetails.price,
              currency: planDetails.currency,
              status: 'active', // Checkout session completed usually means active
              start_date: new Date().toISOString(),
              billing_cycle: planDetails.billing_cycle,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'gateway_subscription_id' } // Update if subscription exists
          );

        if (upsertSubError) {
          console.error('Error upserting subscription after checkout:', upsertSubError.message);
        } else {
          console.log(`Subscription ${stripeSubscriptionId} created/updated for organization ${organizationIdFromSession}.`);
        }

        // Update organization's plan_type to 'saas_paid'
        const { error: updatePlanTypeError } = await supabaseAdminClient
          .from('organizations')
          .update({ plan_type: 'saas_paid', trial_ends_at: null }) // End trial if active
          .eq('id', organizationIdFromSession);
        if (updatePlanTypeError) {
          console.error('Error updating organization plan_type:', updatePlanTypeError.message);
        }

        break;

      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
      case 'customer.subscription.paused':
      case 'customer.subscription.resumed':
        const subscription = event.data.object as Stripe.Subscription;
        const newStatus = subscription.status; // active, canceled, unpaid, past_due, trialing, incomplete, incomplete_expired
        const stripeSubscriptionIdForUpdate = subscription.id;
        const organizationIdFromSub = subscription.metadata?.organization_id;

        if (!organizationIdFromSub) {
          console.warn('Subscription event missing organization_id in metadata:', subscription);
          break;
        }

        const { error: updateSubError } = await supabaseAdminClient
          .from('subscriptions')
          .update({
            status: newStatus,
            start_date: subscription.current_period_start ? new Date(subscription.current_period_start * 1000).toISOString() : null,
            end_date: subscription.current_period_end ? new Date(subscription.current_period_end * 1000).toISOString() : null,
            updated_at: new Date().toISOString(),
          })
          .eq('gateway_subscription_id', stripeSubscriptionIdForUpdate)
          .eq('payment_gateway', 'stripe');

        if (updateSubError) {
          console.error(`Error updating subscription ${stripeSubscriptionIdForUpdate} status to ${newStatus}:`, updateSubError.message);
        } else {
          console.log(`Subscription ${stripeSubscriptionIdForUpdate} status updated to ${newStatus}.`);
        }

        // Also update the organization's plan_type based on subscription status
        let orgPlanType = 'free'; // Default to free if subscription is not active
        if (newStatus === 'active' || newStatus === 'trialing') {
          orgPlanType = 'saas_paid';
        } else if (newStatus === 'canceled' || newStatus === 'unpaid' || newStatus === 'past_due') {
          // If the subscription is truly ended, revert to free or handle grace period
          // For simplicity, setting to 'free' if not active
          orgPlanType = 'free';
        }

        const { error: updateOrgPlanError } = await supabaseAdminClient
          .from('organizations')
          .update({ plan_type: orgPlanType })
          .eq('id', organizationIdFromSub);
        if (updateOrgPlanError) {
          console.error('Error updating organization plan_type from subscription event:', updateOrgPlanError.message);
        }

        break;

      case 'invoice.paid':
        const invoicePaid = event.data.object as Stripe.Invoice;
        const subscriptionIdFromInvoice = invoicePaid.subscription as string;
        const amountPaid = invoicePaid.amount_paid;
        const currencyPaid = invoicePaid.currency;
        const invoiceUrl = invoicePaid.hosted_invoice_url;

        if (!subscriptionIdFromInvoice) {
          console.warn('Invoice.paid event missing subscription ID:', invoicePaid);
          break;
        }

        // Find the internal subscription ID first
        const { data: internalSubscription, error: fetchSubError } = await supabaseAdminClient
          .from('subscriptions')
          .select('id, organization_id')
          .eq('gateway_subscription_id', subscriptionIdFromInvoice)
          .eq('payment_gateway', 'stripe')
          .single();

        if (fetchSubError || !internalSubscription) {
          console.error(`Could not find internal subscription for Stripe ID ${subscriptionIdFromInvoice}:`, fetchSubError?.message);
          break;
        }

        // Insert a new record into 'subscription_invoices' table
        const { error: insertInvoiceError } = await supabaseAdminClient
          .from('subscription_invoices')
          .insert({
            subscription_id: internalSubscription.id,
            cashfree_invoice_id: invoicePaid.id, // Using Stripe invoice ID as generic invoice ID
            amount: amountPaid / 100, // Stripe amounts are in cents
            currency: currencyPaid.toUpperCase(),
            status: 'paid',
            invoice_date: new Date(invoicePaid.created * 1000).toISOString(),
            invoice_url: invoiceUrl || null,
          });

        if (insertInvoiceError) {
          console.error(`Error inserting subscription invoice for Stripe invoice ${invoicePaid.id}:`, insertInvoiceError.message);
        } else {
          console.log(`Subscription invoice for Stripe invoice ${invoicePaid.id} recorded successfully.`);
        }
        break;

      case 'invoice.payment_failed':
        const invoiceFailed = event.data.object as Stripe.Invoice;
        const subscriptionIdFromFailedInvoice = invoiceFailed.subscription as string;

        if (!subscriptionIdFromFailedInvoice) {
          console.warn('Invoice.payment_failed event missing subscription ID:', invoiceFailed);
          break;
        }

        // Update the status of the subscription to reflect payment failure
        const { error: updateFailedSubError } = await supabaseAdminClient
          .from('subscriptions')
          .update({ status: 'past_due', updated_at: new Date().toISOString() }) // Or 'unpaid'
          .eq('gateway_subscription_id', subscriptionIdFromFailedInvoice)
          .eq('payment_gateway', 'stripe');

        if (updateFailedSubError) {
          console.error(`Error updating subscription status for failed invoice ${invoiceFailed.id}:`, updateFailedSubError.message);
        } else {
          console.log(`Subscription ${subscriptionIdFromFailedInvoice} status updated to 'past_due' due to failed payment.`);
        }
        break;

      default:
        console.log(`Unhandled Stripe event type: ${event.type}`);
        break;
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Error processing Stripe webhook:', error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});