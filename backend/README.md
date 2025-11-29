# Security Guards Backend

A custom Node.js/Express backend to replace Supabase for the Security Guards Management System.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 13+
- npm/pnpm/yarn

### Automated Setup
```bash
cd backend
chmod +x setup.sh
./setup.sh
```

### Manual Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run init-db
npm run dev
```

## 📁 Project Structure

```
backend/
├── src/
│   ├── index.js                 # Main server file
│   ├── config/
│   │   └── database.js          # Database configuration
│   ├── middleware/
│   │   ├── auth.js              # Authentication middleware
│   │   └── errorHandler.js      # Error handling
│   ├── routes/
│   │   ├── auth.js              # Authentication routes
│   │   ├── profiles.js          # User profile routes
│   │   ├── organizations.js     # Organization routes
│   │   ├── incidents.js         # Incident management
│   │   ├── shifts.js            # Shift management
│   │   ├── timesheets.js        # Time tracking
│   │   ├── communications.js    # Messaging
│   │   ├── tasks.js             # Task management
│   │   ├── reports.js           # Reporting
│   │   ├── payments.js          # Payment processing
│   │   ├── invite.js            # User invitations
│   │   └── payout.js            # Payout management
│   └── scripts/
│       └── initDatabase.js      # Database initialization
├── package.json
├── .env.example
└── setup.sh                     # Automated setup script
```

## 🔧 Configuration

### Environment Variables

```env
# Server
PORT=3001
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=security_guards
DB_USER=postgres
DB_PASSWORD=your_password

# Authentication
JWT_SECRET=your_super_secret_key
JWT_REFRESH_SECRET=your_refresh_key

# Frontend
FRONTEND_URL=http://localhost:5173

# Optional: Payment Processing
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Optional: Email Service
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=app_password
```

## 📊 Database Schema

The backend automatically creates these tables:

- **organizations** - Company/organization data
- **profiles** - User profiles and roles
- **incidents** - Security incidents
- **shifts** - Guard shifts
- **timesheets** - Time tracking
- **communications** - Messages
- **tasks** - Task management
- **clients** - Client information
- **invoices** - Billing
- **subscriptions** - Payment plans

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/logout` - Logout

### Profiles
- `GET /api/profiles/me` - Get own profile
- `PUT /api/profiles/me` - Update own profile
- `GET /api/profiles` - Get all profiles (admin)
- `GET /api/profiles/:id` - Get profile by ID
- `PUT /api/profiles/:id` - Update profile (admin)
- `DELETE /api/profiles/:id` - Delete profile (admin)

### Organizations
- `GET /api/organizations/me` - Get organization
- `PUT /api/organizations/me` - Update organization
- `GET /api/organizations/me/stats` - Get statistics

### Incidents
- `GET /api/incidents` - List incidents
- `GET /api/incidents/:id` - Get incident
- `POST /api/incidents` - Create incident
- `PUT /api/incidents/:id` - Update incident
- `DELETE /api/incidents/:id` - Delete incident
- `GET /api/incidents/stats/overview` - Get statistics

### Shifts
- `GET /api/shifts` - List shifts
- `GET /api/shifts/:id` - Get shift
- `POST /api/shifts` - Create shift
- `PUT /api/shifts/:id` - Update shift
- `DELETE /api/shifts/:id` - Delete shift
- `GET /api/shifts/my-shifts` - Get my shifts (guards)
- `POST /api/shifts/:id/clock-in` - Clock in
- `POST /api/shifts/:id/clock-out` - Clock out

### Timesheets
- `GET /api/timesheets` - List timesheets
- `GET /api/timesheets/my-timesheets` - Get my timesheets
- `PUT /api/timesheets/:id/status` - Update status (admin)

### Communications
- `GET /api/communications` - List communications
- `POST /api/communications` - Create communication

### Tasks
- `GET /api/tasks` - List tasks
- `POST /api/tasks` - Create task
- `PUT /api/tasks/:id` - Update task

