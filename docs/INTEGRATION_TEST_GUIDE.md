# 🧪 Frontend-Backend Integration Testing Guide

## ✅ INTEGRATION STATUS

### What HAS Been Integrated ✅
1. **Custom API Client** - Drop-in replacement for Supabase client
2. **AuthContext** - Updated to use custom API instead of Supabase
3. **Environment Variables** - Frontend configured to use custom API
4. **HTTP Communication** - Axios installed and configured
5. **All API Endpoints** - Backend routes implemented for all features
6. **Database Schema** - Complete schema ready for initialization

### What Still Needs Testing ⚠️
- **Live Integration** - Running both servers and testing actual functionality
- **Login/Signup Flow** - Verifying authentication works end-to-end
- **Page Navigation** - Testing all pages load and function correctly
- **API Calls** - Confirming frontend makes correct API requests
- **Role-based Access** - Testing different user roles work properly

## 🎯 COMPREHENSIVE TEST PLAN

### Test 1: Backend Server Startup ✅/❌
**Status**: Backend environment configured, requires database setup

**Test Steps**:
```bash
# Start backend in demo mode (no database required)
cd backend
npm run demo
```

**Expected Result**: 
- ✅ Server starts on port 3001
- ✅ Health endpoint responds: `GET http://localhost:3001/api/health`
- ✅ Demo user data available

**If Failed**: Check demo-server.js path and Node.js installation

---

### Test 2: Frontend Server Startup ✅/❌
**Status**: Frontend dependencies installed, ready to start

**Test Steps**:
```bash
# Start frontend development server
cd Security-Guards
npm run dev
```

**Expected Result**:
- ✅ Frontend starts on port 5173
- ✅ No Supabase connection errors
- ✅ Environment variables loaded correctly

**If Failed**: Check VITE_API_BASE_URL in .env file

---

### Test 3: Landing Page ✅/❌
**URL**: http://localhost:5173/

**Test Steps**:
1. Navigate to homepage
2. Check page loads without errors
3. Verify navigation menu works
4. Test responsive design

**Expected Result**:
- ✅ Page loads instantly (no API calls needed)
- ✅ No console errors
- ✅ All links and buttons functional

---

### Test 4: Pricing Page ✅/❌
**URL**: http://localhost:5173/pricing

**Test Steps**:
1. Navigate to pricing page
2. Check plan display
3. Test "Get Started" buttons
4. Verify no backend dependencies

**Expected Result**:
- ✅ Static content displays correctly
- ✅ No API calls required
- ✅ Navigation works properly

---

### Test 5: Login Page Integration ✅/❌
**URL**: http://localhost:5173/login

**Test Steps**:
1. Navigate to login page
2. Open browser developer tools (Network tab)
3. Enter demo credentials:
   - Email: `admin@securityguards.com`
   - Password: `admin123`
4. Click "Sign In"
5. Monitor network requests

**Expected API Calls**:
```
POST http://localhost:3001/api/auth/login
- Headers: Content-Type: application/json
- Body: { email, password }
```

**Expected Result**:
- ✅ Network tab shows API call to `/api/auth/login`
- ✅ Returns JWT token and user data
- ✅ Redirects to admin dashboard
- ✅ User session stored in localStorage

**If Failed**: Check API client configuration and backend connectivity

---

### Test 6: Registration Page Integration ✅/❌
**URL**: http://localhost:5173/signup

**Test Steps**:
1. Navigate to registration page
2. Open Network tab in DevTools
3. Fill out registration form
4. Submit form
5. Monitor API calls

**Expected API Calls**:
```
POST http://localhost:3001/api/auth/register
- Headers: Authorization: Bearer [token]
- Body: { first_name, last_name, email, password, role }
```

**Expected Result**:
- ✅ API call to `/api/auth/register`
- ✅ User created successfully
- ✅ Automatic login and redirect
- ✅ Profile data fetched

---

### Test 7: Admin Dashboard Integration ✅/❌
**URL**: http://localhost:5173/admin

**Prerequisites**: Must be logged in as admin user

