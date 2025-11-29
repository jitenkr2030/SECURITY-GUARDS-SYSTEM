# Web Application

React-based frontend application for the Security Guards Management System.

## 🏗️ Architecture

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS + shadcn/ui components
- **State Management**: React Context API
- **Data Fetching**: React Query (TanStack Query)
- **Routing**: React Router v6
- **Authentication**: Custom JWT-based authentication

## 📱 Features

### User Roles & Dashboards
- **Guard Dashboard**: Personal tasks, incident reporting, shift schedules
- **Client Dashboard**: Service requests, guard monitoring, billing
- **Field Officer Dashboard**: Team management, scheduling, analytics
- **Admin Dashboard**: System administration, organization management

### Core Features
- Multi-role user authentication
- Real-time incident management
- Shift scheduling and timesheet submission
- GPS tracking and guard location monitoring
- Communication and notifications
- Invoice and payment management
- Comprehensive reporting system

## 🚀 Development

### Prerequisites
- Node.js 18+
- npm or pnpm

### Installation
```bash
npm install
```

### Development Server
```bash
npm run dev
```
Access at: http://localhost:5173

### Build for Production
```bash
npm run build
```

### Testing
```bash
npm run test
```

## 🔧 Configuration

### Environment Variables
Create `.env` file:
```env
VITE_API_BASE_URL=http://localhost:3001/api
VITE_APP_NAME=Security Guards Management
VITE_APP_VERSION=1.0.0
```

### API Integration
The application uses a custom API client (`src/lib/apiClient.ts`) that replaces Supabase client functionality with our custom backend.

## 📦 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # shadcn/ui components
│   └── layout/         # Layout components
├── pages/              # Application pages (67 total)
│   ├── Auth/           # Authentication pages
│   ├── Guard/          # Guard role pages
│   ├── Client/         # Client role pages
│   ├── FieldOfficer/   # Field officer pages
│   └── Admin/          # Admin role pages
├── context/            # React Context providers
├── hooks/              # Custom React hooks
├── lib/                # Utility libraries
│   ├── apiClient.ts    # Custom API client
│   ├── utils.ts        # Utility functions
│   └── supabaseClient.ts # Legacy Supabase client
├── types/              # TypeScript type definitions
└── locales/            # i18n translations
```

## 🎨 UI Components

Built with shadcn/ui components including:
- Forms and inputs
- Data tables
- Charts and graphs
- Navigation and layouts
- Modals and dialogs
- Toast notifications

## 🔐 Authentication Flow

1. **Login**: User credentials validated against custom backend
2. **JWT Token**: Secure token-based authentication
3. **Role-based Access**: Protected routes based on user roles
4. **Session Management**: Automatic token refresh and logout

## 📱 Responsive Design

- Mobile-first responsive design
- Progressive Web App (PWA) capabilities
- Touch-friendly interface for mobile devices

## 🌐 Internationalization

Support for multiple languages:
- English (default)
- Hindi
- Easily extensible to additional languages

## 🔄 State Management

- **AuthContext**: Global authentication state
- **React Query**: Server state management and caching
- **Local State**: Component-level state with useState

## 🧪 Testing

- Unit tests with Vitest
- Component testing with React Testing Library
- E2E testing capabilities
- API integration testing

## 🚀 Deployment

The application is optimized for deployment on:
- Vercel
- Netlify
- Traditional hosting platforms
- CDN distribution

## 📚 Additional Resources

- [Component Documentation](./docs/components.md)
- [API Integration Guide](./docs/api-integration.md)
- [Deployment Guide](./docs/deployment.md)