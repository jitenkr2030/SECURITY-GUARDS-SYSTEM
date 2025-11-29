import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';

// Import routes
import authRoutes from './routes/auth.js';
import profileRoutes from './routes/profiles.js';
import organizationRoutes from './routes/organizations.js';
import incidentRoutes from './routes/incidents.js';
import shiftRoutes from './routes/shifts.js';
import timesheetRoutes from './routes/timesheets.js';
import communicationRoutes from './routes/communications.js';
import taskRoutes from './routes/tasks.js';
import reportRoutes from './routes/reports.js';
import paymentRoutes from './routes/payments.js';
import inviteRoutes from './routes/invite.js';
import payoutRoutes from './routes/payout.js';

// Import middleware
import { authenticateToken } from './middleware/auth.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(compression());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(limiter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/profiles', authenticateToken, profileRoutes);
app.use('/api/organizations', authenticateToken, organizationRoutes);
app.use('/api/incidents', authenticateToken, incidentRoutes);
app.use('/api/shifts', authenticateToken, shiftRoutes);
app.use('/api/timesheets', authenticateToken, timesheetRoutes);
app.use('/api/communications', authenticateToken, communicationRoutes);
app.use('/api/tasks', authenticateToken, taskRoutes);
app.use('/api/reports', authenticateToken, reportRoutes);
app.use('/api/payments', authenticateToken, paymentRoutes);
app.use('/api/invite', authenticateToken, inviteRoutes);
app.use('/api/payout', authenticateToken, payoutRoutes);

// Error handling
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`Security Guards Backend running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;