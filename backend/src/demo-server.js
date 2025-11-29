// Security Guards Backend - Test/Demo Mode
// This version can run without a database for UI testing

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(compression());
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Demo data for testing
const demoUsers = [
  {
    id: 'demo-admin-1',
    email: 'admin@securityguards.com',
    password: 'admin123', // In real app, this would be hashed
    first_name: 'Admin',
    last_name: 'User',
    role: 'company_admin',
    organization_id: 'demo-org-1'
  },
  {
    id: 'demo-guard-1',
    email: 'guard@securityguards.com', 
    password: 'guard123',
    first_name: 'John',
    last_name: 'Doe',
    role: 'guard',
    organization_id: 'demo-org-1'
  }
];

const demoOrganization = {
  id: 'demo-org-1',
  name: 'Demo Security Company',
  plan_type: 'trial',
  owner_id: 'demo-admin-1',
  trial_ends_at: '2025-12-31',
  current_guards_count: 10,
  current_clients_count: 5
};

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Security Guards Backend (Demo Mode)',
    timestamp: new Date().toISOString(),
    mode: 'demo/testing'
  });
});

// Auth Routes - Demo Implementation
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Find user in demo data
    const user = demoUsers.find(u => u.email === email && u.password === password);
    
    if (!user) {
      return res.status(401).json({ 
        error: 'Invalid credentials' 
      });
    }

    // Generate demo JWT token (in real app, this would be proper JWT)
    const token = `demo_token_${user.id}_${Date.now()}`;
    
    res.json({
      access_token: token,
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
        organization_id: user.organization_id
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, first_name, last_name, role } = req.body;
    
    // Check if user already exists
    const existingUser = demoUsers.find(u => u.email === email);
    if (existingUser) {
      return res.status(409).json({ error: 'User already exists' });
    }

    // Create new demo user
    const newUser = {
      id: `demo-${Date.now()}`,
      email,
      password,
      first_name,
      last_name,
      role: role || 'guard',
      organization_id: demoOrganization.id
    };

    demoUsers.push(newUser);

    // Generate demo token
    const token = `demo_token_${newUser.id}_${Date.now()}`;
    
    res.json({
      access_token: token,
      user: {
        id: newUser.id,
        email: newUser.email,
        first_name: newUser.first_name,
        last_name: newUser.last_name,
        role: newUser.role,
        organization_id: newUser.organization_id
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

app.get('/api/auth/me', (req, res) => {
  // In demo mode, return user from token
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token || !token.startsWith('demo_token_')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const userId = token.split('_')[2];
  const user = demoUsers.find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({
    id: user.id,
    email: user.email,
    first_name: user.first_name,
    last_name: user.last_name,
    role: user.role,
    organization_id: user.organization_id
  });
});

// Profile Routes
app.get('/api/profiles/me', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token || !token.startsWith('demo_token_')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const userId = token.split('_')[2];
  const user = demoUsers.find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ error: 'Profile not found' });
  }

  res.json({
    id: user.id,
    email: user.email,
    first_name: user.first_name,
    last_name: user.last_name,
    role: user.role,
    organization_id: user.organization_id,
    organizations: demoOrganization
  });
});

app.put('/api/profiles/me', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token || !token.startsWith('demo_token_')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const userId = token.split('_')[2];
  const user = demoUsers.find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ error: 'Profile not found' });
  }

  // Update user data (demo)
  Object.assign(user, req.body);

  res.json({
    id: user.id,
    email: user.email,
    first_name: user.first_name,
    last_name: user.last_name,
    role: user.role,
    organization_id: user.organization_id,
    organizations: demoOrganization
  });
});

// Organization Routes
app.get('/api/organizations/:id', (req, res) => {
  if (req.params.id === demoOrganization.id) {
    res.json(demoOrganization);
  } else {
    res.status(404).json({ error: 'Organization not found' });
  }
});

// Demo data endpoints
app.get('/api/profiles', (req, res) => {
  res.json(demoUsers.map(user => ({
    id: user.id,
    email: user.email,
    first_name: user.first_name,
    last_name: user.last_name,
    role: user.role,
    organization_id: user.organization_id
  })));
});

app.get('/api/organizations', (req, res) => {
  res.json([demoOrganization]);
});

// Incidents demo data
app.get('/api/incidents', (req, res) => {
  res.json([
    {
      id: 'demo-incident-1',
      title: 'Unauthorized Access Attempt',
      description: 'Person attempting to enter restricted area',
      incident_type: 'security',
      severity: 'medium',
      status: 'open',
      location_address: 'Building A - Main Entrance',
      reported_by: 'demo-guard-1',
      occurred_at: '2025-11-26T10:00:00Z',
      created_at: '2025-11-26T10:00:00Z'
    }
  ]);
});

// Shifts demo data
app.get('/api/shifts', (req, res) => {
  res.json([
    {
      id: 'demo-shift-1',
      title: 'Morning Security Patrol',
      description: 'Regular morning patrol of premises',
      guard_id: 'demo-guard-1',
      client_id: 'demo-client-1',
      start_time: '2025-11-26T08:00:00Z',
      end_time: '2025-11-26T16:00:00Z',
      location_address: 'Office Building A',
      status: 'active',
      hourly_rate: 25.00
    }
  ]);
});

// Timesheets demo data
app.get('/api/timesheets', (req, res) => {
  res.json([
    {
      id: 'demo-timesheet-1',
      shift_id: 'demo-shift-1',
      guard_id: 'demo-guard-1',
      clock_in_time: '2025-11-26T08:00:00Z',
      clock_out_time: '2025-11-26T16:00:00Z',
      total_hours: 8.0,
      status: 'approved'
    }
  ]);
});

// Tasks demo data
app.get('/api/tasks', (req, res) => {
  res.json([
    {
      id: 'demo-task-1',
      title: 'Complete Security Audit',
      description: 'Conduct monthly security audit',
      assigned_to: 'demo-guard-1',
      due_date: '2025-11-30T17:00:00Z',
      priority: 'high',
      status: 'in_progress'
    }
  ]);
});

// Communications demo data
app.get('/api/communications', (req, res) => {
  res.json([
    {
      id: 'demo-comm-1',
      title: 'Shift Schedule Update',
      content: 'New shift schedule for next week',
      type: 'message',
      sender_id: 'demo-admin-1',
      recipient_id: 'demo-guard-1',
      status: 'sent',
      created_at: '2025-11-26T09:00:00Z'
    }
  ]);
});

// Demo reports
app.get('/api/reports/incidents', (req, res) => {
  res.json({
    summary: {
      total: 1,
      open: 1,
      resolved: 0,
      by_severity: { low: 0, medium: 1, high: 0, critical: 0 }
    },
    data: [
      {
        id: 'demo-incident-1',
        title: 'Unauthorized Access Attempt',
        status: 'open',
        severity: 'medium',
        occurred_at: '2025-11-26T10:00:00Z'
      }
    ]
  });
});

// Error handler
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Security Guards Backend running in DEMO mode`);
  console.log(`📡 Server: http://localhost:${PORT}`);
  console.log(`🔗 API Base: http://localhost:${PORT}/api`);
  console.log(`💾 Mode: DEMO/TESTING (No database required)`);
  console.log(`👥 Demo Users:`);
  console.log(`   Admin: admin@securityguards.com / admin123`);
  console.log(`   Guard: guard@securityguards.com / guard123`);
  console.log(`🌐 Frontend should be configured to use: http://localhost:${PORT}/api`);
});

export default app;