import express from 'express';
import Stripe from 'stripe';
import pool from '../config/database.js';

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_demo');

// Create Stripe checkout session
router.post('/create-checkout-session', async (req, res) => {
  try {
    const { planType } = req.body;
    
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: { name: `Security Guards ${planType} Plan` },
          unit_amount: planType === 'premium' ? 9900 : 4900, // $99 or $49
        },
        quantity: 1,
      }],
      mode: 'subscription',
      success_url: `${process.env.FRONTEND_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/cancel`,
      metadata: {
        organizationId: req.user.organization_id,
        planType: planType
      }
    });

    res.json({ sessionId: session.id });
  } catch (error) {
    console.error('Stripe checkout error:', error);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

// Handle Stripe webhook
router.post('/webhook', async (req, res) => {
  try {
    const sig = req.headers['stripe-signature'];
    const event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);

    switch (event.type) {
      case 'checkout.session.completed':
        const session = event.data.object;
        
        // Update organization plan type
        await pool.query(
          'UPDATE organizations SET plan_type = $1 WHERE id = $2',
          [session.metadata.planType, session.metadata.organizationId]
        );

        // Create subscription record
        await pool.query(
          `INSERT INTO subscriptions (organization_id, plan_type, status, current_period_start, current_period_end) 
           VALUES ($1, $2, $3, $4, $5)`,
          [session.metadata.organizationId, session.metadata.planType, 'active', new Date(), new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)]
        );
        break;
      
      case 'invoice.payment_succeeded':
        // Handle successful payment
        break;
      
      case 'customer.subscription.deleted':
        // Handle subscription cancellation
        break;
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(400).json({ error: 'Webhook error' });
  }
});

export default router;