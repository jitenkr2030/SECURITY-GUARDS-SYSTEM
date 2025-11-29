#!/bin/bash

# Security Guards Management System - Quick Setup Script
# This script sets up the complete system for development/demo

echo "🚀 Security Guards Management System - Quick Setup"
echo "=================================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ Node.js and npm are installed"

# Navigate to project root
cd "$(dirname "$0")"
PROJECT_ROOT=$(pwd)

echo "📁 Project root: $PROJECT_ROOT"

# Setup Backend
echo ""
echo "🔧 Setting up Backend..."
echo "========================="

cd "$PROJECT_ROOT/backend"

# Install backend dependencies if not already installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing backend dependencies..."
    npm install --prefix .
    if [ $? -ne 0 ]; then
        echo "❌ Failed to install backend dependencies"
        exit 1
    fi
    echo "✅ Backend dependencies installed"
else
    echo "✅ Backend dependencies already installed"
fi

# Create environment file if it doesn't exist
if [ ! -f ".env" ]; then
    echo "📝 Creating backend environment file..."
    cp .env.example .env
    echo "⚠️  Please edit backend/.env with your database configuration"
else
    echo "✅ Backend environment file exists"
fi

# Setup Frontend
echo ""
echo "🌐 Setting up Frontend..."
echo "========================="

cd "$PROJECT_ROOT"

# Install frontend dependencies if not already installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    npm install --prefix .
    if [ $? -ne 0 ]; then
        echo "❌ Failed to install frontend dependencies"
        exit 1
    fi
    echo "✅ Frontend dependencies installed"
else
    echo "✅ Frontend dependencies already installed"
fi

# Install axios if not already installed
if [ ! -d "node_modules/axios" ]; then
    echo "📦 Installing axios for API communication..."
    npm install --prefix . axios
    if [ $? -ne 0 ]; then
        echo "❌ Failed to install axios"
        exit 1
    fi
    echo "✅ Axios installed"
else
    echo "✅ Axios already installed"
fi

# Create frontend environment file if it doesn't exist
if [ ! -f ".env" ]; then
    echo "📝 Creating frontend environment file..."
    echo "VITE_API_BASE_URL=http://localhost:3001/api" > .env
    echo "✅ Frontend environment file created"
else
    echo "✅ Frontend environment file exists"
fi

echo ""
echo "🎉 Setup Complete!"
echo "=================="
echo ""
echo "📋 Next Steps:"
echo ""
echo "1. 🗄️  Set up PostgreSQL database:"
echo "   - Local: Install PostgreSQL and create database 'security_guards'"
echo "   - Cloud: Use Railway, Supabase, or DigitalOcean PostgreSQL"
echo ""
echo "2. ⚙️  Configure backend environment:"
echo "   - Edit: backend/.env"
echo "   - Set DATABASE_URL or individual DB connection parameters"
echo "   - Generate strong JWT secrets"
echo ""
echo "3. 🗃️  Initialize database:"
echo "   cd backend && npm run init-db"
echo ""
echo "4. 🚀 Start the backend:"
echo "   cd backend && npm run dev"
echo ""
echo "5. 🌐 Start the frontend (in a new terminal):"
echo "   cd . && npm run dev"
echo ""
echo "6. 🌐 Access the application:"
echo "   Frontend: http://localhost:5173"
echo "   Backend:  http://localhost:3001/api"
echo ""
echo "📚 Documentation:"
echo "   - Setup Guide: SETUP_GUIDE.md"
echo "   - Project Overview: PROJECT_COMPLETE.md"
echo "   - Backend API: backend/README.md"
echo ""
echo "🔧 For production deployment:"
echo "   - Set NODE_ENV=production in backend/.env"
echo "   - Configure production database"
echo "   - Update VITE_API_BASE_URL in frontend .env"
echo "   - Deploy to your preferred hosting platform"
echo ""
echo "✨ Ready to go! Follow the steps above to get started."