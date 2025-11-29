import express from 'express';
import { body, validationResult } from 'express-validator';
import pool from '../config/database.js';

const router = express.Router();

// Get current user's organization
router.get('/me', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM organizations WHERE id = $1',
      [req.user.organization_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Organization not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get organization error:', error);
    res.status(500).json({ error: 'Failed to get organization' });
  }
});

// Update organization (admin only)
router.put('/me', [
  body('name').optional().trim().notEmpty(),
  body('trial_ends_at').optional().isISO8601(),
  body('license_key').optional().trim()
], async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'company_admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, trial_ends_at, license_key } = req.body;
    
    const result = await pool.query(
      `UPDATE organizations 
       SET name = COALESCE($1, name),
           trial_ends_at = COALESCE($2, trial_ends_at),
           license_key = COALESCE($3, license_key),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING *`,
      [name, trial_ends_at, license_key, req.user.organization_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Organization not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update organization error:', error);
    res.status(500).json({ error: 'Failed to update organization' });
  }
});

// Get organization stats (admin only)
router.get('/me/stats', async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'company_admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const orgId = req.user.organization_id;

    // Get counts for various entities
    const [usersResult, incidentsResult, shiftsResult, timesheetsResult] = await Promise.all([
      pool.query('SELECT COUNT(*) as count FROM profiles WHERE organization_id = $1', [orgId]),
      pool.query('SELECT COUNT(*) as count FROM incidents WHERE organization_id = $1', [orgId]),
      pool.query('SELECT COUNT(*) as count FROM shifts WHERE organization_id = $1', [orgId]),
      pool.query('SELECT COUNT(*) as count FROM timesheets WHERE organization_id = $1', [orgId])
    ]);

    const stats = {
      total_users: parseInt(usersResult.rows[0].count),
      total_incidents: parseInt(incidentsResult.rows[0].count),
      total_shifts: parseInt(shiftsResult.rows[0].count),
      total_timesheets: parseInt(timesheetsResult.rows[0].count)
    };

    res.json(stats);
  } catch (error) {
    console.error('Get organization stats error:', error);
    res.status(500).json({ error: 'Failed to get organization stats' });
  }
});

// Create new organization (for self-hosted setup)
router.post('/', [
  body('name').trim().notEmpty(),
  body('plan_type').optional().isIn(['trial', 'saas_paid', 'self_hosted']),
  body('license_key').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, plan_type = 'trial', license_key } = req.body;
    
    const result = await pool.query(
      `INSERT INTO organizations (name, plan_type, license_key, trial_ends_at) 
       VALUES ($1, $2, $3, $4) 
       RETURNING *`,
      [name, plan_type, license_key, plan_type === 'trial' ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) : null]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create organization error:', error);
    res.status(500).json({ error: 'Failed to create organization' });
  }
});

// Get all organizations (super admin only)
router.get('/', async (req, res) => {
  try {
    // This would require a super_admin role check in production
    const result = await pool.query(
      'SELECT * FROM organizations ORDER BY created_at DESC LIMIT 100'
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get organizations error:', error);
    res.status(500).json({ error: 'Failed to get organizations' });
  }
});

// Update organization by ID (super admin only)
router.put('/:id', [
  body('name').optional().trim().notEmpty(),
  body('plan_type').optional().isIn(['trial', 'saas_paid', 'self_hosted']),
  body('trial_ends_at').optional().isISO8601(),
  body('license_key').optional().trim()
], async (req, res) => {
  try {
    // This would require a super_admin role check in production
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, plan_type, trial_ends_at, license_key } = req.body;
    
    const result = await pool.query(
      `UPDATE organizations 
       SET name = COALESCE($1, name),
           plan_type = COALESCE($2, plan_type),
           trial_ends_at = COALESCE($3, trial_ends_at),
           license_key = COALESCE($4, license_key),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $5
       RETURNING *`,
      [name, plan_type, trial_ends_at, license_key, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Organization not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update organization error:', error);
    res.status(500).json({ error: 'Failed to update organization' });
  }
});

// Delete organization (super admin only)
router.delete('/:id', async (req, res) => {
  try {
    // This would require a super_admin role check in production
    const result = await pool.query(
      'DELETE FROM organizations WHERE id = $1 RETURNING id',
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Organization not found' });
    }

    res.json({ message: 'Organization deleted successfully' });
  } catch (error) {
    console.error('Delete organization error:', error);
    res.status(500).json({ error: 'Failed to delete organization' });
  }
});

export default router;