import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Home, Shield, Users, MapPin, AlertCircle, MessageSquareText, UserCog, CalendarDays, BarChart2, LogOut, Clock, MessageSquarePlus, CalendarPlus, CalendarCheck, User as UserIcon, FileText, MessageCircleQuestion, ListChecks, BellRing, ListTodo, Brain, MessageCircle, TrendingUp, Settings, ReceiptText, Package, DollarSign, Banknote, Tag, Info, Mail, PlayCircle, Building, UserPlus, KeyRound, FileSearch, ShieldQuestion, BookOpen, InfoIcon } from "lucide-react"; // Added InfoIcon
import { supabase } from "@/lib/supabaseClient";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export function MobileSidebar() {
  const { session, loading, profile } = useAuth();
  const { t } = useTranslation();
  console.log("MobileSidebar: Render - loading:", loading, "session:", !!session, "profile:", profile);

  const handleLogout = async () => {
    console.log("Attempting to log out...");
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Logout failed:", error);
      toast.error("Logout failed: " + error.message);
    } else {
      console.log("Logout successful, expecting AuthContext to handle redirect.");
      toast.success("Logged out successfully!");
    }
  };

  if (loading) {
    console.log("MobileSidebar: Rendering loading state.");
    return (
      <Button variant="ghost" size="icon" className="md:hidden">
        <Menu className="h-6 w-6" />
      </Button>
    );
  }

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-6 w-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="p-0 w-64">
        <div className="space-y-4 py-4">
          <div className="px-3 py-2">
            <div className="mb-2 px-4 flex items-center">
              <h2 className="text-lg font-semibold tracking-tight">
                {t('layout.app_name')}
              </h2>
            </div>
            <p className="px-4 text-xs text-muted-foreground mb-4">{t('layout.app_tagline')}</p>
            <div className="space-y-1">
              {session ? (
                <>
                  <Button variant="ghost" className="w-full justify-start" asChild>
                    <Link to="/profile">
                      <Avatar className="mr-2 h-6 w-6">
                        <AvatarImage src={profile?.avatar_url || ""} alt={`${profile?.first_name} ${profile?.last_name}'s avatar`} />
                        <AvatarFallback>
                          {profile?.first_name ? profile.first_name.charAt(0) : ''}
                          {profile?.last_name ? profile.last_name.charAt(0) : ''}
                        </AvatarFallback>
                      </Avatar>
                      {t('layout.my_profile')}
                    </Link>
                  </Button>

                  {!profile && (
                    <div className="px-4 py-2 text-sm text-yellow-600 dark:text-yellow-400">
                      {t('layout.complete_profile_warning')}
                    </div>
                  )}

                  {profile?.role === "company_admin" && (
                    <>
                      <h3 className="mt-4 mb-2 px-4 text-sm font-semibold tracking-tight">
                        {t('layout.admin_tools')}
                      </h3>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/admin">
                          <Settings className="mr-2 h-4 w-4" />
                          {t('layout.admin_dashboard')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/admin/organization-profile">
                          <Building className="mr-2 h-4 w-4" />
                          {t('layout.organization_profile')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/admin/company-reports">
                          <BarChart2 className="mr-2 h-4 w-4" />
                          {t('layout.company_reports')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/admin/system-settings">
                          <Settings className="mr-2 h-4 w-4" />
                          {t('layout.system_settings')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/admin/license-key-management">
                          <KeyRound className="mr-2 h-4 w-4" />
                          {t('layout.license_key')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/admin/invite-user">
                          <UserPlus className="mr-2 h-4 w-4" />
                          {t('layout.invite_user')}
                        </Link>
                      </Button>
                    </>
                  )}

                  {profile?.role === "guard" && (
                    <>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/guard">
                          <Home className="mr-2 h-4 w-4" />
                          {t('layout.guard_dashboard')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/guard/report-incident">
                          <AlertCircle className="mr-2 h-4 w-4" />
                          {t('layout.report_incident')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/guard/shift-schedule">
                          <CalendarDays className="mr-2 h-4 w-4" />
                          {t('layout.my_schedule')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/guard/submit-timesheet">
                          <Clock className="mr-2 h-4 w-4" />
                          {t('layout.submit_timesheet')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/guard/timesheets">
                          <FileText className="mr-2 h-4 w-4" />
                          {t('layout.my_timesheets')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/guard/incidents">
                          <AlertCircle className="mr-2 h-4 w-4" />
                          {t('layout.my_incidents')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/guard/communications">
                          <MessageSquareText className="mr-2 h-4 w-4" />
                          {t('layout.my_communications')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/guard/my-tasks">
                          <ListTodo className="mr-2 h-4 w-4" />
                          {t('layout.my_tasks')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/guard/panic-alerts">
                          <BellRing className="mr-2 h-4 w-4" />
                          {t('layout.my_panic_alerts')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/guard/incident-insights">
                          <Brain className="mr-2 h-4 w-4" />
                          {t('layout.incident_insights')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/guard/support-chat">
                          <MessageCircle className="mr-2 h-4 w-4" />
                          {t('layout.support_chat')}
                        </Link>
                      </Button>
                    </>
                  )}
                  {profile?.role === "client" && (
                    <>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/client">
                          <Users className="mr-2 h-4 w-4" />
                          {t('layout.client_dashboard')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/client/report-incident">
                          <AlertCircle className="mr-2 h-4 w-4" />
                          {t('layout.report_incident')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/client/submit-inquiry">
                          <MessageCircleQuestion className="mr-2 h-4 w-4" />
                          {t('layout.submit_inquiry')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/client/my-inquiries">
                          <ListChecks className="mr-2 h-4 w-4" />
                          {t('layout.my_inquiries')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/client/incidents-comms">
                          <MessageSquareText className="mr-2 h-4 w-4" />
                          {t('layout.incidents_comms')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/client/guard-locations">
                          <MapPin className="mr-2 h-4 w-4" />
                          {t('layout.guard_locations')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/client/reports">
                          <BarChart2 className="mr-2 h-4 w-4" />
                          {t('layout.reports_analytics')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/client/invoices">
                          <ReceiptText className="mr-2 h-4 w-4" />
                          {t('layout.my_invoices')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/client/subscriptions">
                          <DollarSign className="mr-2 h-4 w-4" />
                          {t('layout.my_subscriptions')}
                        </Link>
                      </Button>
                    </>
                  )}
                  {profile?.role === "field_officer" && (
                    <>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/field-officer">
                          <MapPin className="mr-2 h-4 w-4" />
                          {t('layout.field_officer_dashboard')}
                        </Link>
                      </Button>
                      <h3 className="mt-4 mb-2 px-4 text-sm font-semibold tracking-tight">
                        {t('layout.operations')}
                      </h3>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/field-officer/shift-scheduling">
                          <CalendarPlus className="mr-2 h-4 w-4" />
                          {t('layout.schedule_shift')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/field-officer/shift-schedule-overview">
                          <CalendarCheck className="mr-2 h-4 w-4" />
                          {t('layout.shift_overview')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/field-officer/create-communication">
                          <MessageSquarePlus className="mr-2 h-4 w-4" />
                          {t('layout.create_communication')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/field-officer/schedule-communication">
                          <CalendarPlus className="mr-2 h-4 w-4" />
                          {t('layout.schedule_communication')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/field-officer/communications-overview">
                          <MessageSquareText className="mr-2 h-4 w-4" />
                          {t('layout.communications_overview')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/field-officer/incidents">
                          <AlertCircle className="mr-2 h-4 w-4" />
                          {t('layout.incident_overview')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/field-officer/panic-alerts">
                          <BellRing className="mr-2 h-4 w-4" />
                          {t('layout.panic_alerts')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/field-officer/create-task">
                          <ListTodo className="mr-2 h-4 w-4" />
                          {t('layout.create_task')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/field-officer/tasks-overview">
                          <ListChecks className="mr-2 h-4 w-4" />
                          {t('layout.tasks_overview')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/field-officer/guard-locations">
                          <MapPin className="mr-2 h-4 w-4" />
                          {t('layout.guard_locations')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/field-officer/support-chat-overview">
                          <MessageCircle className="mr-2 h-4 w-4" />
                          {t('layout.support_chats')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/field-officer/invite-user">
                          <UserPlus className="mr-2 h-4 w-4" />
                          {t('layout.invite_user')}
                        </Link>
                      </Button>

                      <h3 className="mt-4 mb-2 px-4 text-sm font-semibold tracking-tight">
                        {t('layout.management_analytics')}
                      </h3>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/field-officer/user-management">
                          <UserCog className="mr-2 h-4 w-4" />
                          {t('layout.user_management')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/field-officer/timesheets">
                          <Clock className="mr-2 h-4 w-4" />
                          {t('layout.timesheet_overview')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/field-officer/client-inquiries">
                          <MessageCircleQuestion className="mr-2 h-4 w-4" />
                          {t('layout.client_inquiries')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/field-officer/public-inquiries">
                          <Mail className="mr-2 h-4 w-4" />
                          {t('layout.public_inquiries')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/field-officer/reports">
                          <BarChart2 className="mr-2 h-4 w-4" />
                          {t('layout.reports')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/field-officer/custom-reports">
                          <FileSearch className="mr-2 h-4 w-4" />
                          {t('layout.custom_reports')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/field-officer/predictive-risk">
                          <TrendingUp className="mr-2 h-4 w-4" />
                          {t('layout.predictive_risk')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/field-officer/manage-services">
                          <Package className="mr-2 h-4 w-4" />
                          {t('layout.manage_services')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/field-officer/create-invoice">
                          <DollarSign className="mr-2 h-4 w-4" />
                          {t('layout.create_invoice')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/field-officer/initiate-payout">
                          <Banknote className="mr-2 h-4 w-4" />
                          {t('layout.initiate_payout')}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link to="/field-officer/salary-payments-overview">
                          <Banknote className="mr-2 h-4 w-4" />
                          {t('layout.salary_payments')}
                        </Link>
                      </Button>
                    </>
                  )}
                  <Button variant="ghost" className="w-full justify-start" onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    {t('layout.logout')}
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="ghost" className="w-full justify-start" asChild>
                    <Link to="/login">
                      <LogOut className="mr-2 h-4 w-4 rotate-180" />
                      {t('layout.login')}
                    </Link>
                  </Button>
                  <Button variant="ghost" className="w-full justify-start" asChild>
                    <Link to="/signup">
                      <UserCog className="mr-2 h-4 w-4" />
                      {t('layout.signup')}
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </div>
          <div className="px-3 py-2">
            <h2 className="mb-2 px-4 text-lg font-semibold tracking-tight">
              {t('layout.general')}
            </h2>
            <div className="space-y-1">
              <Button variant="ghost" className="w-full justify-start" asChild>
                <Link to="/">
                  <Home className="mr-2 h-4 w-4" />
                  {t('layout.home_link')}
                </Link>
              </Button>
              <Button variant="ghost" className="w-full justify-start" asChild>
                <Link to="/about-us"> {/* New About Us Link */}
                  <InfoIcon className="mr-2 h-4 w-4" />
                  {t('layout.about_us')}
                </Link>
              </Button>
              <Button variant="ghost" className="w-full justify-start" asChild>
                <Link to="/why-choose-us">
                  <Info className="mr-2 h-4 w-4" />
                  {t('layout.why_choose_us')}
                </Link>
              </Button>
              <Button variant="ghost" className="w-full justify-start" asChild>
                <Link to="/contact-us">
                  <Mail className="mr-2 h-4 w-4" />
                  {t('layout.contact_us')}
                </Link>
              </Button>
              <Button variant="ghost" className="w-full justify-start" asChild>
                <Link to="/contact-us">
                  <PlayCircle className="mr-2 h-4 w-4" />
                  {t('layout.book_a_demo')}
                </Link>
              </Button>
              <Button variant="ghost" className="w-full justify-start" asChild>
                <Link to="/privacy-policy">
                  <ShieldQuestion className="mr-2 h-4 w-4" />
                  {t('layout.privacy_policy')}
                </Link>
              </Button>
              <h3 className="mt-4 mb-2 px-4 text-sm font-semibold tracking-tight">
                {t('layout.blog_section')}
              </h3>
              <Button variant="ghost" className="w-full justify-start" asChild>
                <Link to="/blog/benefits-of-guard-management-app">
                  <BookOpen className="mr-2 h-4 w-4" />
                  {t('layout.blog_benefits')}
                </Link>
              </Button>
              <Button variant="ghost" className="w-full justify-start" asChild>
                <Link to="/blog/why-security-agencies-need-realtime-tracking">
                  <BookOpen className="mr-2 h-4 w-4" />
                  {t('layout.blog_realtime_tracking')}
                </Link>
              </Button>
              <Button variant="ghost" className="w-full justify-start" asChild>
                <Link to="/blog/how-to-digitally-manage-security-guard-shifts">
                  <BookOpen className="mr-2 h-4 w-4" />
                  {t('layout.blog_manage_shifts')}
                </Link>
              </Button>
              <Button variant="ghost" className="w-full justify-start" asChild>
                <Link to="/blog/top-5-guard-management-apps"> {/* New Blog Link */}
                  <BookOpen className="mr-2 h-4 w-4" />
                  Top 5 Guard Management Apps
                </Link>
              </Button>
            </div>
          </div>
          <div className="px-3 py-2">
            <h2 className="mb-2 px-4 text-lg font-semibold tracking-tight">
              {t('layout.plans')}
            </h2>
            <div className="space-y-1">
              <Button variant="ghost" className="w-full justify-start" asChild>
                <Link to="/pricing">
                  <Tag className="mr-2 h-4 w-4" />
                  {t('layout.pricing')}
                </Link>
              </Button>
            </div>
          </div>
        </div>
        <div className="px-3 py-2">
          <LanguageSwitcher />
        </div>
      </SheetContent>
    </Sheet>
  );
}