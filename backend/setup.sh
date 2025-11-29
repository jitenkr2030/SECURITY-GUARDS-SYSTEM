#!/bin/bash

# Security Guards Backend Setup Script
# This script automates the initial setup process

set -e

echo "🚀 Security Guards Backend Setup"
echo "=================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Node.js is installed
check_nodejs() {
    print_status "Checking Node.js installation..."
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed. Please install Node.js 18+ and try again."
        exit 1
    fi
    
    NODE_VERSION=$(node --version)
    print_success "Node.js version: $NODE_VERSION"
}

# Check if PostgreSQL is available
check_postgresql() {
    print_status "Checking PostgreSQL installation..."
    if ! command -v psql &> /dev/null; then
        print_warning "PostgreSQL CLI not found. You'll need to set up PostgreSQL manually."
        print_warning "Options:"
        print_warning "1. Install PostgreSQL locally"
        print_warning "2. Use cloud PostgreSQL (Railway, Supabase, DigitalOcean)"
        print_warning "3. Use Docker PostgreSQL"
        read -p "Do you want to continue with PostgreSQL setup later? (y/n): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 1
        fi
    else
        print_success "PostgreSQL CLI found"
    fi
}

# Setup backend directory
setup_backend() {
    print_status "Setting up backend directory..."
    
    cd backend
    
    if [ ! -f "package.json" ]; then
        print_error "Backend package.json not found. Please ensure you're in the correct directory."
        exit 1
    fi
    
    print_success "Backend directory found"
}

# Install dependencies
install_dependencies() {
    print_status "Installing backend dependencies..."
    
    if command -v npm &> /dev/null; then
        npm install
    elif command -v pnpm &> /dev/null; then
        pnpm install
    elif command -v yarn &> /dev/null; then
        yarn install
    else
        print_error "No package manager found. Please install npm, pnpm, or yarn."
        exit 1
    fi
    
    print_success "Dependencies installed"
}

# Setup environment file
setup_environment() {
    print_status "Setting up environment variables..."
    
    if [ ! -f ".env" ]; then
        if [ -f ".env.example" ]; then
            cp .env.example .env
            print_success "Environment file created from template"
        else
            print_error ".env.example file not found"
            exit 1
        fi
    else
        print_warning "Environment file already exists"
    fi
    
    print_status "Please edit .env file with your configuration:"
    echo "  - Database connection details"
    echo "  - JWT secret (change the default)"
    echo "  - Frontend URL"
    echo "  - Payment provider keys (optional)"
    
    read -p "Press Enter when you've updated the .env file..."
}

# Initialize database
init_database() {
    print_status "Initializing database..."
    
    read -p "Do you want to initialize the database now? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        print_status "Running database initialization..."
        if npm run init-db; then
            print_success "Database initialized successfully"
        else
            print_error "Database initialization failed"
            print_warning "Please check your database configuration in .env"
            exit 1
        fi
    else
        print_warning "Database initialization skipped"
        print_status "Run 'npm run init-db' later to initialize the database"
    fi
}

# Start development server
start_dev_server() {
    print_status "Starting development server..."
    
    read -p "Do you want to start the development server now? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        print_status "Starting server on http://localhost:3001"
        print_status "Press Ctrl+C to stop the server"
        
        # Try different package managers
        if npm run dev; then
            :
        elif pnpm run dev; then
            :
        elif yarn run dev; then
            :
        else
            print_error "Failed to start development server"
            exit 1
        fi
    fi
}

# Test API endpoints
test_api() {
    print_status "Testing API endpoints..."
    
    # Test health endpoint
    if curl -s http://localhost:3001/health > /dev/null; then
        print_success "✅ Health endpoint working"
    else
        print_warning "⚠️  Health endpoint not responding (server might not be running)"
    fi
    
    # Test other endpoints
    print_status "API endpoints available:"
    echo "  GET  /health - Health check"
    echo "  POST /api/auth/login - User login"
    echo "  POST /api/auth/register - User registration"
    echo "  GET  /api/auth/me - Get current user"
    echo "  GET  /api/profiles/me - Get profile"
    echo "  GET  /api/incidents - Get incidents"
    echo "  GET  /api/shifts - Get shifts"
    echo "  And more..."
}

# Show next steps
show_next_steps() {
    print_success "Backend setup completed!"
    echo
    echo "📋 Next Steps:"
    echo "1. Update frontend environment variables:"
    echo "   - Remove VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY"
    echo "   - Add VITE_API_BASE_URL=http://localhost:3001/api"
    echo
    echo "2. Install axios in frontend:"
    echo "   cd .. && npm install axios"
    echo
    echo "3. Update frontend code to use custom API:"
    echo "   - Replace AuthContext with custom version"
    echo "   - Update all API calls"
    echo "   - Remove Supabase client imports"
    echo
    echo "4. Test the integration:"
    echo "   - Start backend: npm run dev"
    echo "   - Start frontend: npm run dev"
    echo "   - Test login/register flow"
    echo
    echo "📚 Documentation: See SETUP_GUIDE.md for detailed instructions"
    echo
    print_success "Happy coding! 🎉"
}

# Main execution
main() {
    echo
    check_nodejs
    check_postgresql
    setup_backend
    install_dependencies
    setup_environment
    init_database
    test_api
    show_next_steps
    
    # Ask if user wants to start dev server
    start_dev_server
}

# Handle script interruption
trap 'echo; print_warning "Setup interrupted by user"; exit 1' INT

# Run main function
main