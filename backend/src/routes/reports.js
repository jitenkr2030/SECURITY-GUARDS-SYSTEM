import express from 'express';
import { body, query, validationResult } from 'express-validator';
import pool from '../config/database.js';

const router = express.Router();

// Generate reports
router.post('/generate', [
  body('reportType').isIn(['incidents', 'timesheets', 'shifts', 'tasks']),
  body('filters').optional().isObject()
], async (req, res) => {
  try {
    const { reportType, filters = {} } = req.body;
    const orgId = req.user.organization_id;

    let queryText = '';
    let params = [orgId];

    switch (reportType) {
      case 'incidents':
        queryText = `
          SELECT i.*, 
            reporter.first_name as reporter_first_name, reporter.last_name as reporter_last_name,
            assignee.first_name as assignee_first_name, assignee.last_name as assignee_last_name
          FROM incidents i
          LEFT JOIN profiles reporter ON i.reported_by = reporter.id
          LEFT JOIN profiles assignee ON i.assigned_to = assignee.id
          WHERE i.organization_id = $1
        `;
        break;
      case 'timesheets':
        queryText = `
          SELECT t.*, 
            guard.first_name as guard_first_name, guard.last_name as guard_last_name,
            s.title as shift_title
          FROM timesheets t
          LEFT JOIN profiles guard ON t.guard_id = guard.id
          LEFT JOIN shifts s ON t.shift_id = s.id
          WHERE t.organization_id = $1
        `;
        break;
      case 'shifts':
        queryText = `
          SELECT s.*, 
            guard.first_name as guard_first_name, guard.last_name as guard_last_name,
            client.first_name as client_first_name, client.last_name as client_last_name
          FROM shifts s
          LEFT JOIN profiles guard ON s.guard_id = guard.id
          LEFT JOIN profiles client ON s.client_id = client.id
          WHERE s.organization_id = $1
        `;
        break;
      case 'tasks':
        queryText = `
          SELECT t.*, 
            assignee.first_name as assignee_first_name, assignee.last_name as assignee_last_name,
            assigner.first_name as assigner_first_name, assigner.last_name as assigner_last_name
          FROM tasks t
          LEFT JOIN profiles assignee ON t.assigned_to = assignee.id
          LEFT JOIN profiles assigner ON t.assigned_by = assigner.id
          WHERE t.organization_id = $1
        `;
        break;
      default:
        return res.status(400).json({ error: 'Invalid report type' });
    }

    // Add filters
    if (filters.status) {
      const statusField = reportType === 'incidents' ? 'i.status' : 
                         reportType === 'timesheets' ? 't.status' :
                         reportType === 'shifts' ? 's.status' : 't.status';
      queryText += ` AND ${statusField} = $${params.length + 1}`;
      params.push(filters.status);
    }

    if (filters.startDate) {
      const dateField = reportType === 'incidents' ? 'i.occurred_at' : 
                       reportType === 'timesheets' ? 't.clock_in_time' :
                       reportType === 'shifts' ? 's.start_time' : 't.created_at';
      queryText += ` AND ${dateField} >= $${params.length + 1}`;
      params.push(filters.startDate);
    }

    if (filters.endDate) {
      const dateField = reportType === 'incidents' ? 'i.occurred_at' : 
                       reportType === 'timesheets' ? 't.clock_in_time' :
                       reportType === 'shifts' ? 's.start_time' : 't.created_at';
      queryText += ` AND ${dateField} <= $${params.length + 1}`;
      params.push(filters.endDate);
    }

    queryText += ` ORDER BY ${reportType === 'incidents' ? 'i' : reportType === 'timesheets' ? 't' : 's'}.created_at DESC`;

    const result = await pool.query(queryText, params);
    res.json({ reportType, data: result.rows, generatedAt: new Date().toISOString() });
  } catch (error) {
    console.error('Generate report error:', error);
    res.status(500).json({ error: 'Failed to generate report' });
  }
});

// Get dashboard statistics
router.get('/dashboard', async (req, res) => {
  try {
    const orgId = req.user.organization_id;

    const [incidents, shifts, tasks, users] = await Promise.all([
      pool.query('SELECT COUNT(*) as count FROM incidents WHERE organization_id = $1', [orgId]),
      pool.query('SELECT COUNT(*) as count FROM shifts WHERE organization_id = $1', [orgId]),
      pool.query('SELECT COUNT(*) as count FROM tasks WHERE organization_id = $1', [orgId]),
      pool.query('SELECT COUNT(*) as count FROM profiles WHERE organization_id = $1', [orgId])
    ]);

    res.json({
      total_incidents: parseInt(incidents.rows[0].count),
      total_shifts: parseInt(shifts.rows[0].count),
      total_tasks: parseInt(tasks.rows[0].count),
      total_users: parseInt(users.rows[0].count)
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get dashboard stats' });
  }
});

export default router;