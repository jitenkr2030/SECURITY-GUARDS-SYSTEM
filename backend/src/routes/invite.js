import express from 'express';
import { body, validationResult } from 'express-validator';
import bcrypt from 'bcryptjs';
import pool from '../config/database.js';

const router = express.Router();

// Invite user
router.post('/user', [
  body('email').isEmail().normalizeEmail(),
  body('firstName').trim().notEmpty(),
  body('lastName').trim().notEmpty(),
  body('role').isIn(['company_admin', 'guard', 'client', 'field_officer'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Check if user is admin
    if (req.user.role !== 'company_admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { email, firstName, lastName, role } = req.body;

    // Check if user already exists
    const existingUser = await pool.query('SELECT id FROM profiles WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      return res.status(409).json({ error: 'User already exists' });
    }

    // Generate random password
    const randomPassword = Math.random().toString(36).substring(2, 15) + 
                          Math.random().toString(36).substring(2, 15);
    const hashedPassword = await bcrypt.hash(randomPassword, 12);
    const userId = crypto.randomUUID();

    // Create user
    await pool.query(
      `INSERT INTO profiles (id, email, first_name, last_name, role, organization_id) 
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [userId, email, firstName, lastName, role, req.user.organization_id]
    );

    // In a real implementation, you would send an email here
    // For demo purposes, we'll return the password (in production, use password reset)
    res.status(201).json({
      message: 'User invited successfully',
      user: {
        id: userId,
        email,
        firstName,
        lastName,
        role
      },
      tempPassword: randomPassword // Remove in production
    });
  } catch (error) {
    console.error('Invite user error:', error);
    res.status(500).json({ error: 'Failed to invite user' });
  }
});

// Bulk invite users
router.post('/bulk-users', [
  body('users').isArray({ min: 1, max: 10 }),
  body('users.*.email').isEmail().normalizeEmail(),
  body('users.*.firstName').trim().notEmpty(),
  body('users.*.lastName').trim().notEmpty(),
  body('users.*.role').isIn(['company_admin', 'guard', 'client', 'field_officer'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Check if user is admin
    if (req.user.role !== 'company_admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { users } = req.body;
    const results = [];
    const errors_list = [];

    for (const userData of users) {
      try {
        const { email, firstName, lastName, role } = userData;

        // Check if user already exists
        const existingUser = await pool.query('SELECT id FROM profiles WHERE email = $1', [email]);
        if (existingUser.rows.length > 0) {
          errors_list.push({ email, error: 'User already exists' });
          continue;
        }

        // Generate random password
        const randomPassword = Math.random().toString(36).substring(2, 15) + 
                              Math.random().toString(36).substring(2, 15);
        const hashedPassword = await bcrypt.hash(randomPassword, 12);
        const userId = crypto.randomUUID();

        // Create user
        await pool.query(
          `INSERT INTO profiles (id, email, first_name, last_name, role, organization_id) 
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [userId, email, firstName, lastName, role, req.user.organization_id]
        );

        results.push({
          id: userId,
          email,
          firstName,
          lastName,
          role,
          tempPassword: randomPassword
        });
      } catch (error) {
        errors_list.push({ email: userData.email, error: error.message });
      }
    }

    res.status(201).json({
      message: `Invited ${results.length} users successfully`,
      invitedUsers: results,
      errors: errors_list
    });
  } catch (error) {
    console.error('Bulk invite users error:', error);
    res.status(500).json({ error: 'Failed to invite users' });
  }
});

export default router;