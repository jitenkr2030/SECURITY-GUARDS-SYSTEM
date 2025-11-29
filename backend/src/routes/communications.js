import express from 'express';
import { body, query, validationResult } from 'express-validator';
import pool from '../config/database.js';

const router = express.Router();

// Get all communications for organization
router.get('/', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('type').optional().isIn(['message', 'email', 'notification'])
], async (req, res) => {
  try {
    const { page = 1, limit = 20, type } = req.query;
    const offset = (page - 1) * limit;

    let queryText = `
      SELECT 
        c.*,
        sender.first_name as sender_first_name,
        sender.last_name as sender_last_name,
        recipient.first_name as recipient_first_name,
        recipient.last_name as recipient_last_name
      FROM communications c
      LEFT JOIN profiles sender ON c.sender_id = sender.id
      LEFT JOIN profiles recipient ON c.recipient_id = recipient.id
      WHERE c.organization_id = $1
    `;
    const params = [req.user.organization_id];

    if (type) {
      queryText += ` AND c.type = $${params.length + 1}`;
      params.push(type);
    }

    queryText += ` ORDER BY c.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await pool.query(queryText, params);
    res.json({ communications: result.rows, pagination: { page: parseInt(page), limit: parseInt(limit), total: result.rows.length } });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get communications' });
  }
});

// Create new communication
router.post('/', [
  body('title').trim().notEmpty(),
  body('content').optional().trim(),
  body('type').optional().isIn(['message', 'email', 'notification']),
  body('recipient_id').optional().isUUID(),
  body('scheduled_for').optional().isISO8601()
], async (req, res) => {
  try {
    const { title, content, type = 'message', recipient_id, scheduled_for } = req.body;

    const result = await pool.query(
      `INSERT INTO communications (title, content, type, sender_id, recipient_id, organization_id, scheduled_for) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [title, content, type, req.user.id, recipient_id, req.user.organization_id, scheduled_for]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create communication' });
  }
});

export default router;