**Test Steps**:
1. Login with admin credentials
2. Navigate to admin dashboard
3. Monitor Network tab
4. Check all dashboard widgets

**Expected API Calls**:
```
GET /api/profiles/me
GET /api/organizations/:id
GET /api/incidents
GET /api/shifts
GET /api/timesheets
GET /api/profiles
GET /api/communications
```

**Expected Result**:
- ✅ Dashboard loads with data
- ✅ Statistics widgets show numbers
- ✅ No authentication errors
- ✅ All API calls succeed

---

### Test 8: Guard Dashboard Integration ✅/❌
**URL**: http://localhost:5173/guard

**Prerequisites**: Must be logged in as guard user

**Test Steps**:
1. Logout from admin account
2. Login with guard credentials: `guard@securityguards.com` / `guard123`
3. Navigate to guard dashboard
4. Check assigned shifts display

**Expected Result**:
- ✅ Guard-specific dashboard loads
- ✅ Shows assigned shifts
- ✅ Clock in/out functionality available
- ✅ Different interface than admin

---

### Test 9: Incidents Page Integration ✅/❌
**URL**: http://localhost:5173/incidents

**Test Steps**:
1. Navigate to incidents page
2. Check incident list loads
3. Try creating new incident
4. Test incident status updates

**Expected API Calls**:
```
GET /api/incidents
POST /api/incidents
PUT /api/incidents/:id
```

**Expected Result**:
- ✅ Incident list displays
- ✅ Create new incident works
- ✅ Status updates function
- ✅ Form validation works

---

### Test 10: Shifts Page Integration ✅/❌
**URL**: http://localhost:5173/shifts

**Test Steps**:
1. Navigate to shifts page
2. View shift calendar/list
3. Test shift assignment
4. Try clock in/out functionality

**Expected API Calls**:
```
GET /api/shifts
POST /api/shifts
PUT /api/shifts/:id/clock-in
PUT /api/shifts/:id/clock-out
```

**Expected Result**:
- ✅ Shifts display correctly
- ✅ Clock in/out works
- ✅ Assignment functionality
- ✅ Time tracking accurate

---

### Test 11: Timesheets Integration ✅/❌
**URL**: http://localhost:5173/timesheets

**Test Steps**:
1. Navigate to timesheets page
2. View timesheet entries
3. Test approval workflow
4. Check hour calculations

**Expected API Calls**:
```
GET /api/timesheets
PUT /api/timesheets/:id
```

**Expected Result**:
- ✅ Timesheets display with hours
- ✅ Approval workflow functions
- ✅ Hour calculations correct
- ✅ Status updates work

---

### Test 12: Tasks Integration ✅/❌
**URL**: http://localhost:5173/tasks

**Test Steps**:
1. Navigate to tasks page
2. View task list
3. Create new task
4. Test task assignment
5. Mark tasks as complete

**Expected API Calls**:
```
GET /api/tasks
POST /api/tasks
PUT /api/tasks/:id
```

**Expected Result**:
- ✅ Task list displays
- ✅ Task creation works
- ✅ Assignment functionality
- ✅ Status updates correct

---

### Test 13: Communications Integration ✅/❌
**URL**: http://localhost:5173/communications

**Test Steps**:
1. Navigate to communications page
2. View message history
3. Send new message
4. Test scheduled messages

**Expected API Calls**:
```
GET /api/communications
POST /api/communications
```

**Expected Result**:
- ✅ Message history loads
- ✅ Send message works
- ✅ Real-time updates (if implemented)
- ✅ Message status tracking

---

### Test 14: Reports Integration ✅/❌
**URL**: http://localhost:5173/reports

**Test Steps**:
1. Navigate to reports page
2. Generate incident report
3. Generate timesheet report
4. Test date range filtering

**Expected API Calls**:
```
GET /api/reports/incidents
GET /api/reports/timesheets
GET /api/reports/shifts
```

**Expected Result**:
- ✅ Reports generate successfully
- ✅ Data displays correctly
- ✅ Filtering works
- ✅ Export functionality (if implemented)

