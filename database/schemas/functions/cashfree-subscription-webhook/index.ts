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
    console.log('Cashfree Subscription Webhook Received:', JSON.stringify(payload, null, 2));

    // IMPORTANT: For production, you MUST verify the webhook signature.
    // This protects against spoofed requests.
    // Cashfree provides a 'x-webhook-signature' header.
    // You'll need to compute the HMAC-SHA256 hash of the payload using your webhook secret
    // and compare it with the received signature.
    // const cashfreeWebhookSecret = Deno.env.get('CASHFREE_WEBHOOK_SECRET');
    // if (!verifySignature(req.headers, payload, cashfreeWebhookSecret)) {
    //   return new Response(JSON.stringify({ error: 'Invalid signature' }), {
    //     headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    //     status: 401,
    //   });
    // }

    const supabaseAdminClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '' // Use service role key for admin access
    );

    const eventType = payload.event_type;
    const subscriptionId = payload.data?.subscription?.subscription_id; // Cashfree's subscription ID
    const orderId = payload.data?.order?.order_id; // Cashfree's order ID for a charge
    const paymentId = payload.data?.payment?.payment_id; // Cashfree's payment ID for a charge
    const subscriptionStatus = payload.data?.subscription?.subscription_status;
    const invoiceAmount = payload.data?.order?.order_amount;
    const invoiceCurrency = payload.data?.order?.order_currency;
    const invoiceStatus = payload.data?.order?.order_status;
    const invoiceUrl = payload.data?.order?.order_url; // Or payment_link for invoice URL

    if (!subscriptionId && !orderId) {
      console.warn('Webhook payload missing subscription_id or order_id. Cannot process.');
      return new Response(JSON.stringify({ message: 'Missing required IDs in payload' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    switch (eventType) {
      case 'SUBSCRIPTION_ACTIVATED':
      case 'SUBSCRIPTION_UPDATED':
      case 'SUBSCRIPTION_CANCELLED':
      case 'SUBSCRIPTION_PAUSED':
      case 'SUBSCRIPTION_RESUMED':
      case 'SUBSCRIPTION_FAILED':
        // Update the status of the subscription in your 'subscriptions' table
        if (subscriptionId && subscriptionStatus) {
          const { error: updateError } = await supabaseAdminClient
            .from('subscriptions')
            .update({ status: subscriptionStatus.toLowerCase(), updated_at: new Date().toISOString() })
            .eq('gateway_subscription_id', subscriptionId) // Use generic column
            .eq('payment_gateway', 'cashfree'); // Filter by payment gateway

          if (updateError) {
            console.error(`Error updating subscription status for ${subscriptionId}:`, updateError.message);
          } else {
            console.log(`Subscription ${subscriptionId} status updated to ${subscriptionStatus}`);
          }
        }
        break;

      case 'SUBSCRIPTION_CHARGED':
        // This event indicates a successful recurring payment for a subscription
        if (subscriptionId && orderId && paymentId && invoiceAmount && invoiceCurrency && invoiceStatus) {
          // Find the internal subscription ID first
          const { data: internalSubscription, error: fetchSubError } = await supabaseAdminClient
            .from('subscriptions')
            .select('id')
            .eq('gateway_subscription_id', subscriptionId) // Use generic column
            .eq('payment_gateway', 'cashfree') // Filter by payment gateway
            .single();

          if (fetchSubError || !internalSubscription) {
            console.error(`Could not find internal subscription for Cashfree ID ${subscriptionId}:`, fetchSubError?.message);
            break;
          }

          // Insert a new record into 'subscription_invoices' table
          const { error: insertInvoiceError } = await supabaseAdminClient
            .from('subscription_invoices')
            .insert({
              subscription_id: internalSubscription.id,
              cashfree_invoice_id: orderId, // Using orderId as invoice ID for now
              amount: invoiceAmount,
              currency: invoiceCurrency,
              status: invoiceStatus.toLowerCase(),
              invoice_date: new Date().toISOString(),
              invoice_url: invoiceUrl || null, // Store the invoice URL if provided
            });

          if (insertInvoiceError) {
            console.error(`Error inserting subscription invoice for order ${orderId}:`, insertInvoiceError.message);
          } else {
            console.log(`Subscription invoice for order ${orderId} recorded successfully.`);
          }

          // Optionally, update the main subscription status to 'active' if it's not already
          if (subscriptionStatus) {
            const { error: updateSubStatusError } = await supabaseAdminClient
              .from('subscriptions')
              .update({ status: subscriptionStatus.toLowerCase(), updated_at: new Date().toISOString() })
              .eq('gateway_subscription_id', subscriptionId) // Use generic column
              .eq('payment_gateway', 'cashfree'); // Filter by payment gateway
            if (updateSubStatusError) {
              console.error(`Error updating subscription status after charge for ${subscriptionId}:`, updateSubStatusError.message);
            }
          }
        }
        break;

      case 'SUBSCRIPTION_CHARGE_FAILED':
        // Handle failed charges, e.g., update subscription status to 'past_due' or 'failed'
        if (subscriptionId && subscriptionStatus) {
          const { error: updateError } = await supabaseAdminClient
            .from('subscriptions')
            .update({ status: subscriptionStatus.toLowerCase(), updated_at: new Date().toISOString() })
            .eq('gateway_subscription_id', subscriptionId) // Use generic column
            .eq('payment_gateway', 'cashfree'); // Filter by payment gateway

          if (updateError) {
            console.error(`Error updating subscription status for failed charge ${subscriptionId}:`, updateError.message);
          } else {
            console.log(`Subscription ${subscriptionId} status updated to ${subscriptionStatus} due to failed charge.`);
          }
        }
        break;

      default:
        console.log(`Unhandled Cashfree event type: ${eventType}`);
        break;
    }

    return new Response(JSON.stringify({ message: 'Webhook received and processed' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Error processing Cashfree subscription webhook:', error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});

// Helper function for signature verification (implement as needed for production)
// function verifySignature(headers: Headers, payload: any, secret: string): boolean {
//   const signature = headers.get('x-webhook-signature');
//   // Implement HMAC-SHA256 verification using the secret and payload
//   // For example: crypto.createHmac('sha256', secret).update(JSON.stringify(payload)).digest('base64');
//   return true; // Placeholder
// }