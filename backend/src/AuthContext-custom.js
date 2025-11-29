import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import apiClient from "../frontend-api-client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { isPast } from "date-fns";

interface Organization {
  id: string;
  name: string;
  plan_type: string;
  owner_id: string | null;
  current_guards_count: number | null;
  current_clients_count: number | null;
  current_shifts_this_month: number | null;
  current_timesheets_this_month: number | null;
  last_monthly_reset_date: string | null;
  created_at: string;
  updated_at: string;
  trial_ends_at: string | null;
  license_key: string | null;
}

interface Profile {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  role: string | null;
  avatar_url: string | null;
  organization_id: string | null;
  organizations: Organization | null;
  timezone: string | null;
  date_format: string | null;
}

interface AuthContextType {
  session: { access_token: string; user: Profile } | null;
  user: Profile | null;
  profile: Profile | null;
  loading: boolean;
  hasPremiumAccess: boolean;
  isTrial: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: any) => Promise<void>;
  logout: () => void;
  updateProfile: (data: any) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { ReactNode }) => {
  const [session, setSession] = useState<{ access_token: string; user: Profile } | null>(null);
  const [user, setUser] = useState<Profile | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasPremiumAccess, setHasPremiumAccess] = useState(false);
  const [isTrial, setIsTrial] = useState(false);
  const navigate = useNavigate();

  const checkAccessAndRedirect = (userProfile: Profile | null, currentPath: string) => {
    let currentHasPremiumAccess = false;
    let currentIsTrial = false;

    if (userProfile?.organizations) {
      const org = userProfile.organizations;
      const now = new Date();

      if (org.plan_type === 'trial' && org.trial_ends_at) {
        currentIsTrial = !isPast(new Date(org.trial_ends_at));
        currentHasPremiumAccess = currentIsTrial;
      } else if (org.plan_type === 'saas_paid') {
        currentHasPremiumAccess = true;
      } else if (org.plan_type === 'self_hosted' && org.license_key) {
        currentHasPremiumAccess = true;
      }
    }

    setHasPremiumAccess(currentHasPremiumAccess);
    setIsTrial(currentIsTrial);

    if (!userProfile) {
      const publicRoutes = [
        "/",
        "/login",
        "/signup",
        "/forgot-password",
        "/unauthorized",
        "/pricing",
        "/why-choose-us",
        "/contact-us",
        "/privacy-policy",
        "/about-us",
        "/blog/benefits-of-guard-management-app",
        "/blog/why-security-agencies-need-realtime-tracking",
        "/blog/how-to-digitally-manage-security-guard-shifts",
        "/blog/top-5-guard-management-apps",
      ];
      
      if (!publicRoutes.includes(currentPath) && !currentPath.startsWith("/login?reset=")) {
        navigate("/login", { replace: true });
      }
      return;
    }

    // Redirect based on role
    if (userProfile.role) {
      let targetPath = "/profile";
      switch (userProfile.role) {
        case "company_admin":
          targetPath = "/admin";
          break;
        case "guard":
          targetPath = "/guard";
          break;
        case "client":
          targetPath = "/client";
          break;
        case "field_officer":
          targetPath = "/field-officer";
          break;
      }

      const publicRoutes = [
        "/",
        "/login",
        "/signup",
        "/forgot-password",
        "/unauthorized",
        "/pricing",
        "/why-choose-us",
        "/contact-us",
        "/privacy-policy",
        "/about-us",
        "/blog/benefits-of-guard-management-app",
        "/blog/why-security-agencies-need-realtime-tracking",
        "/blog/how-to-digitally-manage-security-guard-shifts",
        "/blog/top-5-guard-management-apps",
      ];
      
      const isPublicRoute = publicRoutes.includes(currentPath) || currentPath.startsWith("/login?reset=");
      const isAlreadyOnTarget = currentPath === targetPath || currentPath.startsWith(targetPath + '/');

      if (isPublicRoute && currentPath !== targetPath) {
        navigate(targetPath, { replace: true });
      } else if (!isAlreadyOnTarget && !isPublicRoute) {
        navigate(targetPath, { replace: true });
      }
    }

    // Redirect to pricing if trial expired
    if (userProfile.role !== 'company_admin' && !currentHasPremiumAccess && !currentIsTrial && currentPath !== '/pricing' && currentPath !== '/profile') {
      toast.error("Your trial has expired or subscription is inactive. Please subscribe to continue.");
      navigate("/pricing", { replace: true });
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await apiClient.post('/auth/login', { email, password });
      const { user: userData, token } = response.data;
      
      // Store token and user data
      localStorage.setItem('authToken', token);
      localStorage.setItem('user', JSON.stringify(userData));
      
      setSession({ access_token: token, user: userData });
      setUser(userData);
      setProfile(userData);
      
      checkAccessAndRedirect(userData, window.location.pathname);
      
      toast.success('Login successful!');
    } catch (error: any) {
      const message = error.response?.data?.error || 'Login failed';
      toast.error(message);
      throw new Error(message);
    }
  };

  const register = async (userData: any) => {
    try {
      const response = await apiClient.post('/auth/register', userData);
      const { user: newUser, token } = response.data;
      
      // Store token and user data
      localStorage.setItem('authToken', token);
      localStorage.setItem('user', JSON.stringify(newUser));
      
      setSession({ access_token: token, user: newUser });
      setUser(newUser);
      setProfile(newUser);
      
      checkAccessAndRedirect(newUser, window.location.pathname);
      
      toast.success('Registration successful!');
    } catch (error: any) {
      const message = error.response?.data?.error || 'Registration failed';
      toast.error(message);
      throw new Error(message);
    }
  };

  const logout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    setSession(null);
    setUser(null);
    setProfile(null);
    setHasPremiumAccess(false);
    setIsTrial(false);
    navigate("/login", { replace: true });
    toast.success('Logged out successfully');
  };

  const updateProfile = async (data: any) => {
    try {
      const response = await apiClient.put('/profiles/me', data);
      const updatedProfile = response.data;
      
      setProfile(updatedProfile);
      setUser(updatedProfile);
      localStorage.setItem('user', JSON.stringify(updatedProfile));
      
      toast.success('Profile updated successfully!');
    } catch (error: any) {
      const message = error.response?.data?.error || 'Failed to update profile';
      toast.error(message);
      throw new Error(message);
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('authToken');
      const storedUser = localStorage.getItem('user');

      if (token && storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          setSession({ access_token: token, user: userData });
          setUser(userData);
          setProfile(userData);
          checkAccessAndRedirect(userData, window.location.pathname);
        } catch (error) {
          console.error('Error parsing stored user data:', error);
          localStorage.removeItem('authToken');
          localStorage.removeItem('user');
        }
      }
      
      setLoading(false);
    };

    initializeAuth();
  }, []);

  return (
    <AuthContext.Provider value={{
      session,
      user,
      profile,
      loading,
      hasPremiumAccess,
      isTrial,
      login,
      register,
      logout,
      updateProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};