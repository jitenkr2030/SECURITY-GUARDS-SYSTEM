import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { Layout } from "./components/layout/Layout";
import GuardDashboard from "./pages/GuardDashboard";
import ClientDashboard from "./pages/ClientDashboard";
import FieldOfficerDashboard from "./pages/FieldOfficerDashboard";
import GuardIncidentReport from "./pages/GuardIncidentReport";
import ClientIncidentsAndComms from "./pages/ClientIncidentsAndComms";
import FieldOfficerUserManagement from "./pages/FieldOfficerUserManagement";
import GuardShiftSchedule from "./pages/GuardShiftSchedule";
import FieldOfficerReports from "./pages/FieldOfficerReports";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import { AuthProvider } from "@/context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import UnauthorizedPage from "./pages/UnauthorizedPage";
import GuardTimesheetSubmission from "./pages/GuardTimesheetSubmission";
import FieldOfficerTimesheets from "./pages/FieldOfficerTimesheets";
import FieldOfficerIncidentOverview from "./pages/FieldOfficerIncidentOverview";
import FieldOfficerCreateCommunication from "./pages/FieldOfficerCreateCommunication";
import FieldOfficerShiftScheduling from "./pages/FieldOfficerShiftScheduling";
import FieldOfficerShiftScheduleOverview from "./pages/FieldOfficerShiftScheduleOverview";
import ProfilePage from "./pages/ProfilePage";
import FieldOfficerCommunicationsOverview from "./pages/FieldOfficerCommunicationsOverview";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import GuardTimesheetOverview from "./pages/GuardTimesheetOverview";
import GuardIncidentOverview from "./pages/GuardIncidentOverview";
import ClientIncidentReport from "./pages/ClientIncidentReport";
import ClientSubmitInquiry from "./pages/ClientSubmitInquiry";
import FieldOfficerClientInquiries from "./pages/FieldOfficerClientInquiries";
import ClientInquiryOverview from "./pages/ClientInquiryOverview";
import GuardCommunicationsOverview from "./pages/GuardCommunicationsOverview";
import FieldOfficerPanicAlerts from "./pages/FieldOfficerPanicAlerts";
import FieldOfficerCreateTask from "./pages/FieldOfficerCreateTask";
import FieldOfficerTasksOverview from "./pages/FieldOfficerTasksOverview";
import GuardMyTasks from "./pages/GuardMyTasks";
import FieldOfficerGuardLocations from "./pages/FieldOfficerGuardLocations";
import GuardPanicAlertsOverview from "./pages/GuardPanicAlertsOverview";
import ClientGuardLocations from "./pages/ClientGuardLocations";
import ClientReports from "./pages/ClientReports";
import GuardIncidentInsights from "./pages/GuardIncidentInsights";
import GuardSupportChat from "./pages/GuardSupportChat";
import FieldOfficerSupportChatOverview from "./pages/FieldOfficerSupportChatOverview";
import FieldOfficerPredictiveRisk from "./pages/FieldOfficerPredictiveRisk";
import FieldOfficerScheduleCommunication from "./pages/FieldOfficerScheduleCommunication";
import AdminDashboard from "./pages/AdminDashboard";
import AdminCompanyReports from "./pages/AdminCompanyReports";
import AdminSystemSettings from "./pages/AdminSystemSettings";
import ClientInvoicesPage from "./pages/ClientInvoicesPage";
import FieldOfficerManageServices from "./pages/FieldOfficerManageServices";
import FieldOfficerCreateInvoice from "./pages/FieldOfficerCreateInvoice";
import FieldOfficerInitiatePayout from "./pages/FieldOfficerInitiatePayout";
import FieldOfficerSalaryPaymentsOverview from "./pages/FieldOfficerSalaryPaymentsOverview";
import PricingPage from "./pages/PricingPage";
import WhyChooseUs from "./pages/WhyChooseUs";
import ContactUs from "./pages/ContactUs";
import FieldOfficerPublicInquiries from "./pages/FieldOfficerPublicInquiries";
import AdminOrganizationProfile from "./pages/AdminOrganizationProfile";
import ClientSubscriptionsPage from "./pages/ClientSubscriptionsPage";
import FieldOfficerInviteUser from "./pages/FieldOfficerInviteUser";
import AdminLicenseKeyManagement from "./pages/AdminLicenseKeyManagement";
import FieldOfficerCustomReports from "./pages/FieldOfficerCustomReports";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import BlogBenefits from "./pages/BlogBenefits";
import BlogRealtimeTracking from "./pages/BlogRealtimeTracking";
import BlogManageShifts from "./pages/BlogManageShifts";
import BlogTop5Apps from "./pages/BlogTop5Apps"; // Import the new blog page
import PageWrapper from "./components/PageWrapper";
import AboutUs from "./pages/AboutUs"; // Import the new AboutUs page

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Layout>
            <Routes>
              <Route path="/" element={<PageWrapper title="Home"><Index /></PageWrapper>} />
              <Route path="/login" element={<PageWrapper title="Login"><LoginPage /></PageWrapper>} />
              <Route path="/signup" element={<PageWrapper title="Sign Up"><SignupPage /></PageWrapper>} />
              <Route path="/forgot-password" element={<PageWrapper title="Forgot Password"><ForgotPasswordPage /></PageWrapper>} />
              <Route path="/unauthorized" element={<PageWrapper title="Unauthorized Access"><UnauthorizedPage /></PageWrapper>} />
              <Route path="/pricing" element={<PageWrapper title="Pricing Plans"><PricingPage /></PageWrapper>} />
              <Route path="/why-choose-us" element={<PageWrapper title="Why Choose Us"><WhyChooseUs /></PageWrapper>} />
              <Route path="/contact-us" element={<PageWrapper title="Contact Us"><ContactUs /></PageWrapper>} />
              <Route path="/privacy-policy" element={<PageWrapper title="Privacy Policy"><PrivacyPolicy /></PageWrapper>} />
              <Route path="/blog/benefits-of-guard-management-app" element={<PageWrapper title="Benefits of Guard Management App"><BlogBenefits /></PageWrapper>} />
              <Route path="/blog/why-security-agencies-need-realtime-tracking" element={<PageWrapper title="Why Real-time Tracking"><BlogRealtimeTracking /></PageWrapper>} />
              <Route path="/blog/how-to-digitally-manage-security-guard-shifts" element={<PageWrapper title="Manage Security Guard Shifts"><BlogManageShifts /></PageWrapper>} />
              <Route path="/blog/top-5-guard-management-apps" element={<PageWrapper title="Top 5 Guard Management Apps"><BlogTop5Apps /></PageWrapper>} /> {/* New Blog Route */}
              <Route path="/about-us" element={<PageWrapper title="About Us"><AboutUs /></PageWrapper>} />

              {/* Protected Routes for all authenticated users */}
              <Route element={<ProtectedRoute />}>
                <Route path="/profile" element={<PageWrapper title="My Profile"><ProfilePage /></PageWrapper>} />
              </Route>

              {/* Protected Routes for specific roles */}
              <Route element={<ProtectedRoute requiredRoles={["guard"]} />}>
                <Route path="/guard" element={<PageWrapper title="Guard Dashboard"><GuardDashboard /></PageWrapper>} />
                <Route path="/guard/report-incident" element={<PageWrapper title="Report Incident"><GuardIncidentReport /></PageWrapper>} />
                <Route path="/guard/shift-schedule" element={<PageWrapper title="My Shift Schedule"><GuardShiftSchedule /></PageWrapper>} />
                <Route path="/guard/submit-timesheet" element={<PageWrapper title="Submit Timesheet"><GuardTimesheetSubmission /></PageWrapper>} />
                <Route path="/guard/timesheets" element={<PageWrapper title="My Timesheets"><GuardTimesheetOverview /></PageWrapper>} />
                <Route path="/guard/incidents" element={<PageWrapper title="My Incidents"><GuardIncidentOverview /></PageWrapper>} />
                <Route path="/guard/communications" element={<PageWrapper title="My Communications"><GuardCommunicationsOverview /></PageWrapper>} />
                <Route path="/guard/my-tasks" element={<PageWrapper title="My Tasks"><GuardMyTasks /></PageWrapper>} />
                <Route path="/guard/panic-alerts" element={<PageWrapper title="My Panic Alerts"><GuardPanicAlertsOverview /></PageWrapper>} />
                <Route path="/guard/incident-insights" element={<PageWrapper title="Incident Insights"><GuardIncidentInsights /></PageWrapper>} />
                <Route path="/guard/support-chat" element={<PageWrapper title="Support Chat"><GuardSupportChat /></PageWrapper>} />
              </Route>

              <Route element={<ProtectedRoute requiredRoles={["client"]} />}>
                <Route path="/client" element={<PageWrapper title="Client Dashboard"><ClientDashboard /></PageWrapper>} />
                <Route path="/client/incidents-comms" element={<PageWrapper title="Security Overview"><ClientIncidentsAndComms /></PageWrapper>} />
                <Route path="/client/report-incident" element={<PageWrapper title="Report Incident"><ClientIncidentReport /></PageWrapper>} />
                <Route path="/client/submit-inquiry" element={<PageWrapper title="Submit Inquiry"><ClientSubmitInquiry /></PageWrapper>} />
                <Route path="/client/my-inquiries" element={<PageWrapper title="My Inquiries"><ClientInquiryOverview /></PageWrapper>} />
                <Route path="/client/guard-locations" element={<PageWrapper title="Guard Locations"><ClientGuardLocations /></PageWrapper>} />
                <Route path="/client/reports" element={<PageWrapper title="Client Reports"><ClientReports /></PageWrapper>} />
                <Route path="/client/invoices" element={<PageWrapper title="My Invoices"><ClientInvoicesPage /></PageWrapper>} />
                <Route path="/client/subscriptions" element={<PageWrapper title="My Subscriptions"><ClientSubscriptionsPage /></PageWrapper>} />
              </Route>

              <Route element={<ProtectedRoute requiredRoles={["field_officer"]} />}>
                <Route path="/field-officer" element={<PageWrapper title="Field Officer Dashboard"><FieldOfficerDashboard /></PageWrapper>} />
                <Route path="/field-officer/user-management" element={<PageWrapper title="User Management"><FieldOfficerUserManagement /></PageWrapper>} />
                <Route path="/field-officer/reports" element={<PageWrapper title="Reports & Analytics"><FieldOfficerReports /></PageWrapper>} />
                <Route path="/field-officer/timesheets" element={<PageWrapper title="Timesheet Overview"><FieldOfficerTimesheets /></PageWrapper>} />
                <Route path="/field-officer/incidents" element={<PageWrapper title="Incident Overview"><FieldOfficerIncidentOverview /></PageWrapper>} />
                <Route path="/field-officer/create-communication" element={<PageWrapper title="Create Communication"><FieldOfficerCreateCommunication /></PageWrapper>} />
                <Route path="/field-officer/schedule-communication" element={<PageWrapper title="Schedule Communication"><FieldOfficerScheduleCommunication /></PageWrapper>} />
                <Route path="/field-officer/shift-scheduling" element={<PageWrapper title="Shift Scheduling"><FieldOfficerShiftScheduling /></PageWrapper>} />
                <Route path="/field-officer/shift-schedule-overview" element={<PageWrapper title="Shift Schedule Overview"><FieldOfficerShiftScheduleOverview /></PageWrapper>} />
                <Route path="/field-officer/communications-overview" element={<PageWrapper title="Communications Overview"><FieldOfficerCommunicationsOverview /></PageWrapper>} />
                <Route path="/field-officer/client-inquiries" element={<PageWrapper title="Client Inquiries"><FieldOfficerClientInquiries /></PageWrapper>} />
                <Route path="/field-officer/public-inquiries" element={<PageWrapper title="Public Inquiries"><FieldOfficerPublicInquiries /></PageWrapper>} />
                <Route path="/field-officer/panic-alerts" element={<PageWrapper title="Panic Alerts"><FieldOfficerPanicAlerts /></PageWrapper>} />
                <Route path="/field-officer/create-task" element={<PageWrapper title="Create Task"><FieldOfficerCreateTask /></PageWrapper>} />
                <Route path="/field-officer/tasks-overview" element={<PageWrapper title="Tasks Overview"><FieldOfficerTasksOverview /></PageWrapper>} />
                <Route path="/field-officer/guard-locations" element={<PageWrapper title="Guard Locations"><FieldOfficerGuardLocations /></PageWrapper>} />
                <Route path="/field-officer/support-chat-overview" element={<PageWrapper title="Support Chat Overview"><FieldOfficerSupportChatOverview /></PageWrapper>} />
                <Route path="/field-officer/predictive-risk" element={<PageWrapper title="Predictive Risk"><FieldOfficerPredictiveRisk /></PageWrapper>} />
                <Route path="/field-officer/manage-services" element={<PageWrapper title="Manage Services"><FieldOfficerManageServices /></PageWrapper>} />
                <Route path="/field-officer/create-invoice" element={<PageWrapper title="Create Invoice"><FieldOfficerCreateInvoice /></PageWrapper>} />
                <Route path="/field-officer/initiate-payout" element={<PageWrapper title="Initiate Payout"><FieldOfficerInitiatePayout /></PageWrapper>} />
                <Route path="/field-officer/salary-payments-overview" element={<PageWrapper title="Salary Payments"><FieldOfficerSalaryPaymentsOverview /></PageWrapper>} />
                <Route path="/field-officer/invite-user" element={<PageWrapper title="Invite User"><FieldOfficerInviteUser /></PageWrapper>} />
                <Route path="/field-officer/custom-reports" element={<PageWrapper title="Custom Reports"><FieldOfficerCustomReports /></PageWrapper>} />
              </Route>

              {/* New Protected Route for Company Admin */}
              <Route element={<ProtectedRoute requiredRoles={["company_admin"]} />}>
                <Route path="/admin" element={<PageWrapper title="Admin Dashboard"><AdminDashboard /></PageWrapper>} />
                <Route path="/admin/company-reports" element={<PageWrapper title="Company Reports"><AdminCompanyReports /></PageWrapper>} />
                <Route path="/admin/system-settings" element={<PageWrapper title="System Settings"><AdminSystemSettings /></PageWrapper>} />
                <Route path="/admin/organization-profile" element={<PageWrapper title="Organization Profile"><AdminOrganizationProfile /></PageWrapper>} />
                <Route path="/admin/invite-user" element={<PageWrapper title="Invite User"><FieldOfficerInviteUser /></PageWrapper>} />
                <Route path="/admin/license-key-management" element={<PageWrapper title="License Key Management"><AdminLicenseKeyManagement /></PageWrapper>} />
              </Route>

              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Layout>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;