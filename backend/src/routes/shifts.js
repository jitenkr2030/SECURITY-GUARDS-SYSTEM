import express from 'express';
import { body, query, validationResult } from 'express-validator';
import pool from '../config/database.js';

const router = express.Router();

// Get all shifts for organization
router.get('/', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(['scheduled', 'in_progress', 'completed', 'cancelled']),
  query('guard_id').optional().isUUID(),
  query('client_id').optional().isUUID()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const { status, guard_id, client_id } = req.query;

    let queryText = `
      SELECT 
        s.*,
        guard.first_name as guard_first_name,
        guard.last_name as guard_last_name,
        client.first_name as client_first_name,
        client.last_name as client_last_name
      FROM shifts s
      LEFT JOIN profiles guard ON s.guard_id = guard.id
      LEFT JOIN profiles client ON s.client_id = client.id
      WHERE s.organization_id = $1
    `;
    const queryParams = [req.user.organization_id];
    let paramCount = 1;

    if (status) {
      queryText += ` AND s.status = $${++paramCount}`;
      queryParams.push(status);
    }

    if (guard_id) {
      queryText += ` AND s.guard_id = $${++paramCount}`;
      queryParams.push(guard_id);
    }

    if (client_id) {
      queryText += ` AND s.client_id = $${++paramCount}`;
      queryParams.push(client_id);
    }

    queryText += ` ORDER BY s.start_time DESC LIMIT $${++paramCount} OFFSET $${++paramCount}`;
    queryParams.push(limit, offset);

    const result = await pool.query(queryText, queryParams);

    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM shifts WHERE organization_id = $1';
    const countParams = [req.user.organization_id];
    let countParamCount = 1;

    if (status) {
      countQuery += ` AND status = $${++countParamCount}`;
      countParams.push(status);
    }

    if (guard_id) {
      countQuery += ` AND guard_id = $${++countParamCount}`;
      countParams.push(guard_id);
    }

    if (client_id) {
      countQuery += ` AND client_id = $${++countParamCount}`;
      countParams.push(client_id);
    }

    const countResult = await pool.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].total);

    res.json({
      shifts: result.rows,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get shifts error:', error);
    res.status(500).json({ error: 'Failed to get shifts' });
  }
});

