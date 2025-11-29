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
    console.log('Cashfree Order Webhook Received:', JSON.stringify(payload, null, 2));

    // IMPORTANT: For production, you MUST verify the webhook signature.
    // This protects against spoofed requests.
    // Cashfree provides a 'x-webhook-signature' header.
    // You'll need to compute the HMAC-SHA256 hash of the payload using your webhook secret
    // and compare it with the received signature.
    // const cashfreeWebhookSecret = Deno.env.get('CASHFREE_ORDER_WEBHOOK_SECRET'); // Define a separate secret for order webhooks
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
    const orderId = payload.data?.order?.order_id; // Your internal order_id (cashfree_order_id in payments table)
    const paymentId = payload.data?.payment?.payment_id; // Cashfree's payment ID
    const orderStatus = payload.data?.order?.order_status;
    const paymentStatus = payload.data?.payment?.payment_status; // Specific payment status

    if (!orderId) {
      console.warn('Cashfree Order Webhook payload missing order_id. Cannot process.');
      return new Response(JSON.stringify({ message: 'Missing order_id in payload' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    let newStatus = 'unknown';
    if (orderStatus === 'PAID' && paymentStatus === 'SUCCESS') {
      newStatus = 'paid';
    } else if (orderStatus === 'FAILED' || paymentStatus === 'FAILED') {
      newStatus = 'failed';
    } else if (orderStatus === 'ACTIVE' || orderStatus === 'PENDING') {
      newStatus = 'pending'; // Or 'processing'
    }

    // Update the 'payments' table
    const { error: updatePaymentError } = await supabaseAdminClient
      .from('payments')
      .update({
        status: newStatus,
        cashfree_payment_id: paymentId || null, // Store Cashfree's payment ID
        updated_at: new Date().toISOString(),
      })
      .eq('cashfree_order_id', orderId); // Match by your internal order ID

    if (updatePaymentError) {
      console.error(`Error updating payment status for order ${orderId}:`, updatePaymentError.message);
      return new Response(JSON.stringify({ error: `Failed to update payment status: ${updatePaymentError.message}` }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    } else {
      console.log(`Payment for order ${orderId} status updated to ${newStatus}.`);
    }

    // If payment is successful, also update the associated invoice status
    if (newStatus === 'paid') {
      const { data: paymentRecord, error: fetchPaymentError } = await supabaseAdminClient
        .from('payments')
        .select('invoice_id')
        .eq('cashfree_order_id', orderId)
        .single();

      if (fetchPaymentError || !paymentRecord) {
        console.error(`Could not find payment record for order ${orderId} to update invoice:`, fetchPaymentError?.message);
      } else {
        const { error: updateInvoiceError } = await supabaseAdminClient
          .from('invoices')
          .update({ status: 'paid', updated_at: new Date().toISOString() })
          .eq('id', paymentRecord.invoice_id);

        if (updateInvoiceError) {
          console.error(`Error updating invoice status for invoice ${paymentRecord.invoice_id}:`, updateInvoiceError.message);
        } else {
          console.log(`Invoice ${paymentRecord.invoice_id} status updated to 'paid'.`);
        }
      }
    }

    return new Response(JSON.stringify({ message: 'Cashfree order webhook received and processed' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Error processing Cashfree order webhook:', error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});