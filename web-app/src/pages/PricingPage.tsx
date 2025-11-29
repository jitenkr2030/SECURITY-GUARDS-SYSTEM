"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, DollarSign, XCircle } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/context/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useNavigate } from "react-router-dom";
import { format, isPast } from "date-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"; // Import Select components

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string | null;
  price: number;
  currency: string;
  features: string[];
  billing_cycle: string;
  created_at: string;
  stripe_price_id: string | null; // Added
}

interface FullCodeLicensePlan {
  name: string;
  description: string;
  price: number;
  currency: string;
  features: string[];
  type: "one-time";
}

const INR_TO_USD_RATE = 0.012; // Approximate conversion rate: 1 INR = 0.012 USD (1 USD = ~83.5 INR)
const INR_TO_EUR_RATE = 0.011; // Approximate conversion rate: 1 INR = 0.011 EUR (1 EUR = ~90 INR)

const fullCodeLicensePlan: FullCodeLicensePlan = {
  name: "Full Code License (One-Time)",
  description: "Deploy on your own server/cloud with full data ownership.",
  price: 150000.00, // Average price
  currency: "INR",
  features: [
    "Deployed on your own server/cloud",
    "You own and host your data",
    "All core features",
    "AI-Powered Insights",
    "Fully customizable (Custom Domain & Branding)",
    "Real-time Location Tracking",
    "Shift Scheduling, Timesheets, Tasks",
    "Incident Reporting & Panic Alerts",
    "Messaging & Support Chat",
    "Reports & Analytics",
    "Invoicing + Payout Module",
    "Mobile App Access (iOS/Android)",
    "3-month basic technical support included",
    "Unlimited Guards/Clients"
  ],
  type: "one-time",
};

const faqs = [
  {
    question: "Can I upgrade from SaaS to Full License?",
    answer: "Yes, you can upgrade from our SaaS plan to the Full Code License at any time. The amount paid for your current SaaS subscription may be credited towards the Full Code License purchase. Please contact our sales team for a personalized quote and transition plan."
  },
  {
    question: "What's the refund policy?",
    answer: "For SaaS plans, we offer a 14-day money-back guarantee. If you're not satisfied within the first 14 days, you can request a full refund. For the Full Code License, due to the nature of software licensing, refunds are generally not provided after the license key has been issued, except in cases of documented software defects that cannot be resolved."
  },
  {
    question: "How secure is my data?",
    answer: "Your data security is our top priority. For SaaS, we use industry-standard encryption, regular security audits, and robust access controls. For the Full Code License, data security is managed by your own infrastructure, giving you full control over your data environment."
  },
  {
    question: "Is there a mobile app?",
    answer: "Yes, both our SaaS plan and Full Code License include access to our dedicated mobile applications for iOS and Android, ensuring your team can manage operations on the go."
  }
];