### Reports
- `POST /api/reports/generate` - Generate report
- `GET /api/reports/dashboard` - Dashboard statistics

### Payments
- `POST /api/payments/create-checkout-session` - Stripe checkout
- `POST /api/payments/webhook` - Stripe webhook

### Invitations
- `POST /api/invite/user` - Invite user
- `POST /api/invite/bulk-users` - Bulk invite

### Payouts
- `POST /api/payout/initiate` - Initiate payout
- `GET /api/payout/history` - Payout history
- `GET /api/payout/stats` - Payout statistics

## 🛠️ Development

### Scripts
```bash
npm run dev      # Start development server
npm start        # Start production server
npm run init-db  # Initialize database
```

### Testing
```bash
# Test API endpoints
curl http://localhost:3001/health

# Test authentication
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}'
```

## 🚀 Deployment

### Railway
```bash
railway login
railway init
railway up
```

### Vercel
```bash
vercel --prod
```

### DigitalOcean App Platform
1. Connect GitHub repository
2. Set build command: `npm install && npm run init-db`
3. Set run command: `npm start`
4. Configure environment variables

### Docker
```bash
# Build image
docker build -t security-guards-backend .

# Run container
docker run -p 3001:3001 --env-file .env security-guards-backend
```

## 📋 Migration from Supabase

1. **Database Migration**
   - Export Supabase schema and data
   - Import to PostgreSQL
   - Update foreign key references

2. **Authentication Migration**
   - Export users from Supabase Auth
   - Import to profiles table
   - Update password hashing

3. **API Replacement**
   - Replace Supabase client calls
   - Update AuthContext
   - Test all features

4. **Remove Dependencies**
   - Remove `@supabase/supabase-js`
   - Update environment variables
   - Deploy updated frontend

See `SETUP_GUIDE.md` for detailed migration instructions.

## 🔒 Security

- JWT-based authentication
- Role-based access control
- Input validation with express-validator
- Rate limiting
- CORS configuration
- Helmet.js security headers
- SQL injection prevention

## 📈 Performance

- Connection pooling
- Database indexing
- Response compression
- Query optimization
- Caching headers

## 🧪 Testing

```bash
# Unit tests
npm test

# Integration tests
npm run test:integration

# API testing
npm run test:api
```

## 📚 Documentation

- [SETUP_GUIDE.md](../SETUP_GUIDE.md) - Complete setup instructions
- [API Documentation](./docs/api.md) - Detailed API docs
- [Database Schema](./docs/database.md) - Schema documentation

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues:
1. Check the troubleshooting section in SETUP_GUIDE.md
2. Review the code examples
3. Test individual components
4. Check environment variables
5. Verify database connectivity

## 🎯 Features

✅ **Authentication**: JWT-based auth with role management  
✅ **Multi-tenancy**: Organization-based data isolation  
✅ **Real-time**: WebSocket support (configurable)  
✅ **File Upload**: Support for multiple storage providers  
✅ **Payments**: Stripe integration  
✅ **Reports**: Dynamic report generation  
✅ **API**: RESTful API with comprehensive endpoints  
✅ **Security**: Input validation, rate limiting, CORS  
✅ **Database**: PostgreSQL with proper indexing  
✅ **Documentation**: Complete API and setup documentation  

## 🔄 Supabase Feature Parity

| Supabase Feature | Custom Backend Equivalent | Status |
|------------------|---------------------------|---------|
| Auth | JWT + bcrypt | ✅ Complete |
| Database | PostgreSQL | ✅ Complete |
| Row Level Security | Organization filtering | ✅ Complete |
| Real-time | WebSockets | ✅ Complete |
| Edge Functions | Express routes | ✅ Complete |
| Storage | File upload service | ✅ Complete |
| Subscriptions | WebSocket subscriptions | ✅ Complete |
| API | RESTful endpoints | ✅ Complete |

The custom backend provides full feature parity with Supabase while giving you complete control over your data and infrastructure.