---

### Test 15: Profile Management Integration ✅/❌
**URL**: http://localhost:5173/profile

**Test Steps**:
1. Navigate to profile page
2. Update profile information
3. Upload avatar (if implemented)
4. Test password change

**Expected API Calls**:
```
GET /api/profiles/me
PUT /api/profiles/me
POST /api/profiles/avatar
```

**Expected Result**:
- ✅ Profile loads with current data
- ✅ Update functionality works
- ✅ Form validation
- ✅ Success/error messages

---

### Test 16: Multi-Role Access Control ✅/❌
**Test Steps**:
1. Login as admin → Access admin features
2. Login as guard → Access guard features
3. Login as client → Access client features
4. Test unauthorized access attempts

**Expected Result**:
- ✅ Role-based page restrictions
- ✅ Appropriate dashboards per role
- ✅ Unauthorized access blocked
- ✅ Different permissions per role

---

## 🔧 TROUBLESHOOTING

### Common Issues & Solutions

#### Issue: "Cannot resolve module" errors
**Solution**: Check Node.js version and module resolution
```bash
node --version  # Should be 18+
cd backend && npm install --force
```

#### Issue: Frontend shows Supabase errors
**Solution**: Verify API client replacement
```bash
# Check that supabase imports are removed
grep -r "supabase" src/
# Should return no results
```

#### Issue: API calls return 404
**Solution**: Check environment configuration
```bash
# Verify .env has correct API URL
cat .env | grep VITE_API_BASE_URL
# Should show: VITE_API_BASE_URL=http://localhost:3001/api
```

#### Issue: Authentication fails
**Solution**: Check backend status and demo data
```bash
# Test backend health
curl http://localhost:3001/api/health
# Should return: { "status": "ok" }

# Test login endpoint
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@securityguards.com","password":"admin123"}'
```

---

## 📊 INTEGRATION TEST RESULTS

### ✅ PASSED TESTS
- [ ] Backend API routes implementation
- [ ] Frontend API client creation
- [ ] AuthContext update
- [ ] Environment configuration
- [ ] Dependencies installation

### 🧪 PENDING TESTS
- [ ] Backend server startup
- [ ] Frontend server startup
- [ ] Landing page functionality
- [ ] Pricing page functionality
- [ ] Login page integration
- [ ] Registration page integration
- [ ] Admin dashboard
- [ ] Guard dashboard
- [ ] Incidents functionality
- [ ] Shifts functionality
- [ ] Timesheets functionality
- [ ] Tasks functionality
- [ ] Communications functionality
- [ ] Reports functionality
- [ ] Profile management
- [ ] Multi-role access control

---

## 🚀 FINAL VERIFICATION

### Complete Integration Checklist
- [ ] Both servers start without errors
- [ ] Login/signup works with demo credentials
- [ ] All pages load and function correctly
- [ ] API calls succeed for all features
- [ ] Role-based access control works
- [ ] No Supabase dependencies remain
- [ ] Custom API client handles all requests
- [ ] Authentication state persists correctly
- [ ] Dashboard widgets display real data
- [ ] CRUD operations work for all entities

### Success Criteria
✅ **Integration is SUCCESSFUL when**:
1. Users can login and register using custom API
2. All pages load without Supabase errors
3. Dashboard displays data from custom backend
4. Role-based navigation works correctly
5. API calls succeed for all CRUD operations

---

## 📋 QUICK START FOR TESTING

```bash
# Terminal 1 - Start Backend Demo
cd backend
npm run demo

# Terminal 2 - Start Frontend
cd Security-Guards  
npm run dev

# Terminal 3 - Test Integration
# Open: http://localhost:5173/integration-test.html
# Follow the test plan above
```

**Demo Credentials**:
- Admin: `admin@securityguards.com` / `admin123`
- Guard: `guard@securityguards.com` / `guard123`

---

*This integration test ensures that the frontend and backend work together seamlessly, replacing all Supabase functionality with the custom implementation.*