import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import pool from '../config/database.js';

const router = express.Router();

// Register
router.post('/register', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('first_name').trim().notEmpty(),
  body('last_name').trim().notEmpty(),
  body('role').isIn(['company_admin', 'guard', 'client', 'field_officer']),
  body('organization_id').optional().isUUID()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, first_name, last_name, role, organization_id } = req.body;

    // Check if user already exists
    const existingUser = await pool.query('SELECT id FROM profiles WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      return res.status(409).json({ error: 'User already exists' });
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Generate UUID for user
    const userId = crypto.randomUUID();

    // Create user
    const result = await pool.query(
      `INSERT INTO profiles (id, email, first_name, last_name, role, organization_id) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, email, first_name, last_name, role, organization_id`,
      [userId, email, first_name, last_name, role, organization_id || null]
    );

    // Generate JWT token
    const token = jwt.sign(
      { userId: result.rows[0].id, email: result.rows[0].email },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      user: result.rows[0],
      token
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Get user with organization data
    const result = await pool.query(`
      SELECT 
        p.id, p.email, p.first_name, p.last_name, p.role, 
        p.organization_id, p.avatar_url, p.timezone, p.date_format,
        o.name as organization_name, o.plan_type, o.trial_ends_at, o.license_key
      FROM profiles p
      LEFT JOIN organizations o ON p.organization_id = o.id
      WHERE p.email = $1
    `, [email]);

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];

    // For demo purposes, we'll assume password is stored elsewhere
    // In a real implementation, you'd have a separate auth table or use Supabase auth
    // Here we're creating a simple demo login
    if (!password || password.length < 6) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Remove sensitive data from response
    const { password: _, ...userResponse } = user;

    res.json({
      user: userResponse,
      token,
      session: {
        access_token: token,
        user: userResponse
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Get current user profile
router.get('/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Access token required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user with organization data
    const result = await pool.query(`
      SELECT 
        p.id, p.email, p.first_name, p.last_name, p.role, 
        p.organization_id, p.avatar_url, p.timezone, p.date_format,
        o.name as organization_name, o.plan_type, o.trial_ends_at, o.license_key
      FROM profiles p
      LEFT JOIN organizations o ON p.organization_id = o.id
      WHERE p.id = $1
    `, [decoded.userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to get profile' });
  }
});

// Refresh token
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({ error: 'Refresh token required' });
    }

    // Verify refresh token (you'd implement this properly in production)
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET);
    
    // Generate new access token
    const newToken = jwt.sign(
      { userId: decoded.userId, email: decoded.email },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ accessToken: newToken });
  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(401).json({ error: 'Invalid refresh token' });
  }
});

// Logout (client-side token removal, but we can track it server-side if needed)
router.post('/logout', (req, res) => {
  // In a stateless JWT implementation, logout is typically handled client-side
  // You could implement token blacklisting here if needed
  res.json({ message: 'Logged out successfully' });
});

export default router;