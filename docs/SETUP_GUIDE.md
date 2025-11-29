# Security Guards Management System - Custom Backend Setup

This document provides comprehensive instructions for setting up the custom backend to replace Supabase while keeping the existing frontend unchanged.

## 🏗️ Architecture Overview

### Current System (Before)
- **Frontend**: React TypeScript with Supabase client
- **Backend**: Supabase (PostgreSQL + Auth + Edge Functions)
- **Deployment**: Vercel (frontend) + Supabase (backend)

### New System (After)
- **Frontend**: React TypeScript with custom API client (no Supabase client)
- **Backend**: Node.js/Express + PostgreSQL + JWT Authentication
- **Deployment**: Custom deployment (Vercel, Railway, DigitalOcean, etc.)

## 📋 Prerequisites

### System Requirements
- Node.js 18+ 
- PostgreSQL 13+
- npm or pnpm

### External Services (Optional)
- Stripe (for payments)
- Email service (for invitations)
- Cloud storage (for file uploads)

## 🚀 Backend Setup

### 1. Database Setup

#### Option A: Local PostgreSQL
```bash
# Install PostgreSQL locally
# Create database
createdb security_guards

# Or using psql
psql -U postgres -c "CREATE DATABASE security_guards;"
```

#### Option B: Cloud PostgreSQL (Recommended)
- **Railway**: `railway postgresql create`
- **Supabase**: Create new project, note connection details
- **DigitalOcean**: Managed PostgreSQL cluster
- **AWS RDS**: PostgreSQL instance

### 2. Backend Installation

```bash
cd Security-Guards/backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit environment variables
nano .env
```

#### Environment Configuration
```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=security_guards
DB_USER=postgres
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_super_secret_key_here

# Frontend
FRONTEND_URL=http://localhost:5173

# Stripe (Optional)
STRIPE_SECRET_KEY=sk_test_...
```

### 3. Initialize Database

```bash
# Initialize database schema
npm run init-db
```

This will create all necessary tables:
- `organizations` - Company/organization data
- `profiles` - User profiles and roles
- `incidents` - Security incidents
- `shifts` - Guard shifts
- `timesheets` - Time tracking
- `communications` - Messages
- `tasks` - Task management
- `clients` - Client information
- `invoices` - Billing
- `subscriptions` - Payment plans

### 4. Start Backend Server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

Backend will run on `http://localhost:3001`

## 🔄 Frontend Integration

### Option 1: Replace Supabase Client (Recommended)

#### Step 1: Install Axios
```bash
cd Security-Guards
npm install axios
```

#### Step 2: Create API Client
Create `src/lib/apiClient.ts`:
```typescript
import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
```

#### Step 3: Update AuthContext
Replace `src/context/AuthContext.tsx` with the custom version that uses the API client instead of Supabase.

#### Step 4: Update API Calls
Replace all `supabase` calls with the corresponding API client calls:

```typescript
// Before (Supabase)
const { data } = await supabase
  .from('incidents')
  .select('*')
  .eq('organization_id', orgId);

// After (Custom API)
const response = await apiClient.get('/incidents', {
  params: { organization_id: orgId }
});
const data = response.data;
```

### Option 2: Gradual Migration

#### Step 1: Create Hybrid Service
Create `src/services/hybridApi.ts`:
```typescript
import supabase from '../lib/supabaseClient';
import apiClient from '../lib/apiClient';

class HybridApiService {
  static async getIncidents() {
    try {
      // Try custom API first
      const response = await apiClient.get('/incidents');
      return { data: response.data, source: 'custom' };
    } catch (error) {
      // Fallback to Supabase
      const { data, error: supabaseError } = await supabase
        .from('incidents')
        .select('*');
      if (supabaseError) throw supabaseError;
      return { data, source: 'supabase' };
    }
  }
}
```

#### Step 2: Gradual Replacement
- Start with new features using custom API
- Gradually migrate existing features
- Remove Supabase dependencies once migration is complete

## 🔧 Configuration Updates

### 1. Environment Variables

#### Frontend (.env)
```env
# Remove Supabase variables
# VITE_SUPABASE_URL=...
# VITE_SUPABASE_ANON_KEY=...

# Add custom API variables
VITE_API_BASE_URL=http://localhost:3001/api
```

