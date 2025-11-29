import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import apiClient from "@/lib/apiClient";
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
  logout: () => Promise<void>;
  updateProfile: (data: any) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<{ access_token: string; user: Profile } | null>(null);
  const [user, setUser] = useState<Profile | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasPremiumAccess, setHasPremiumAccess] = useState(false);
  const [isTrial, setIsTrial] = useState(false);
  const navigate = useNavigate();

  // Fetch profile with organization data
  const fetchAndSetProfile = async (userId: string): Promise<Profile | null> => {
    try {
      const { data, error } = await apiClient.from("profiles")
        .select(`
          id,
          first_name,
          last_name,
          role,
          avatar_url,
          organization_id,
          timezone,
          date_format,
          organizations (
            id,
            name,
            plan_type,
            trial_ends_at,
            license_key
          )
        `)
        .eq("id", userId)
        .single();

      if (error) {
        console.error("Error fetching profile:", error);
        setProfile(null);
        return null;
      }

      setProfile(data);
      return data;
    } catch (error: any) {
      console.error("Unexpected error fetching profile:", error);
      setProfile(null);
      return null;
    }
  };

  // Check access and redirect based on user profile
  const checkAccessAndRedirect = (userProfile: Profile | null, currentUser: any, currentPath: string) => {
    let currentHasPremiumAccess = false;
    let currentIsTrial = false;

    if (userProfile?.organizations) {
      const org = userProfile.organizations;
      const now = new Date();

      if (org.plan_type === 'trial' && org.trial_ends_at) {
        currentIsTrial = !isPast(new Date(org.trial_ends_at));
        currentHasPremiumAccess = currentIsTrial;
      } else if (['professional', 'enterprise'].includes(org.plan_type)) {
        currentHasPremiumAccess = true;
      }
    }

    setHasPremiumAccess(currentHasPremiumAccess);
    setIsTrial(currentIsTrial);

    if (!currentUser) {
      const publicRoutes = [
        "/", "/login", "/signup", "/forgot-password", "/unauthorized",
        "/pricing", "/why-choose-us", "/contact-us", "/privacy-policy", "/about-us",
        "/blog/benefits-of-guard-management-app", "/blog/why-security-agencies-need-realtime-tracking",
        "/blog/how-to-digitally-manage-security-guard-shifts", "/blog/top-5-guard-management-apps"
      ];
      if (!publicRoutes.includes(currentPath) && !currentPath.startsWith("/login?reset=")) {
        navigate("/login", { replace: true });
      }
      return;
    }

    if (!userProfile) {
      if (currentPath !== "/profile") {
        navigate("/profile", { replace: true });
      }
      return;
    }

    // Redirect based on role
    if (userProfile.role) {
      let targetPath = "/profile";
      switch (userProfile.role) {
        case "company_admin": targetPath = "/admin"; break;
        case "guard": targetPath = "/guard"; break;
        case "client": targetPath = "/client"; break;
        case "field_officer": targetPath = "/field-officer"; break;
      }

      const publicRoutes = [
        "/", "/login", "/signup", "/forgot-password", "/unauthorized",
        "/pricing", "/why-choose-us", "/contact-us", "/privacy-policy", "/about-us",
        "/blog/benefits-of-guard-management-app", "/blog/why-security-agencies-need-realtime-tracking",
        "/blog/how-to-digitally-manage-security-guard-shifts", "/blog/top-5-guard-management-apps"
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
      toast.error("Your trial has expired. Please subscribe to continue.");
      navigate("/pricing", { replace: true });
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Check for existing session
        const { data } = await apiClient.auth.getSession();
        
        if (data.session?.access_token) {
          setSession(data.session);
          setUser(data.session.user);
          
          // Fetch full profile
          const profileResponse = await apiClient.from("profiles")
            .select(`
              id,
              first_name,
              last_name,
              role,
              avatar_url,
              organization_id,
              timezone,
              date_format,
              organizations (
                id,
                name,
                plan_type,
                trial_ends_at,
                license_key
              )
            `)
            .eq("id", data.session.user.id)
            .single();

          if (profileResponse.data) {
            setProfile(profileResponse.data);
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Simple auth state change handler
  useEffect(() => {
    if (session && user) {
      checkAccessAndRedirect(profile, user, window.location.pathname);
    } else if (!loading) {
      checkAccessAndRedirect(null, null, window.location.pathname);
    }
  }, [session, user, profile, loading]);

  // Login function
  const login = async (email: string, password: string): Promise<void> => {
    try {
      const { data, error } = await apiClient.auth.signInWithPassword({ email, password });
      
      if (error) {
        throw new Error(error.message || 'Login failed');
      }

      if (data.user && data.session) {
        setSession(data.session);
        setUser(data.user);
        
        // Fetch full profile with organization
        const profileResponse = await apiClient.from("profiles")
          .select(`
            id,
            first_name,
            last_name,
            role,
            avatar_url,
            organization_id,
            timezone,
            date_format,
            organizations (
              id,
              name,
              plan_type,
              trial_ends_at,
              license_key
            )
          `)
          .eq("id", data.user.id)
          .single();

        if (profileResponse.data) {
          setProfile(profileResponse.data);
        }
        
        toast.success('Login successful!');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      toast.error(error.message || 'Login failed');
      throw error;
    }
  };

  // Register function
  const register = async (userData: any): Promise<void> => {
    try {
      const { data, error } = await apiClient.auth.signUp({
        email: userData.email,
        password: userData.password,
        options: {
          first_name: userData.first_name,
          last_name: userData.last_name,
          role: userData.role,
          organization_id: userData.organization_id
        }
      });

      if (error) {
        throw new Error(error.message || 'Registration failed');
      }

      if (data.user && data.session) {
        setSession(data.session);
        setUser(data.user);
        
        // Fetch full profile
        const profileResponse = await apiClient.from("profiles")
          .select(`
            id,
            first_name,
            last_name,
            role,
            avatar_url,
            organization_id,
            timezone,
            date_format,
            organizations (
              id,
              name,
              plan_type,
              trial_ends_at,
              license_key
            )
          `)
          .eq("id", data.user.id)
          .single();

        if (profileResponse.data) {
          setProfile(profileResponse.data);
        }
        
        toast.success('Registration successful!');
      }
    } catch (error: any) {
      console.error('Registration error:', error);
      toast.error(error.message || 'Registration failed');
      throw error;
    }
  };

  // Logout function
  const logout = async (): Promise<void> => {
    try {
      await apiClient.auth.signOut();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setSession(null);
      setUser(null);
      setProfile(null);
      setHasPremiumAccess(false);
      setIsTrial(false);
      toast.success('Logged out successfully');
      navigate("/login");
    }
  };

  // Update profile function
  const updateProfile = async (data: any): Promise<void> => {
    try {
      const response = await apiClient.from("profiles").update(data).eq("id", user?.id).single();
      if (response.data) {
        setProfile(response.data);
        setUser(response.data);
        toast.success('Profile updated successfully');
      }
    } catch (error: any) {
      console.error('Profile update error:', error);
      toast.error(error.message || 'Profile update failed');
      throw error;
    }
  };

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