import express from 'express';
import { body, validationResult } from 'express-validator';
import pool from '../config/database.js';

const router = express.Router();

// Get current user profile
router.get('/me', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        p.id, p.email, p.first_name, p.last_name, p.role, 
        p.organization_id, p.avatar_url, p.timezone, p.date_format,
        o.name as organization_name, o.plan_type, o.trial_ends_at, o.license_key
      FROM profiles p
      LEFT JOIN organizations o ON p.organization_id = o.id
      WHERE p.id = $1
    `, [req.user.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to get profile' });
  }
});

// Update current user profile
router.put('/me', [
  body('first_name').optional().trim().notEmpty(),
  body('last_name').optional().trim().notEmpty(),
  body('timezone').optional().isString(),
  body('date_format').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { first_name, last_name, timezone, date_format, avatar_url } = req.body;
    
    const result = await pool.query(
      `UPDATE profiles 
       SET first_name = COALESCE($1, first_name),
           last_name = COALESCE($2, last_name),
           timezone = COALESCE($3, timezone),
           date_format = COALESCE($4, date_format),
           avatar_url = COALESCE($5, avatar_url),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $6
       RETURNING id, email, first_name, last_name, role, organization_id, avatar_url, timezone, date_format`,
      [first_name, last_name, timezone, date_format, avatar_url, req.user.id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Get all profiles in organization (admin only)
router.get('/', async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'company_admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const result = await pool.query(`
      SELECT 
        p.id, p.email, p.first_name, p.last_name, p.role, 
        p.organization_id, p.avatar_url, p.created_at
      FROM profiles p
      WHERE p.organization_id = $1
      ORDER BY p.created_at DESC
    `, [req.user.organization_id]);

    res.json(result.rows);
  } catch (error) {
    console.error('Get profiles error:', error);
    res.status(500).json({ error: 'Failed to get profiles' });
  }
});

// Get profile by ID (admin only)
router.get('/:id', async (req, res) => {
  try {
    // Check if user is admin or accessing own profile
    if (req.user.role !== 'company_admin' && req.user.id !== req.params.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const result = await pool.query(`
      SELECT 
        p.id, p.email, p.first_name, p.last_name, p.role, 
        p.organization_id, p.avatar_url, p.timezone, p.date_format,
        o.name as organization_name
      FROM profiles p
      LEFT JOIN organizations o ON p.organization_id = o.id
      WHERE p.id = $1
    `, [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    // Check if profile belongs to same organization (except for super admin)
    if (req.user.role !== 'super_admin' && 
        result.rows[0].organization_id !== req.user.organization_id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get profile by ID error:', error);
    res.status(500).json({ error: 'Failed to get profile' });
  }
});

// Update profile by ID (admin only)
router.put('/:id', [
  body('first_name').optional().trim().notEmpty(),
  body('last_name').optional().trim().notEmpty(),
  body('role').optional().isIn(['company_admin', 'guard', 'client', 'field_officer'])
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

    const { first_name, last_name, role, avatar_url } = req.body;
    
    const result = await pool.query(
      `UPDATE profiles 
       SET first_name = COALESCE($1, first_name),
           last_name = COALESCE($2, last_name),
           role = COALESCE($3, role),
           avatar_url = COALESCE($4, avatar_url),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $5 AND organization_id = $6
       RETURNING id, email, first_name, last_name, role, organization_id, avatar_url`,
      [first_name, last_name, role, avatar_url, req.params.id, req.user.organization_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Delete profile (admin only)
router.delete('/:id', async (req, res) => {
  try {
    // Check if user is admin and not deleting self
    if (req.user.role !== 'company_admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (req.user.id === req.params.id) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    const result = await pool.query(
      'DELETE FROM profiles WHERE id = $1 AND organization_id = $2 RETURNING id',
      [req.params.id, req.user.organization_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    res.json({ message: 'Profile deleted successfully' });
  } catch (error) {
    console.error('Delete profile error:', error);
    res.status(500).json({ error: 'Failed to delete profile' });
  }
});

export default router;