#### Backend (.env)
```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=security_guards
DB_USER=postgres
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_super_secret_jwt_key

# Frontend URL
FRONTEND_URL=http://localhost:5173

# Payment Processing (Optional)
STRIPE_SECRET_KEY=sk_test_...
PAYPAL_CLIENT_ID=...

# Email Service (Optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=app_password
```

### 2. Package.json Updates

#### Remove Supabase Dependencies
```bash
npm uninstall @supabase/supabase-js
```

#### Add New Dependencies
```bash
npm install axios
```

## 🎯 Key Changes Summary

### Authentication
- **Before**: Supabase Auth with magic links, social login
- **After**: JWT-based auth with email/password
- **Migration**: Update AuthContext to use custom login/register methods

### Database Operations
- **Before**: Supabase client with real-time subscriptions
- **After**: REST API with HTTP requests
- **Migration**: Replace `supabase.from().select()` with `apiClient.get()`

### File Storage
- **Before**: Supabase Storage
- **After**: Custom file upload service (S3, Cloudinary, etc.)
- **Migration**: Implement file upload endpoint and update storage calls

### Real-time Features
- **Before**: Supabase real-time subscriptions
- **After**: WebSocket connections or Server-Sent Events
- **Migration**: Implement WebSocket server and update subscription logic

### Edge Functions
- **Before**: Supabase Edge Functions (Deno)
- **After**: Express.js routes
- **Migration**: Convert Edge Functions to Express routes

## 🚀 Deployment

### Backend Deployment Options

#### 1. Railway
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

#### 2. Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

#### 3. DigitalOcean App Platform
- Connect GitHub repository
- Configure build settings
- Set environment variables
- Deploy

#### 4. Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3001
CMD ["npm", "start"]
```

### Frontend Deployment
Update build configuration to use custom API:
```bash
# Build with production API URL
VITE_API_BASE_URL=https://your-api-domain.com/api npm run build
```

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test
```

### API Testing
```bash
# Test health endpoint
curl http://localhost:3001/health

# Test authentication
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}'
```

## 🔍 Troubleshooting

### Common Issues

#### 1. Database Connection
```bash
# Test database connection
psql -h localhost -U postgres -d security_guards
```

#### 2. CORS Issues
- Ensure `FRONTEND_URL` is set correctly in backend
- Check CORS configuration in `src/index.js`

#### 3. JWT Token Issues
- Verify `JWT_SECRET` is set and consistent
- Check token expiration settings

#### 4. Environment Variables
- Ensure all required variables are set
- Check for typos in variable names

### Debug Mode
```bash
# Backend debugging
DEBUG=* npm run dev

# Frontend debugging
VITE_DEBUG=true npm run dev
```

## 📊 Performance Optimization

### Database Optimization
- Create appropriate indexes (already included in init script)
- Use connection pooling
- Implement query optimization

### API Optimization
- Implement rate limiting
- Add response caching
- Use compression middleware

### Frontend Optimization
- Implement proper loading states
- Add error boundaries
- Optimize API calls with proper caching

## 🔒 Security Considerations

### Backend Security
- Implement proper input validation
- Use HTTPS in production
- Implement rate limiting
- Secure JWT tokens with proper expiration

### Database Security
- Use connection pooling
- Implement proper user permissions
- Regular security updates

### Frontend Security
- Implement proper authentication guards
- Secure token storage
- Input sanitization

## 📈 Migration Checklist

- [ ] Set up PostgreSQL database
- [ ] Install and configure backend
- [ ] Initialize database schema
- [ ] Update frontend environment variables
- [ ] Install axios in frontend
- [ ] Create API client configuration
- [ ] Replace AuthContext
- [ ] Update all API calls
- [ ] Test authentication flow
- [ ] Test all features
- [ ] Deploy backend
- [ ] Update frontend build configuration
- [ ] Deploy frontend
- [ ] Remove Supabase dependencies

## 📞 Support

For issues during migration:
1. Check the troubleshooting section
2. Review the code examples
3. Test individual components
4. Check environment variables
5. Verify database connectivity

## 🎉 Completion

Once migration is complete:
- ✅ All Supabase dependencies removed
- ✅ Custom backend running and tested
- ✅ Frontend using new API client
- ✅ All features working with custom backend
- ✅ Deployed to production
- ✅ Monitoring and logging configured

Congratulations! Your Security Guards Management System now runs on a custom backend instead of Supabase.