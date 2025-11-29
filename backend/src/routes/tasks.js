import express from 'express';
import { body, query, validationResult } from 'express-validator';
import pool from '../config/database.js';

const router = express.Router();

// Get all tasks for organization
router.get('/', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('assigned_to').optional().isUUID(),
  query('status').optional().isIn(['pending', 'in_progress', 'completed'])
], async (req, res) => {
  try {
    const { page = 1, limit = 20, assigned_to, status } = req.query;
    const offset = (page - 1) * limit;

    let queryText = `
      SELECT 
        t.*,
        assignee.first_name as assignee_first_name,
        assignee.last_name as assignee_last_name,
        assigner.first_name as assigner_first_name,
        assigner.last_name as assigner_last_name
      FROM tasks t
      LEFT JOIN profiles assignee ON t.assigned_to = assignee.id
      LEFT JOIN profiles assigner ON t.assigned_by = assigner.id
      WHERE t.organization_id = $1
    `;
    const params = [req.user.organization_id];

    if (assigned_to) {
      queryText += ` AND t.assigned_to = $${params.length + 1}`;
      params.push(assigned_to);
    }

    if (status) {
      queryText += ` AND t.status = $${params.length + 1}`;
      params.push(status);
    }

    queryText += ` ORDER BY t.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await pool.query(queryText, params);
    res.json({ tasks: result.rows, pagination: { page: parseInt(page), limit: parseInt(limit), total: result.rows.length } });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get tasks' });
  }
});

// Create new task
router.post('/', [
  body('title').trim().notEmpty(),
  body('description').optional().trim(),
  body('assigned_to').optional().isUUID(),
  body('due_date').optional().isISO8601(),
  body('priority').optional().isIn(['low', 'medium', 'high'])
], async (req, res) => {
  try {
    const { title, description, assigned_to, due_date, priority = 'medium' } = req.body;

    const result = await pool.query(
      `INSERT INTO tasks (title, description, assigned_to, assigned_by, organization_id, due_date, priority) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [title, description, assigned_to, req.user.id, req.user.organization_id, due_date, priority]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// Update task
router.put('/:id', [
  body('title').optional().trim().notEmpty(),
  body('description').optional().trim(),
  body('status').optional().isIn(['pending', 'in_progress', 'completed']),
  body('priority').optional().isIn(['low', 'medium', 'high'])
], async (req, res) => {
  try {
    const { title, description, status, priority } = req.body;
    const completed_at = status === 'completed' ? new Date() : null;

    const result = await pool.query(
      `UPDATE tasks 
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           status = COALESCE($3, status),
           priority = COALESCE($4, priority),
           completed_at = COALESCE($5, completed_at),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $6 AND organization_id = $7
       RETURNING *`,
      [title, description, status, priority, completed_at, req.params.id, req.user.organization_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update task' });
  }
});

export default router;