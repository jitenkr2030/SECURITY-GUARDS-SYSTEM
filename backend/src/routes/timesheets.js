import express from 'express';
import { query, validationResult } from 'express-validator';
import pool from '../config/database.js';

const router = express.Router();

// Get all timesheets for organization
router.get('/', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('guard_id').optional().isUUID(),
  query('status').optional().isIn(['pending', 'approved', 'rejected'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const { guard_id, status } = req.query;

    let queryText = `
      SELECT 
        t.*,
        guard.first_name as guard_first_name,
        guard.last_name as guard_last_name,
        shift.title as shift_title
      FROM timesheets t
      LEFT JOIN profiles guard ON t.guard_id = guard.id
      LEFT JOIN shifts ON t.shift_id = shifts.id
      WHERE t.organization_id = $1
    `;
    const queryParams = [req.user.organization_id];
    let paramCount = 1;

    if (guard_id) {
      queryText += ` AND t.guard_id = $${++paramCount}`;
      queryParams.push(guard_id);
    }

    if (status) {
      queryText += ` AND t.status = $${++paramCount}`;
      queryParams.push(status);
    }

    queryText += ` ORDER BY t.created_at DESC LIMIT $${++paramCount} OFFSET $${++paramCount}`;
    queryParams.push(limit, offset);

    const result = await pool.query(queryText, queryParams);
    const total = result.rows.length; // Simplified for demo

    res.json({
      timesheets: result.rows,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    console.error('Get timesheets error:', error);
    res.status(500).json({ error: 'Failed to get timesheets' });
  }
});

// Get my timesheets (for guards)
router.get('/my-timesheets', async (req, res) => {
  try {
    if (req.user.role !== 'guard') {
      return res.status(403).json({ error: 'Only guards can view their timesheets' });
    }

    const result = await pool.query(`
      SELECT 
        t.*,
        shift.title as shift_title,
        shift.start_time as shift_start_time,
        shift.end_time as shift_end_time
      FROM timesheets t
      LEFT JOIN shifts ON t.shift_id = shifts.id
      WHERE t.guard_id = $1 AND t.organization_id = $2
      ORDER BY t.created_at DESC
    `, [req.user.id, req.user.organization_id]);

    res.json(result.rows);
  } catch (error) {
    console.error('Get my timesheets error:', error);
    res.status(500).json({ error: 'Failed to get my timesheets' });
  }
});

// Update timesheet status (admin only)
router.put('/:id/status', async (req, res) => {
  try {
    if (req.user.role !== 'company_admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { status } = req.body;

    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const result = await pool.query(
      `UPDATE timesheets 
       SET status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2 AND organization_id = $3
       RETURNING *`,
      [status, req.params.id, req.user.organization_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Timesheet not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update timesheet status error:', error);
    res.status(500).json({ error: 'Failed to update timesheet status' });
  }
});

export default router;