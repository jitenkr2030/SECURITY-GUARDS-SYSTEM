import express from 'express';
import { body, query, validationResult } from 'express-validator';
import pool from '../config/database.js';

const router = express.Router();

// Get all incidents for organization
router.get('/', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(['open', 'in_progress', 'resolved', 'closed']),
  query('severity').optional().isIn(['low', 'medium', 'high', 'critical'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const { status, severity } = req.query;

    let queryText = `
      SELECT 
        i.*,
        reporter.first_name as reporter_first_name,
        reporter.last_name as reporter_last_name,
        assignee.first_name as assignee_first_name,
        assignee.last_name as assignee_last_name
      FROM incidents i
      LEFT JOIN profiles reporter ON i.reported_by = reporter.id
      LEFT JOIN profiles assignee ON i.assigned_to = assignee.id
      WHERE i.organization_id = $1
    `;
    const queryParams = [req.user.organization_id];
    let paramCount = 1;

    if (status) {
      queryText += ` AND i.status = $${++paramCount}`;
      queryParams.push(status);
    }

    if (severity) {
      queryText += ` AND i.severity = $${++paramCount}`;
      queryParams.push(severity);
    }

    queryText += ` ORDER BY i.created_at DESC LIMIT $${++paramCount} OFFSET $${++paramCount}`;
    queryParams.push(limit, offset);

    const result = await pool.query(queryText, queryParams);

    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM incidents WHERE organization_id = $1';
    const countParams = [req.user.organization_id];
    let countParamCount = 1;

    if (status) {
      countQuery += ` AND status = $${++countParamCount}`;
      countParams.push(status);
    }

    if (severity) {
      countQuery += ` AND severity = $${++countParamCount}`;
      countParams.push(severity);
    }

    const countResult = await pool.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].total);

    res.json({
      incidents: result.rows,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get incidents error:', error);
    res.status(500).json({ error: 'Failed to get incidents' });
  }
});

// Get incident by ID
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        i.*,
        reporter.first_name as reporter_first_name,
        reporter.last_name as reporter_last_name,
        assignee.first_name as assignee_first_name,
        assignee.last_name as assignee_last_name
      FROM incidents i
      LEFT JOIN profiles reporter ON i.reported_by = reporter.id
      LEFT JOIN profiles assignee ON i.assigned_to = assignee.id
      WHERE i.id = $1 AND i.organization_id = $2
    `, [req.params.id, req.user.organization_id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get incident error:', error);
    res.status(500).json({ error: 'Failed to get incident' });
  }
});

// Create new incident
router.post('/', [
  body('title').trim().notEmpty(),
  body('description').optional().trim(),
  body('incident_type').optional().trim(),
  body('severity').optional().isIn(['low', 'medium', 'high', 'critical']),
  body('location_address').optional().trim(),
  body('latitude').optional().isFloat(),
  body('longitude').optional().isFloat(),
  body('assigned_to').optional().isUUID(),
  body('occurred_at').isISO8601()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      title,
      description,
      incident_type,
      severity = 'low',
      location_address,
      latitude,
      longitude,
      assigned_to,
      occurred_at
    } = req.body;

    const result = await pool.query(
      `INSERT INTO incidents (
        title, description, incident_type, severity, location_address,
        latitude, longitude, reported_by, assigned_to, organization_id, occurred_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *`,
      [
        title, description, incident_type, severity, location_address,
        latitude, longitude, req.user.id, assigned_to, req.user.organization_id, occurred_at
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create incident error:', error);
    res.status(500).json({ error: 'Failed to create incident' });
  }
});

// Update incident
router.put('/:id', [
  body('title').optional().trim().notEmpty(),
  body('description').optional().trim(),
  body('incident_type').optional().trim(),
  body('severity').optional().isIn(['low', 'medium', 'high', 'critical']),
  body('status').optional().isIn(['open', 'in_progress', 'resolved', 'closed']),
  body('location_address').optional().trim(),
  body('latitude').optional().isFloat(),
  body('longitude').optional().isFloat(),
  body('assigned_to').optional().isUUID(),
  body('occurred_at').optional().isISO8601(),
  body('resolved_at').optional().isISO8601()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      title,
      description,
      incident_type,
      severity,
      status,
      location_address,
      latitude,
      longitude,
      assigned_to,
      occurred_at,
      resolved_at,
      images
    } = req.body;

    // Check if incident exists and belongs to organization
    const existingIncident = await pool.query(
      'SELECT id FROM incidents WHERE id = $1 AND organization_id = $2',
      [req.params.id, req.user.organization_id]
    );

    if (existingIncident.rows.length === 0) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    const result = await pool.query(
      `UPDATE incidents 
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           incident_type = COALESCE($3, incident_type),
           severity = COALESCE($4, severity),
           status = COALESCE($5, status),
           location_address = COALESCE($6, location_address),
           latitude = COALESCE($7, latitude),
           longitude = COALESCE($8, longitude),
           assigned_to = COALESCE($9, assigned_to),
           occurred_at = COALESCE($10, occurred_at),
           resolved_at = COALESCE($11, resolved_at),
           images = COALESCE($12, images),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $13 AND organization_id = $14
       RETURNING *`,
      [
        title, description, incident_type, severity, status, location_address,
        latitude, longitude, assigned_to, occurred_at, resolved_at, images,
        req.params.id, req.user.organization_id
      ]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update incident error:', error);
    res.status(500).json({ error: 'Failed to update incident' });
  }
});

// Delete incident
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM incidents WHERE id = $1 AND organization_id = $2 RETURNING id',
      [req.params.id, req.user.organization_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    res.json({ message: 'Incident deleted successfully' });
  } catch (error) {
    console.error('Delete incident error:', error);
    res.status(500).json({ error: 'Failed to delete incident' });
  }
});

// Get incident statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const orgId = req.user.organization_id;

    const [totalResult, openResult, resolvedResult, criticalResult] = await Promise.all([
      pool.query('SELECT COUNT(*) as count FROM incidents WHERE organization_id = $1', [orgId]),
      pool.query('SELECT COUNT(*) as count FROM incidents WHERE organization_id = $1 AND status = $2', [orgId, 'open']),
      pool.query('SELECT COUNT(*) as count FROM incidents WHERE organization_id = $1 AND status = $2', [orgId, 'resolved']),
      pool.query('SELECT COUNT(*) as count FROM incidents WHERE organization_id = $1 AND severity = $2', [orgId, 'critical'])
    ]);

    const stats = {
      total: parseInt(totalResult.rows[0].count),
      open: parseInt(openResult.rows[0].count),
      resolved: parseInt(resolvedResult.rows[0].count),
      critical: parseInt(criticalResult.rows[0].count)
    };

    res.json(stats);
  } catch (error) {
    console.error('Get incident stats error:', error);
    res.status(500).json({ error: 'Failed to get incident statistics' });
  }
});

export default router;