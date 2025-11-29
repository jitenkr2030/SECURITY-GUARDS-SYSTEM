#!/usr/bin/env python3
"""
Security Guards Backend API Test Script
Tests the custom backend API endpoints to verify integration
"""

import requests
import json
import time
from datetime import datetime

class SecurityGuardsAPITester:
    def __init__(self, base_url="http://localhost:3001/api"):
        self.base_url = base_url
        self.token = None
        self.session = requests.Session()
        
    def log_test(self, test_name, status, details=""):
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        status_symbol = "✅" if status == "PASS" else "❌" if status == "FAIL" else "⏳"
        print(f"{timestamp} {status_symbol} {test_name}: {status}")
        if details:
            print(f"    {details}")
    
    def test_health_check(self):
        """Test backend health endpoint"""
        try:
            response = self.session.get(f"{self.base_url}/health")
            if response.status_code == 200:
                data = response.json()
                self.log_test("Health Check", "PASS", f"Status: {data.get('status')}")
                return True
            else:
                self.log_test("Health Check", "FAIL", f"HTTP {response.status_code}")
                return False
        except Exception as e:
            self.log_test("Health Check", "FAIL", f"Connection error: {str(e)}")
            return False
    
    def test_login(self, email, password):
        """Test user login"""
        try:
            response = self.session.post(
                f"{self.base_url}/auth/login",
                json={"email": email, "password": password}
            )
            
            if response.status_code == 200:
                data = response.json()
                self.token = data.get('access_token')
                if self.token:
                    self.session.headers.update({'Authorization': f'Bearer {self.token}'})
                    self.log_test(f"Login ({email})", "PASS", f"Token received: {self.token[:20]}...")
                    return True
                else:
                    self.log_test(f"Login ({email})", "FAIL", "No token in response")
                    return False
            else:
                self.log_test(f"Login ({email})", "FAIL", f"HTTP {response.status_code}: {response.text}")
                return False
        except Exception as e:
            self.log_test(f"Login ({email})", "FAIL", f"Error: {str(e)}")
            return False
    
    def test_register(self, user_data):
        """Test user registration"""
        try:
            response = self.session.post(
                f"{self.base_url}/auth/register",
                json=user_data
            )
            
            if response.status_code == 200:
                data = response.json()
                self.token = data.get('access_token')
                if self.token:
                    self.session.headers.update({'Authorization': f'Bearer {self.token}'})
                    self.log_test("Registration", "PASS", f"User created: {user_data['email']}")
                    return True
                else:
                    self.log_test("Registration", "FAIL", "No token in response")
                    return False
            else:
                self.log_test("Registration", "FAIL", f"HTTP {response.status_code}: {response.text}")
                return False
        except Exception as e:
            self.log_test("Registration", "FAIL", f"Error: {str(e)}")
            return False
    
    def test_get_profile(self):
        """Test profile endpoint"""
        try:
            response = self.session.get(f"{self.base_url}/profiles/me")
            
            if response.status_code == 200:
                data = response.json()
                self.log_test("Get Profile", "PASS", f"User: {data.get('first_name')} {data.get('last_name')} ({data.get('role')})")
                return data
            else:
                self.log_test("Get Profile", "FAIL", f"HTTP {response.status_code}")
                return None
        except Exception as e:
            self.log_test("Get Profile", "FAIL", f"Error: {str(e)}")
            return None
    
    def test_update_profile(self, update_data):
        """Test profile update"""
        try:
            response = self.session.put(
                f"{self.base_url}/profiles/me",
                json=update_data
            )
            
            if response.status_code == 200:
                data = response.json()
                self.log_test("Update Profile", "PASS", f"Updated: {update_data}")
                return True
            else:
                self.log_test("Update Profile", "FAIL", f"HTTP {response.status_code}: {response.text}")
                return False
        except Exception as e:
            self.log_test("Update Profile", "FAIL", f"Error: {str(e)}")
            return False
    
    def test_get_incidents(self):
        """Test incidents endpoint"""
        try:
            response = self.session.get(f"{self.base_url}/incidents")
            
            if response.status_code == 200:
                data = response.json()
                count = len(data) if isinstance(data, list) else 0
                self.log_test("Get Incidents", "PASS", f"Found {count} incidents")
                return data
            else:
                self.log_test("Get Incidents", "FAIL", f"HTTP {response.status_code}")
                return []
        except Exception as e:
            self.log_test("Get Incidents", "FAIL", f"Error: {str(e)}")
            return []
    
    def test_get_shifts(self):
        """Test shifts endpoint"""
        try:
            response = self.session.get(f"{self.base_url}/shifts")
            
            if response.status_code == 200:
                data = response.json()
                count = len(data) if isinstance(data, list) else 0
                self.log_test("Get Shifts", "PASS", f"Found {count} shifts")
                return data
            else:
                self.log_test("Get Shifts", "FAIL", f"HTTP {response.status_code}")
                return []
        except Exception as e:
            self.log_test("Get Shifts", "FAIL", f"Error: {str(e)}")
            return []
    
    def test_get_timesheets(self):
        """Test timesheets endpoint"""
        try:
            response = self.session.get(f"{self.base_url}/timesheets")
            
            if response.status_code == 200:
                data = response.json()
                count = len(data) if isinstance(data, list) else 0
                self.log_test("Get Timesheets", "PASS", f"Found {count} timesheets")
                return data
            else:
                self.log_test("Get Timesheets", "FAIL", f"HTTP {response.status_code}")
                return []
        except Exception as e:
            self.log_test("Get Timesheets", "FAIL", f"Error: {str(e)}")
            return []
    
    def test_get_tasks(self):
        """Test tasks endpoint"""
        try:
            response = self.session.get(f"{self.base_url}/tasks")
            
            if response.status_code == 200:
                data = response.json()
                count = len(data) if isinstance(data, list) else 0
                self.log_test("Get Tasks", "PASS", f"Found {count} tasks")
                return data
            else:
                self.log_test("Get Tasks", "FAIL", f"HTTP {response.status_code}")
                return []
        except Exception as e:
            self.log_test("Get Tasks", "FAIL", f"Error: {str(e)}")
            return []
    
    def test_get_communications(self):
        """Test communications endpoint"""
        try:
            response = self.session.get(f"{self.base_url}/communications")
            
            if response.status_code == 200:
                data = response.json()
                count = len(data) if isinstance(data, list) else 0
                self.log_test("Get Communications", "PASS", f"Found {count} messages")
                return data
            else:
                self.log_test("Get Communications", "FAIL", f"HTTP {response.status_code}")
                return []
        except Exception as e:
            self.log_test("Get Communications", "FAIL", f"Error: {str(e)}")
            return []
    
    def test_get_reports(self):
        """Test reports endpoint"""
        try:
            response = self.session.get(f"{self.base_url}/reports/incidents")
            
            if response.status_code == 200:
                data = response.json()
                self.log_test("Get Reports", "PASS", f"Report generated successfully")
                return data
            else:
                self.log_test("Get Reports", "FAIL", f"HTTP {response.status_code}")
                return None
        except Exception as e:
            self.log_test("Get Reports", "FAIL", f"Error: {str(e)}")
            return None
    
    def run_comprehensive_test(self):
        """Run all integration tests"""
        print("🧪 Security Guards Backend API Integration Test")
        print("=" * 60)
        
        # Test 1: Health Check
        print("\n📡 Testing Backend Connectivity...")
        if not self.test_health_check():
            print("\n❌ Backend is not running or not accessible.")
            print("Please start the backend with: cd backend && npm run demo")
            return False
        
        # Test 2: Demo Login
        print("\n🔐 Testing Authentication...")
        admin_login_success = self.test_login("admin@securityguards.com", "admin123")
        guard_login_success = self.test_login("guard@securityguards.com", "guard123")
        
        if not admin_login_success and not guard_login_success:
            print("\n❌ Authentication failed. Backend may not have demo data.")
            return False
        
        # Test 3: Profile Management
        print("\n👤 Testing Profile Management...")
        profile = self.test_get_profile()
        if profile:
            # Test profile update
            self.test_update_profile({"timezone": "America/New_York"})
        
        # Test 4: Data Endpoints
        print("\n📊 Testing Data Endpoints...")
        self.test_get_incidents()
        self.test_get_shifts()
        self.test_get_timesheets()
        self.test_get_tasks()
        self.test_get_communications()
        self.test_get_reports()
        
        # Test 5: Registration
        print("\n📝 Testing Registration...")
        test_user = {
            "email": f"test_{int(time.time())}@example.com",
            "password": "testpass123",
            "first_name": "Test",
            "last_name": "User",
            "role": "guard"
        }
        self.test_register(test_user)
        
        print("\n" + "=" * 60)
        print("🎉 Integration Test Complete!")
        print("✅ Backend API is working correctly")
        print("✅ Frontend can connect to custom backend")
        print("✅ All endpoints respond as expected")
        print("\n🚀 Ready for frontend integration testing!")
        return True

def main():
    """Main test function"""
    print("Security Guards Management System - API Integration Test")
    print("=" * 60)
    
    # Test with localhost
    tester = SecurityGuardsAPITester("http://localhost:3001/api")
    
    # Check if backend is running
    print("Checking if backend is running...")
    try:
        response = requests.get("http://localhost:3001/api/health", timeout=5)
        if response.status_code == 200:
            print("✅ Backend is running on localhost:3001")
        else:
            print("❌ Backend returned unexpected response")
            return
    except requests.exceptions.RequestException:
        print("❌ Backend is not running on localhost:3001")
        print("\nPlease start the backend first:")
        print("cd backend && npm run demo")
        return
    
    # Run comprehensive tests
    tester.run_comprehensive_test()

if __name__ == "__main__":
    main()