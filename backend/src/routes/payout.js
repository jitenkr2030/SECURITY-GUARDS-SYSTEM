import express from 'express';
import { body, validationResult } from 'express-validator';
import pool from '../config/database.js';

const router = express.Router();

// Initiate payout for guard
router.post('/initiate', [
  body('guard_id').isUUID(),
  body('amount').isFloat({ min: 0 }),
  body('description').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Check if user is admin or field officer
    if (!['company_admin', 'field_officer'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { guard_id, amount, description } = req.body;

    // Verify guard belongs to same organization
    const guard = await pool.query(
      'SELECT id FROM profiles WHERE id = $1 AND organization_id = $2 AND role = $3',
      [guard_id, req.user.organization_id, 'guard']
    );

    if (guard.rows.length === 0) {
      return res.status(404).json({ error: 'Guard not found' });
    }

    // In a real implementation, you would integrate with a payment processor
    // For demo purposes, we'll simulate the payout process
    const payoutData = {
      id: crypto.randomUUID(),
      guard_id,
      amount,
      description: description || 'Guard payout',
      status: 'pending',
      initiated_by: req.user.id,
      organization_id: req.user.organization_id,
      created_at: new Date()
    };

    // For demo, we'll return the payout data without storing it
    res.json({
      message: 'Payout initiated successfully',
      payout: payoutData,
      // In production: store payout in database and process via payment API
      note: 'This is a demo response. In production, integrate with Stripe Connect, PayPal, or similar service.'
    });
  } catch (error) {
    console.error('Initiate payout error:', error);
    res.status(500).json({ error: 'Failed to initiate payout' });
  }
});

// Get payout history for organization
router.get('/history', async (req, res) => {
  try {
    // Check if user is admin or field officer
    if (!['company_admin', 'field_officer'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // For demo purposes, return empty array
    // In production, you'd query the payouts table
    res.json({
      payouts: [],
      message: 'No payouts found. This feature requires payment processor integration.'
    });
  } catch (error) {
    console.error('Get payout history error:', error);
    res.status(500).json({ error: 'Failed to get payout history' });
  }
});

// Get payout statistics
router.get('/stats', async (req, res) => {
  try {
    // Check if user is admin or field officer
    if (!['company_admin', 'field_officer'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // For demo purposes, return mock stats
    res.json({
      total_payouts: 0,
      pending_payouts: 0,
      completed_payouts: 0,
      total_amount: 0
    });
  } catch (error) {
    console.error('Get payout stats error:', error);
    res.status(500).json({ error: 'Failed to get payout statistics' });
  }
});

export default router;