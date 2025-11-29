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
    const payload = await req.json();
    console.log('PayPal Webhook Received:', JSON.stringify(payload, null, 2));

    // IMPORTANT: For production, you MUST verify the webhook signature.
    // PayPal provides a 'paypal-transmission-id', 'paypal-transmission-time', 'paypal-transmission-sig', and 'paypal-cert-url' headers.
    // You'll need to fetch the certificate from paypal-cert-url and verify the signature.
    // For simplicity, this example skips signature verification, but it's critical for security.

    const supabaseAdminClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '' // Use service role key for admin access
    );

    const eventType = payload.event_type;
    const resource = payload.resource; // Contains the subscription or payment object

    if (!resource || !resource.id) {
      console.warn('PayPal webhook payload missing resource or resource ID. Cannot process.');
      return new Response(JSON.stringify({ message: 'Missing resource ID in payload' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    let paypalSubscriptionId: string | null = null;
    let organizationId: string | null = null;

    // For subscription-related events, the resource.id is the PayPal subscription ID
    if (resource.id.startsWith('I-')) { // PayPal subscription IDs start with 'I-'
      paypalSubscriptionId = resource.id;
      organizationId = resource.custom_id; // This is the organization_id we passed
    } else if (resource.billing_agreement_id && resource.billing_agreement_id.startsWith('I-')) {
      // For payment events, the billing_agreement_id is the PayPal subscription ID
      paypalSubscriptionId = resource.billing_agreement_id;
      organizationId = resource.custom_id;
    }

    if (!paypalSubscriptionId || !organizationId) {
      console.warn('Could not extract PayPal subscription ID or organization ID from webhook payload.');
      return new Response(JSON.stringify({ message: 'Could not identify target subscription/organization' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    // Fetch the existing subscription record to get its internal ID
    const { data: existingSubscription, error: fetchSubError } = await supabaseAdminClient
      .from('subscriptions')
      .select('id, organization_id')
      .eq('gateway_subscription_id', paypalSubscriptionId)
      .eq('payment_gateway', 'paypal')
      .single();

    if (fetchSubError || !existingSubscription) {
      console.error(`Could not find internal subscription for PayPal ID ${paypalSubscriptionId}:`, fetchSubError?.message);
      // If not found, it might be a new subscription that hasn't been recorded yet, or an old one.
      // For simplicity, we'll return 404, but in a real app, you might try to create it if it's an 'ACTIVATED' event.
      return new Response(JSON.stringify({ error: 'Internal subscription not found.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 404,
      });
    }

    let newStatus: string;
    let updateOrgPlanType: string | null = null;

    switch (eventType) {
      case 'BILLING.SUBSCRIPTION.ACTIVATED':
        newStatus = 'active';
        updateOrgPlanType = 'saas_paid';
        break;
      case 'BILLING.SUBSCRIPTION.UPDATED':
      case 'BILLING.SUBSCRIPTION.RENEWED':
        newStatus = resource.status ? resource.status.toLowerCase() : 'active'; // Use PayPal's status, default to active
        if (newStatus === 'active' || newStatus === 'approved') {
          updateOrgPlanType = 'saas_paid';
        }
        break;
      case 'BILLING.SUBSCRIPTION.CANCELLED':
      case 'BILLING.SUBSCRIPTION.SUSPENDED':
      case 'BILLING.SUBSCRIPTION.EXPIRED':
        newStatus = resource.status ? resource.status.toLowerCase() : 'cancelled'; // Use PayPal's status, default to cancelled
        updateOrgPlanType = 'free'; // Revert to free plan
        break;
      case 'PAYMENT.SALE.COMPLETED':
        // This event indicates a successful payment for a subscription cycle
        const paymentAmount = parseFloat(resource.amount.total);
        const paymentCurrency = resource.amount.currency;
        const paymentId = resource.id; // PayPal's payment ID for this transaction
        const invoiceDate = resource.create_time;

        // Insert a new record into 'subscription_invoices' table
        const { error: insertInvoiceError } = await supabaseAdminClient
          .from('subscription_invoices')
          .insert({
            subscription_id: existingSubscription.id,
            cashfree_invoice_id: paymentId, // Using PayPal payment ID as generic invoice ID
            amount: paymentAmount,
            currency: paymentCurrency,
            status: 'paid',
            invoice_date: invoiceDate,
            invoice_url: null, // PayPal doesn't provide a direct invoice URL here, might need to generate or link to PayPal dashboard
          });

        if (insertInvoiceError) {
          console.error(`Error inserting subscription invoice for PayPal payment ${paymentId}:`, insertInvoiceError.message);
        } else {
          console.log(`Subscription invoice for PayPal payment ${paymentId} recorded successfully.`);
        }
        // No need to update subscription status here, as it's handled by SUBSCRIPTION events
        return new Response(JSON.stringify({ message: 'PayPal payment webhook received and processed' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        });

      case 'PAYMENT.SALE.DENIED':
      case 'PAYMENT.SALE.REFUNDED':
      case 'PAYMENT.SALE.REVERSED':
        // Handle failed/refunded payments if necessary, e.g., update subscription status to 'past_due' or 'unpaid'
        console.log(`Unhandled PayPal payment event: ${eventType} for subscription ${paypalSubscriptionId}`);
        // You might want to fetch the subscription status from PayPal API to get the most accurate status
        break;

      default:
        console.log(`Unhandled PayPal event type: ${eventType}`);
        break;
    }

    // Update the subscription status in your 'subscriptions' table
    const { error: updateSubError } = await supabaseAdminClient
      .from('subscriptions')
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', existingSubscription.id);

    if (updateSubError) {
      console.error(`Error updating subscription ${existingSubscription.id} status to ${newStatus}:`, updateSubError.message);
    } else {
      console.log(`Subscription ${existingSubscription.id} status updated to ${newStatus}.`);
    }

    // Also update the organization's plan_type if specified
    if (updateOrgPlanType) {
      const { error: updateOrgError } = await supabaseAdminClient
        .from('organizations')
        .update({ plan_type: updateOrgPlanType, trial_ends_at: null }) // End trial if active
        .eq('id', existingSubscription.organization_id);
      if (updateOrgError) {
        console.error('Error updating organization plan_type from PayPal webhook:', updateOrgError.message);
      }
    }

    return new Response(JSON.stringify({ message: 'PayPal webhook received and processed' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Error processing PayPal webhook:', error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});