const PricingPage: React.FC = () => {
  const { user, loading: authLoading, profile, hasPremiumAccess, isTrial } = useAuth();
  const [saasPlans, setSaasPlans] = useState<SubscriptionPlan[]>([]); // Changed to array for multiple plans
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [subscribingPlanId, setSubscribingPlanId] = useState<string | null>(null);
  const [displayCurrency, setDisplayCurrency] = useState<'INR' | 'USD' | 'EUR'>('INR'); // State for display currency toggle
  const [selectedPaymentGateway, setSelectedPaymentGateway] = useState<'cashfree' | 'stripe' | 'paypal'>('stripe'); // Added 'paypal'
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSubscriptionPlans = async () => {
      setLoadingPlans(true);
      const { data, error } = await supabase
        .from("subscription_plans")
        .select("*")
        .in("name", ["SaaS Plan (Annual)", "SaaS Plan (Annual) - USD", "SaaS Plan (Annual) - EUR"]) // Fetch all relevant plans
        .order("currency", { ascending: true }); // Order to ensure consistent display

      if (error) {
        toast.error("Failed to load SaaS pricing plans: " + error.message);
        console.error("Error fetching SaaS subscription plans:", error);
        setSaasPlans([]);
      } else {
        const plans = (data as SubscriptionPlan[]).map(plan => {
          if (!plan.features.includes("Mobile App Access (iOS/Android)")) {
            plan.features.push("Mobile App Access (iOS/Android)");
          }
          return plan;
        });
        setSaasPlans(plans);
      }
      setLoadingPlans(false);
    };

    fetchSubscriptionPlans();

    // Set up real-time subscription for subscription_plans
    const channel = supabase
      .channel('subscription_plans_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'subscription_plans', filter: 'name.in.("SaaS Plan (Annual)", "SaaS Plan (Annual) - USD", "SaaS Plan (Annual) - EUR")' },
        () => {
          fetchSubscriptionPlans();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const getCurrencySymbol = (currencyCode: string) => {
    switch (currencyCode) {
      case 'INR': return '₹';
      case 'USD': return '$';
      case 'EUR': return '€';
      default: return currencyCode;
    }
  };

  const handleStartTrial = async () => {
    if (!user) {
      toast.error("You must be logged in to start a trial.");
      return;
    }
    if (!profile?.organization_id) {
      toast.error("Your profile is not associated with an organization. Please contact support.");
      return;
    }

    setSubscribingPlanId("trial"); // Use a dummy ID for trial loading state

    try {
      // Update the organization's plan_type to 'trial' and set trial_ends_at
      const { error } = await supabase
        .from("organizations")
        .update({
          plan_type: "trial",
          trial_ends_at: format(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), "yyyy-MM-dd'T'HH:mm:ss.SSSxxx"), // 7 days from now
        })
        .eq("id", profile.organization_id);

      if (error) {
        toast.error("Failed to start trial: " + error.message);
        console.error("Trial start error:", error);
      } else {
        toast.success("Your 7-day free trial has started!");
        navigate(profile.role === 'company_admin' ? '/admin' : '/profile'); // Redirect to dashboard or profile
      }
    } catch (error: any) {
      toast.error("An unexpected error occurred: " + error.message);
      console.error("Unexpected trial start error:", error);
    } finally {
      setSubscribingPlanId(null);
    }
  };

  const handleSubscribe = async (plan: SubscriptionPlan) => {
    if (!user) {
      toast.error("You must be logged in to subscribe to a plan.");
      return;
    }
    if (!user.email) {
      toast.error("Your email is required for subscription. Please ensure your profile is complete.");
      return;
    }
    if (!profile?.organization_id) {
      toast.error("Your profile is not associated with an organization. Please contact support.");
      return;
    }

    setSubscribingPlanId(plan.id);

    try {
      if (selectedPaymentGateway === 'cashfree') {
        // Cashfree is primarily INR focused. If the plan is not INR, disable Cashfree.
        if (plan.currency !== 'INR') {
          toast.error("Cashfree currently only supports INR for subscriptions. Please select Stripe or PayPal.");
          setSubscribingPlanId(null);
          return;
        }
        const cashfreeSubscriptionWebhookUrl = `https://epmasrlfojryxdjbmxnp.supabase.co/functions/v1/cashfree-subscription-webhook`;

        const { data, error } = await supabase.functions.invoke('create-cashfree-subscription', {
          body: {
            planId: plan.id,
            userId: user.id,
            customerEmail: user.email,
            customerPhone: user.phone || '9999999999',
            customerName: `${user.user_metadata.first_name || ''} ${user.user_metadata.last_name || ''}`.trim() || 'Customer',
            notifyUrl: cashfreeSubscriptionWebhookUrl,
          },
        });

        if (error) {
          toast.error("Failed to initiate Cashfree subscription: " + error.message);
          console.error("Cashfree subscription creation error:", error);
          return;
        }

        if (data && data.payment_link) {
          // Record the payment attempt in your database with 'pending' status
          const { error: subscriptionInsertError } = await supabase.from("subscriptions").insert({
            organization_id: profile.organization_id,
            gateway_subscription_id: data.subscription_id,
            payment_gateway: 'cashfree',
            plan_name: plan.name,
            amount: plan.price,
            currency: plan.currency,
            status: 'pending',
            billing_cycle: plan.billing_cycle,
            start_date: new Date().toISOString(),
          });

          if (subscriptionInsertError) {
            console.error("Failed to record Cashfree subscription attempt locally:", subscriptionInsertError.message);
            toast.warning("Payment initiated, but failed to record locally. Please contact support if payment status is not updated.");
          } else {
            toast.success("Redirecting to Cashfree subscription payment gateway...");
          }
          
          window.location.href = data.payment_link;
        } else {
          toast.error("Cashfree subscription payment link not received.");
        }
      } else if (selectedPaymentGateway === 'stripe') {
        if (!plan.stripe_price_id) {
          toast.error("Stripe Price ID is not configured for this plan. Please choose another payment method or contact support.");
          return;
        }

        const { data, error } = await supabase.functions.invoke('create-stripe-checkout-session', {
          body: {
            planId: plan.id,
            organizationId: profile.organization_id,
            customerEmail: user.email,
            customerName: `${user.user_metadata.first_name || ''} ${user.user_metadata.last_name || ''}`.trim() || 'Customer',
          },
        });

        if (error) {
          toast.error("Failed to initiate Stripe subscription: " + error.message);
          console.error("Stripe checkout session creation error:", error);
          return;
        }

        if (data && data.checkout_session_url) {
          // Record the payment attempt in your database with 'pending' status
          // The actual subscription status will be updated by the Stripe webhook
          const { error: subscriptionInsertError } = await supabase.from("subscriptions").insert({
            organization_id: profile.organization_id,
            // Stripe subscription ID will be set by webhook after successful payment
            gateway_subscription_id: null, 
            payment_gateway: 'stripe',
            plan_name: plan.name,
            amount: plan.price,
            currency: plan.currency,
            status: 'pending', // Initial status, will be updated by webhook
            billing_cycle: plan.billing_cycle,
            start_date: new Date().toISOString(),
          });

          if (subscriptionInsertError) {
            console.error("Failed to record Stripe subscription attempt locally:", subscriptionInsertError.message);
            toast.warning("Payment initiated, but failed to record locally. Please contact support if payment status is not updated.");
          } else {
            toast.success("Redirecting to Stripe checkout...");
          }

          window.location.href = data.checkout_session_url;
        } else {
          toast.error("Stripe checkout session URL not received.");
        }
      } else if (selectedPaymentGateway === 'paypal') {
        const { data, error } = await supabase.functions.invoke('create-paypal-subscription', {
          body: {
            planId: plan.id,
            organizationId: profile.organization_id,
            customerEmail: user.email,
            customerName: `${user.user_metadata.first_name || ''} ${user.user_metadata.last_name || ''}`.trim() || 'Customer',
            siteUrl: window.location.origin, // Pass current site URL for return/cancel
          },
        });

        if (error) {
          toast.error("Failed to initiate PayPal subscription: " + error.message);
          console.error("PayPal subscription creation error:", error);
          return;
        }

        if (data && data.approval_url) {
          // Record the payment attempt in your database with 'pending' status
          // The actual subscription status will be updated by the PayPal webhook
          const { error: subscriptionInsertError } = await supabase.from("subscriptions").insert({
            organization_id: profile.organization_id,
            gateway_subscription_id: data.paypal_subscription_id, // Store PayPal's subscription ID
            payment_gateway: 'paypal',
            plan_name: plan.name,
            amount: plan.price,
            currency: plan.currency,
            status: 'pending', // Initial status, will be updated by webhook
            billing_cycle: plan.billing_cycle,
            start_date: new Date().toISOString(),
          });

          if (subscriptionInsertError) {
            console.error("Failed to record PayPal subscription attempt locally:", subscriptionInsertError.message);
            toast.warning("Payment initiated, but failed to record locally. Please contact support if payment status is not updated.");
          } else {
            toast.success("Redirecting to PayPal for approval...");
          }

          window.location.href = data.approval_url;
        } else {
          toast.error("PayPal approval URL not received.");
        }
      }
    } catch (error: any) {
      toast.error("An unexpected error occurred: " + error.message);
      console.error("Unexpected subscription initiation error:", error);
    } finally {
      setSubscribingPlanId(null);
    }
  };

  const handleFullCodeLicenseInquiry = () => {
    navigate("/contact-us?subject=Full Code License Inquiry&message=I am interested in the Full Code License for GuardsManagementApp. Please provide more details and schedule a consultation.");
  };

  const isSubscribed = hasPremiumAccess && !isTrial;
  const isTrialActive = isTrial;
  const isTrialExpired = profile?.organizations?.plan_type === 'trial' && profile?.organizations?.trial_ends_at && isPast(new Date(profile.organizations.trial_ends_at));

  const saasPlanINR = saasPlans.find(p => p.currency === 'INR');
  const saasPlanUSD = saasPlans.find(p => p.currency === 'USD');
  const saasPlanEUR = saasPlans.find(p => p.currency === 'EUR');

  const currentSaasPlan = displayCurrency === 'INR' ? saasPlanINR : (displayCurrency === 'USD' ? saasPlanUSD : saasPlanEUR);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-center">Our Pricing Plans</h1>
      <p className="text-muted-foreground text-center max-w-2xl mx-auto">
        Choose the plan that best fits your security needs.
      </p>

      <p className="text-center text-lg font-semibold text-primary dark:text-primary-foreground mt-8">
        Manage 100+ guards, incidents, shifts, payments & reports — in one secure platform, for less than {getCurrencySymbol(displayCurrency)}
        {(displayCurrency === 'INR' ? 275 : (displayCurrency === 'USD' ? 275 * INR_TO_USD_RATE : 275 * INR_TO_EUR_RATE)).toFixed(2)}/day.
      </p>

      <div className="flex justify-center gap-2 mb-8">
        <Button
          variant={displayCurrency === 'INR' ? 'default' : 'outline'}
          onClick={() => setDisplayCurrency('INR')}
        >
          ₹ INR
        </Button>
        <Button
          variant={displayCurrency === 'USD' ? 'default' : 'outline'}
          onClick={() => setDisplayCurrency('USD')}
        >
          $ USD
        </Button>
        <Button
          variant={displayCurrency === 'EUR' ? 'default' : 'outline'}
          onClick={() => setDisplayCurrency('EUR')}
        >
          € EUR
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* SaaS Plan Card (Dynamic based on selected currency) */}
        {loadingPlans ? (
          <Card className="flex flex-col justify-between p-6 shadow-lg">
            <CardHeader className="pb-4 text-center">
              <CardTitle className="text-2xl font-bold">Loading Plan...</CardTitle>
              <CardDescription className="mt-2 text-lg">
                <span className="text-3xl font-extrabold">Loading...</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow flex flex-col">
              <p className="text-center text-muted-foreground">Fetching plan details...</p>
              <Button className="w-full mt-6" disabled>Loading...</Button>
            </CardContent>
          </Card>
        ) : currentSaasPlan ? (
          <Card key={currentSaasPlan.id} className="flex flex-col justify-between p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
            <CardHeader className="pb-4 text-center">
              <CardTitle className="text-2xl font-bold">{currentSaasPlan.name}</CardTitle>
              <CardDescription className="mt-2 text-lg">
                <span className="text-3xl font-extrabold">
                  {getCurrencySymbol(currentSaasPlan.currency)}
                  {currentSaasPlan.price.toFixed(2)}
                </span> / {currentSaasPlan.billing_cycle}
              </CardDescription>
              <p className="text-sm text-muted-foreground mt-1">{currentSaasPlan.description}</p>
            </CardHeader>
            <CardContent className="flex-grow flex flex-col">
              <ul className="space-y-2 text-left flex-grow">
                {currentSaasPlan.features.map((feature, index) => (
                  <li key={index} className="flex items-center text-sm">
                    <CheckCircle className="mr-2 h-4 w-4 text-green-500 flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              {user && profile?.organization_id && profile.role === 'company_admin' ? (
                <>
                  {isTrialActive ? (
                    <div className="mt-6 text-center">
                      <Badge variant="default" className="bg-blue-500 hover:bg-blue-500 text-white">
                        Trial Active (Ends: {profile.organizations?.trial_ends_at ? format(new Date(profile.organizations.trial_ends_at), "MMM dd, yyyy") : "N/A"})
                      </Badge>
                      <div className="mt-4">
                        <Select onValueChange={(value: 'cashfree' | 'stripe' | 'paypal') => setSelectedPaymentGateway(value)} value={selectedPaymentGateway}>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select Payment Gateway" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="cashfree" disabled={currentSaasPlan.currency !== 'INR'}>Cashfree (INR Only)</SelectItem>
                            <SelectItem value="stripe">Stripe</SelectItem>
                            <SelectItem value="paypal">PayPal</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button
                        className="w-full mt-4"
                        onClick={() => handleSubscribe(currentSaasPlan)}
                        disabled={subscribingPlanId === currentSaasPlan.id || (selectedPaymentGateway === 'cashfree' && currentSaasPlan.currency !== 'INR')}
                      >
                        {subscribingPlanId === currentSaasPlan.id ? "Redirecting..." : "Subscribe Now"}
                      </Button>
                    </div>
                  ) : isSubscribed ? (
                    <div className="mt-6 text-center">
                      <Badge variant="default" className="bg-green-500 hover:bg-green-500 text-white">
                        Subscribed
                      </Badge>
                      <p className="text-sm text-muted-foreground mt-2">You are already subscribed to this plan.</p>
                    </div>
                  ) : isTrialExpired ? (
                    <div className="mt-6 text-center">
                      <Badge variant="destructive">Trial Expired</Badge>
                      <div className="mt-4">
                        <Select onValueChange={(value: 'cashfree' | 'stripe' | 'paypal') => setSelectedPaymentGateway(value)} value={selectedPaymentGateway}>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select Payment Gateway" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="cashfree" disabled={currentSaasPlan.currency !== 'INR'}>Cashfree (INR Only)</SelectItem>
                            <SelectItem value="stripe">Stripe</SelectItem>
                            <SelectItem value="paypal">PayPal</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button
                        className="w-full mt-4"
                        onClick={() => handleSubscribe(currentSaasPlan)}
                        disabled={subscribingPlanId === currentSaasPlan.id || (selectedPaymentGateway === 'cashfree' && currentSaasPlan.currency !== 'INR')}
                      >
                        {subscribingPlanId === currentSaasPlan.id ? "Redirecting..." : "Subscribe Now"}
                      </Button>
                    </div>
                  ) : (
                    <Button
                      className="w-full mt-6"
                      onClick={handleStartTrial}
                      disabled={subscribingPlanId === "trial"}
                    >
                      {subscribingPlanId === "trial" ? "Starting Trial..." : "Start 7-Day Free Trial"}
                    </Button>
                  )}
                </>
              ) : (
                <Button
                  className="w-full mt-6"
                  onClick={() => navigate("/login")}
                >
                  Login to Start Trial
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card className="flex flex-col justify-between p-6 shadow-lg">
            <CardHeader className="pb-4 text-center">
              <CardTitle className="text-2xl font-bold">SaaS Plan Unavailable</CardTitle>
              <CardDescription className="mt-2 text-lg">
                <span className="text-3xl font-extrabold">N/A</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow flex flex-col">
              <p className="text-center text-muted-foreground">Could not load SaaS plan details for {displayCurrency}. Please try again later.</p>
              <Button className="w-full mt-6" disabled>Not Available</Button>
            </CardContent>
          </Card>
        )}

        {/* Full Code License Plan Card */}
        <Card className="flex flex-col justify-between p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 border-2 border-blue-500">
          <CardHeader className="pb-4 text-center">
            <CardTitle className="text-2xl font-bold">{fullCodeLicensePlan.name}</CardTitle>
            <CardDescription className="mt-2 text-lg">
              <span className="text-3xl font-extrabold">{getCurrencySymbol(fullCodeLicensePlan.currency)}{fullCodeLicensePlan.price.toFixed(2)}</span> (One-Time)
            </CardDescription>
            <p className="text-sm text-muted-foreground mt-1">{fullCodeLicensePlan.description}</p>
          </CardHeader>
          <CardContent className="flex-grow flex flex-col">
            <ul className="space-y-2 text-left flex-grow">
              {fullCodeLicensePlan.features.map((feature, index) => (
                <li key={index} className="flex items-center text-sm">
                  <CheckCircle className="mr-2 h-4 w-4 text-green-500 flex-shrink-0" />
                  {feature}
                </li>
              ))}
            </ul>
            <Button
              className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white"
              onClick={handleFullCodeLicenseInquiry}
            >
              Schedule Free Consultation
            </Button>
          </CardContent>
        </Card>
      </div>

      <p className="text-center text-sm text-muted-foreground mt-4">
        * Prices are exclusive of applicable taxes (e.g., GST).
      </p>

      <div className="text-center mt-8">
        <h2 className="text-2xl font-bold mb-4">Trusted By</h2>
        <div className="flex flex-wrap justify-center items-center gap-8 grayscale opacity-75">
          <span className="text-xl font-bold text-gray-400">Client A</span>
          <span className="text-xl font-bold text-gray-400">Security Co.</span>
          <span className="text-xl font-bold text-gray-400">Global Guard</span>
          <span className="text-xl font-bold text-gray-400">SafeCorp</span>
        </div>
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-bold text-center mb-6">Frequently Asked Questions</h2>
        <Accordion type="single" collapsible className="w-full max-w-3xl mx-auto">
          {faqs.map((faq, index) => (
            <AccordionItem key={index} value={`item-${index}`}>
              <AccordionTrigger className="text-left">{faq.question}</AccordionTrigger>
              <AccordionContent>
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>

      <div className="text-center mt-8">
        <h2 className="text-2xl font-bold mb-4">Special Offers</h2>
        <div className="flex flex-wrap justify-center gap-4">
          <Badge variant="secondary" className="p-3 text-base">
            Early Bird SaaS Clients – Get 20% off for the first year
          </Badge>
          <Badge variant="secondary" className="p-3 text-base">
            Agencies with 100+ Guards – Eligible for custom pricing and mobile app bundle
          </Badge>
          <Badge variant="secondary" className="p-3 text-base">
            Sales Partners – Earn ₹10,000+ per client referred or closed
          </Badge>
        </div>
      </div>
    </div>
  );
};

export default PricingPage;