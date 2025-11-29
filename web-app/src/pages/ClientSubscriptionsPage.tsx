import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/context/AuthContext";
import { DollarSign, CalendarDays, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useLocation, useNavigate } from "react-router-dom"; // Import useLocation and useNavigate
import { useDateTimeFormatter } from "@/hooks/use-date-time-formatter"; // Import new hook

interface Subscription {
  id: string;
  organization_id: string;
  gateway_subscription_id: string | null;
  payment_gateway: string | null; // Added
  plan_name: string;
  amount: number;
  currency: string;
  status: string;
  start_date: string | null;
  end_date: string | null;
  billing_cycle: string;
  created_at: string;
  updated_at: string;
}

const ClientSubscriptionsPage: React.FC = () => {
  const { user, profile, loading: authLoading } = useAuth();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation(); // Get location object to access URL parameters
  const navigate = useNavigate(); // Get navigate for clearing URL params
  const { formatDateTime } = useDateTimeFormatter(); // Use the hook

  const fetchSubscription = async () => {
    if (!user || !profile?.organization_id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from("subscriptions")
      .select("*")
      .eq("organization_id", profile.organization_id)
      .order("created_at", { ascending: false })
      .limit(1) // Assuming one active subscription per organization for simplicity
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 means no rows found
      toast.error("Failed to load your subscription: " + error.message);
      console.error("Error fetching client subscription:", error);
      setSubscription(null);
    } else if (data) {
      setSubscription(data as Subscription);
    } else {
      setSubscription(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!authLoading) {
      fetchSubscription();
    }

    // Set up real-time subscription for the client's organization's subscriptions
    const channel = supabase
      .channel(`client_subscriptions_changes:${profile?.organization_id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'subscriptions', filter: `organization_id=eq.${profile?.organization_id}` },
        (payload) => {
          console.log('Subscription change received!', payload);
          fetchSubscription(); // Re-fetch data on any change
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, profile, authLoading]);

  // Handle payment redirect parameters
  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const paymentStatus = queryParams.get('payment_status');
    const paymentGateway = queryParams.get('payment_gateway'); // New: Get payment gateway

    if (paymentStatus) {
      if (paymentStatus === 'success' || paymentStatus === 'SUCCESS') { // Handle both cases
        toast.success("Subscription payment successful! Your plan status will update shortly.");
      } else if (paymentStatus === 'cancelled' || paymentStatus === 'CANCELLED') {
        toast.info("Subscription payment cancelled.");
      } else if (paymentStatus === 'FAILED') { // Cashfree specific failed status
        toast.error("Subscription payment failed. Please try again or contact support.");
      } else {
        toast.info(`Subscription payment status: ${paymentStatus}`);
      }

      // Clear the URL parameters to prevent re-showing toast on refresh
      navigate(location.pathname, { replace: true });
    }
  }, [location.search, navigate]);

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">My Subscription</h1>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl font-semibold">
            <DollarSign className="inline-block mr-2 h-5 w-5 text-green-500" />
            Current Plan Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading subscription details...</p>
          ) : subscription ? (
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium">Plan Name:</p>
                <p className="text-lg font-semibold">{subscription.plan_name}</p>
              </div>
              <div>
                <p className="text-sm font-medium">Amount:</p>
                <p className="text-lg font-semibold">
                  {subscription.currency} {subscription.amount.toFixed(2)} / {subscription.billing_cycle}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Status:</p>
                <Badge className={`capitalize ${
                  subscription.status === 'active' ? 'bg-green-500 hover:bg-green-600' :
                  subscription.status === 'pending' ? 'bg-yellow-500 hover:bg-yellow-600' :
                  'bg-red-500 hover:bg-red-600'
                }`}>
                  {subscription.status}
                </Badge>
              </div>
              {subscription.start_date && (
                <div>
                  <p className="text-sm font-medium">Start Date:</p>
                  <p className="text-base">{formatDateTime(new Date(subscription.start_date), "PPP")}</p>
                </div>
              )}
              {subscription.end_date && (
                <div>
                  <p className="text-sm font-medium">End Date:</p>
                  <p className="text-base">{formatDateTime(new Date(subscription.end_date), "PPP")}</p>
                </div>
              )}
              {subscription.gateway_subscription_id && (
                <div>
                  <p className="text-sm font-medium">Gateway Subscription ID ({subscription.payment_gateway || 'N/A'}):</p>
                  <p className="text-base break-all">{subscription.gateway_subscription_id}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <Info className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg text-muted-foreground">You do not have an active subscription.</p>
              <p className="text-sm text-muted-foreground mt-2">
                Visit the <a href="/pricing" className="text-blue-500 hover:underline">Pricing Page</a> to choose a plan.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Placeholder for managing subscription (e.g., upgrade/downgrade, cancel) */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-semibold">
            Manage Your Subscription
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            This section would allow you to upgrade, downgrade, or cancel your subscription.
            For now, please contact support for any changes to your plan.
          </p>
          <a href="/contact-us" className="text-blue-500 hover:underline mt-4 block">
            Contact Support
          </a>
        </CardContent>
      </Card>
    </div>
  );
};

export default ClientSubscriptionsPage;