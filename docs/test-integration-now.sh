#!/bin/bash

echo "🧪 SECURITY GUARDS - INTEGRATION TESTING"
echo "========================================"
echo ""
echo "This script will help you test the frontend-backend integration."
echo ""

# Test 1: Check if backend can start
echo "🔧 TEST 1: Backend Setup Check"
echo "==============================="
cd backend
echo "📦 Checking backend dependencies..."
if [ -d "node_modules" ]; then
    echo "✅ Backend dependencies installed"
else
    echo "❌ Backend dependencies missing - run: npm install"
    exit 1
fi

echo "📋 Backend package.json configured..."
if grep -q '"demo"' package.json; then
    echo "✅ Demo script available"
else
    echo "❌ Demo script missing"
    exit 1
fi

# Test 2: Check if frontend can start  
echo ""
echo "🌐 TEST 2: Frontend Setup Check"
echo "==============================="
cd ..
echo "📦 Checking frontend dependencies..."
if [ -d "node_modules" ]; then
    echo "✅ Frontend dependencies installed"
else
    echo "❌ Frontend dependencies missing - run: npm install"
    exit 1
fi

echo "🔧 Checking API client integration..."
if [ -f "src/lib/apiClient.ts" ]; then
    echo "✅ Custom API client exists"
else
    echo "❌ Custom API client missing"
    exit 1
fi

echo "🔐 Checking AuthContext update..."
if grep -q "apiClient" src/context/AuthContext.tsx; then
    echo "✅ AuthContext uses custom API"
else
    echo "❌ AuthContext not updated"
    exit 1
fi

echo ""
echo "🚀 READY FOR INTEGRATION TESTING!"
echo "================================="
echo ""
echo "STEP-BY-STEP TESTING INSTRUCTIONS:"
echo ""
echo "1. 🔧 START BACKEND (Terminal 1):"
echo "   cd backend && npm run demo"
echo ""
echo "2. 🌐 START FRONTEND (Terminal 2):"
echo "   cd Security-Guards && npm run dev"
echo ""
echo "3. 🔐 TEST LOGIN PAGE:"
echo "   Open: http://localhost:5173/login"
echo "   Use: admin@securityguards.com / admin123"
echo ""
echo "4. 📊 TEST DASHBOARD:"
echo "   Should redirect to: http://localhost:5173/admin"
echo "   Check: Dashboard loads with data (no Supabase errors)"
echo ""
echo "5. 🏠 TEST OTHER PAGES:"
echo "   Homepage: http://localhost:5173/"
echo "   Pricing:  http://localhost:5173/pricing"
echo "   Profile:  http://localhost:5173/profile"
echo ""
echo "6. 🔄 TEST ROLE SWITCHING:"
echo "   Logout and login: guard@securityguards.com / guard123"
echo "   Should redirect to: http://localhost:5173/guard"
echo ""
echo "INTEGRATION TEST FILES:"
echo "======================="
echo "📄 Backend API Test:      backend/test-integration.js"
echo "📄 Python API Test:       test-api-integration.py"  
echo "📄 Integration Guide:     INTEGRATION_TEST_GUIDE.md"
echo "📄 Visual Test Page:      integration-test.html"
echo ""
echo "DEMO CREDENTIALS:"
echo "================"
echo "👑 Admin:  admin@securityguards.com / admin123"
echo "🛡️  Guard:  guard@securityguards.com / guard123"
echo ""
echo "🎯 SUCCESS CRITERIA:"
echo "==================="
echo "✅ Backend starts without errors"
echo "✅ Frontend starts without errors" 
echo "✅ Login redirects to appropriate dashboard"
echo "✅ No Supabase errors in browser console"
echo "✅ Dashboard displays data from custom API"
echo "✅ Role-based navigation works"
echo ""
echo "If any step fails, check the INTEGRATION_TEST_GUIDE.md for troubleshooting."
echo ""
echo "🚀 Ready to test! Follow the steps above."