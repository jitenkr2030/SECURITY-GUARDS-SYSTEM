# Security Guards Management System

A comprehensive security guard management platform with multi-role support, real-time tracking, incident management, and complete business operations.

## 🏗️ Project Structure

```
security-guards-system/
├── web-app/           # Frontend React application
├── backend/           # Node.js/Express API server
├── mobile/            # Capacitor mobile apps (iOS & Android)
├── database/          # Supabase database schema and migrations
├── docs/              # Documentation and guides
├── tests/             # Test files and test utilities
├── deployment/        # Deployment configurations
└── configs/           # Configuration files
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL database
- Git

### Installation & Setup

1. **Clone and setup the project:**
   ```bash
   cd security-guards-system
   npm run setup
   ```

2. **Start the development environment:**
   ```bash
   npm run dev
   ```

3. **Access the application:**
   - Web App: http://localhost:5173
   - API Server: http://localhost:3001
   - Demo Server: http://localhost:3001/demo

## 📋 Components Overview

### Frontend (web-app/)
- **Technology**: React 18 + TypeScript + Vite
- **UI Framework**: Tailwind CSS + shadcn/ui
- **State Management**: React Context + React Query
- **Routing**: React Router v6
- **Authentication**: Custom JWT-based auth

### Backend (backend/)
- **Technology**: Node.js + Express
- **Database**: PostgreSQL
- **Authentication**: JWT tokens
- **API**: RESTful with comprehensive endpoints
- **Features**: Multi-role user management, real-time updates

### Mobile Apps (mobile/)
- **Technology**: Capacitor + React
- **Platforms**: iOS & Android
- **Features**: Native mobile experience with offline capabilities

### Database (database/)
- **Supabase**: PostgreSQL with real-time capabilities
- **Schema**: Comprehensive data model for all features
- **Functions**: Edge functions for serverless operations

## 🔐 User Roles

1. **Guard**: Basic security operations, incident reporting, timesheet submission
2. **Client**: Service requests, incident monitoring, billing management
3. **Field Officer**: Team management, scheduling, client communications
4. **Company Admin**: System administration, organization management, analytics

## 🛠️ Development

### Available Scripts
- `npm run dev` - Start all development servers
- `npm run web:dev` - Start frontend development server
- `npm run backend:dev` - Start backend development server
- `npm run mobile:dev` - Start mobile development
- `npm run test` - Run all tests
- `npm run build` - Build for production

### Environment Setup
See individual component READMEs for detailed setup instructions:
- [Web App](./web-app/README.md)
- [Backend](./backend/README.md)
- [Mobile](./mobile/README.md)
- [Database](./database/README.md)

## 📚 Documentation

- [Setup Guide](./docs/SETUP_GUIDE.md)
- [Integration Guide](./docs/INTEGRATION_TEST_GUIDE.md)
- [API Documentation](./docs/API_DOCUMENTATION.md)
- [Mobile App Guide](./docs/MOBILE_APP_GUIDE.md)
- [Deployment Guide](./docs/DEPLOYMENT_GUIDE.md)

## 🧪 Testing

Run comprehensive integration tests:
```bash
npm run test:integration
```

## 🚀 Deployment

The application is ready for deployment. See [Deployment Guide](./docs/DEPLOYMENT_GUIDE.md) for detailed instructions.

## 📞 Support

For questions or support, refer to the documentation or create an issue in the repository.

---

**Status**: ✅ Fully Integrated & Ready for Production
**Last Updated**: 2025-11-27
**Version**: 1.0.0