// Get shift by ID
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        s.*,
        guard.first_name as guard_first_name,
        guard.last_name as guard_last_name,
        client.first_name as client_first_name,
        client.last_name as client_last_name
      FROM shifts s
      LEFT JOIN profiles guard ON s.guard_id = guard.id
      LEFT JOIN profiles client ON s.client_id = client.id
      WHERE s.id = $1 AND s.organization_id = $2
    `, [req.params.id, req.user.organization_id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Shift not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get shift error:', error);
    res.status(500).json({ error: 'Failed to get shift' });
  }
});

// Create new shift
router.post('/', [
  body('title').trim().notEmpty(),
  body('description').optional().trim(),
  body('guard_id').optional().isUUID(),
  body('client_id').optional().isUUID(),
  body('start_time').isISO8601(),
  body('end_time').isISO8601(),
  body('location_address').optional().trim(),
  body('latitude').optional().isFloat(),
  body('longitude').optional().isFloat(),
  body('hourly_rate').optional().isFloat()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      title,
      description,
      guard_id,
      client_id,
      start_time,
      end_time,
      location_address,
      latitude,
      longitude,
      hourly_rate
    } = req.body;

    // Validate that end_time is after start_time
    if (new Date(end_time) <= new Date(start_time)) {
      return res.status(400).json({ error: 'End time must be after start time' });
    }

    const result = await pool.query(
      `INSERT INTO shifts (
        title, description, guard_id, client_id, organization_id,
        start_time, end_time, location_address, latitude, longitude, hourly_rate
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *`,
      [
        title, description, guard_id, client_id, req.user.organization_id,
        start_time, end_time, location_address, latitude, longitude, hourly_rate
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create shift error:', error);
    res.status(500).json({ error: 'Failed to create shift' });
  }
});

// Update shift
router.put('/:id', [
  body('title').optional().trim().notEmpty(),
  body('description').optional().trim(),
  body('guard_id').optional().isUUID(),
  body('client_id').optional().isUUID(),
  body('start_time').optional().isISO8601(),
  body('end_time').optional().isISO8601(),
  body('location_address').optional().trim(),
  body('latitude').optional().isFloat(),
  body('longitude').optional().isFloat(),
  body('hourly_rate').optional().isFloat(),
  body('status').optional().isIn(['scheduled', 'in_progress', 'completed', 'cancelled'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      title,
      description,
      guard_id,
      client_id,
      start_time,
      end_time,
      location_address,
      latitude,
      longitude,
      hourly_rate,
      status
    } = req.body;

    // Check if shift exists and belongs to organization
    const existingShift = await pool.query(
      'SELECT id FROM shifts WHERE id = $1 AND organization_id = $2',
      [req.params.id, req.user.organization_id]
    );

    if (existingShift.rows.length === 0) {
      return res.status(404).json({ error: 'Shift not found' });
    }

    // Validate time order if both start_time and end_time are provided
    if (start_time && end_time && new Date(end_time) <= new Date(start_time)) {
      return res.status(400).json({ error: 'End time must be after start time' });
    }

    const result = await pool.query(
      `UPDATE shifts 
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           guard_id = COALESCE($3, guard_id),
           client_id = COALESCE($4, client_id),
           start_time = COALESCE($5, start_time),
           end_time = COALESCE($6, end_time),
           location_address = COALESCE($7, location_address),
           latitude = COALESCE($8, latitude),
           longitude = COALESCE($9, longitude),
           hourly_rate = COALESCE($10, hourly_rate),
           status = COALESCE($11, status),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $12 AND organization_id = $13
       RETURNING *`,
      [
        title, description, guard_id, client_id, start_time, end_time,
        location_address, latitude, longitude, hourly_rate, status,
        req.params.id, req.user.organization_id
      ]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update shift error:', error);
    res.status(500).json({ error: 'Failed to update shift' });
  }
});

// Delete shift
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM shifts WHERE id = $1 AND organization_id = $2 RETURNING id',
      [req.params.id, req.user.organization_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Shift not found' });
    }

    res.json({ message: 'Shift deleted successfully' });
  } catch (error) {
    console.error('Delete shift error:', error);
    res.status(500).json({ error: 'Failed to delete shift' });
  }
});

// Get shift statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const orgId = req.user.organization_id;

    const [totalResult, scheduledResult, inProgressResult, completedResult] = await Promise.all([
      pool.query('SELECT COUNT(*) as count FROM shifts WHERE organization_id = $1', [orgId]),
      pool.query('SELECT COUNT(*) as count FROM shifts WHERE organization_id = $1 AND status = $2', [orgId, 'scheduled']),
      pool.query('SELECT COUNT(*) as count FROM shifts WHERE organization_id = $1 AND status = $2', [orgId, 'in_progress']),
      pool.query('SELECT COUNT(*) as count FROM shifts WHERE organization_id = $1 AND status = $2', [orgId, 'completed'])
    ]);

    const stats = {
      total: parseInt(totalResult.rows[0].count),
      scheduled: parseInt(scheduledResult.rows[0].count),
      in_progress: parseInt(inProgressResult.rows[0].count),
      completed: parseInt(completedResult.rows[0].count)
    };

    res.json(stats);
  } catch (error) {
    console.error('Get shift stats error:', error);
    res.status(500).json({ error: 'Failed to get shift statistics' });
  }
});

// Get my shifts (for guards)
router.get('/my-shifts', async (req, res) => {
  try {
    if (req.user.role !== 'guard') {
      return res.status(403).json({ error: 'Only guards can view their shifts' });
    }

    const result = await pool.query(`
      SELECT 
        s.*,
        client.first_name as client_first_name,
        client.last_name as client_last_name
      FROM shifts s
      LEFT JOIN profiles client ON s.client_id = client.id
      WHERE s.guard_id = $1 AND s.organization_id = $2
      ORDER BY s.start_time DESC
    `, [req.user.id, req.user.organization_id]);

    res.json(result.rows);
  } catch (error) {
    console.error('Get my shifts error:', error);
    res.status(500).json({ error: 'Failed to get my shifts' });
  }
});

// Clock in/out for guards
router.post('/:id/clock-in', async (req, res) => {
  try {
    if (req.user.role !== 'guard') {
      return res.status(403).json({ error: 'Only guards can clock in' });
    }

    // Check if shift exists and belongs to guard
    const shift = await pool.query(
      'SELECT * FROM shifts WHERE id = $1 AND guard_id = $2 AND organization_id = $3',
      [req.params.id, req.user.id, req.user.organization_id]
    );

    if (shift.rows.length === 0) {
      return res.status(404).json({ error: 'Shift not found or not assigned to you' });
    }

    // Create or update timesheet
    const timesheetResult = await pool.query(
      `INSERT INTO timesheets (
        shift_id, guard_id, organization_id, clock_in_time, status
      ) VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (shift_id, guard_id) DO UPDATE SET 
        clock_in_time = EXCLUDED.clock_in_time,
        status = EXCLUDED.status,
        updated_at = CURRENT_TIMESTAMP
      RETURNING *`,
      [req.params.id, req.user.id, req.user.organization_id, new Date(), 'in_progress']
    );

    res.json(timesheetResult.rows[0]);
  } catch (error) {
    console.error('Clock in error:', error);
    res.status(500).json({ error: 'Failed to clock in' });
  }
});

router.post('/:id/clock-out', async (req, res) => {
  try {
    if (req.user.role !== 'guard') {
      return res.status(403).json({ error: 'Only guards can clock out' });
    }

    // Update timesheet with clock out time
    const clockOutTime = new Date();
    
    const timesheetResult = await pool.query(
      `UPDATE timesheets 
       SET clock_out_time = $1,
           status = 'completed',
           total_hours = EXTRACT(EPOCH FROM ($1 - clock_in_time)) / 3600.0,
           updated_at = CURRENT_TIMESTAMP
       WHERE shift_id = $2 AND guard_id = $3 AND organization_id = $4
       RETURNING *`,
      [clockOutTime, req.params.id, req.user.id, req.user.organization_id]
    );

    if (timesheetResult.rows.length === 0) {
      return res.status(404).json({ error: 'Timesheet not found' });
    }

    res.json(timesheetResult.rows[0]);
  } catch (error) {
    console.error('Clock out error:', error);
    res.status(500).json({ error: 'Failed to clock out' });
  }
});

export default router;