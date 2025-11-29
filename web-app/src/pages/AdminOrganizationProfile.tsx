import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/context/AuthContext";
import { Building, Users, DollarSign, CalendarDays } from "lucide-react";
import { useDateTimeFormatter } from "@/hooks/use-date-time-formatter"; // Import new hook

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
  vat_gst_number: string | null;
}

const AdminOrganizationProfile = () => {
  const { user, profile, loading: authLoading } = useAuth();
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editOrgName, setEditOrgName] = useState("");
  const [editVatGstNumber, setEditVatGstNumber] = useState("");
  const [saving, setSaving] = useState(false);
  const { formatDateTime } = useDateTimeFormatter(); // Use the hook

  const fetchOrganization = async () => {
    if (!profile?.organization_id) {
      setLoading(false);
      toast.error("No organization associated with your profile.");
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from("organizations")
      .select("*")
      .eq("id", profile.organization_id)
      .single();

    if (error) {
      toast.error("Failed to load organization data: " + error.message);
      console.error("Error fetching organization:", error);
      setOrganization(null);
    } else {
      setOrganization(data as Organization);
      setEditOrgName(data.name);
      setEditVatGstNumber(data.vat_gst_number || "");
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!authLoading) {
      fetchOrganization();
    }

    const channel = supabase
      .channel('organization_profile_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'organizations', filter: `id=eq.${profile?.organization_id}` },
        (payload) => {
          console.log('Organization change received!', payload);
          fetchOrganization();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile, authLoading]);

  const handleUpdateOrgName = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    if (!organization) {
      toast.error("No organization data to update.");
      setSaving(false);
      return;
    }

    if (!editOrgName.trim()) {
      toast.error("Organization name cannot be empty.");
      setSaving(false);
      return;
    }

    const { error } = await supabase
      .from("organizations")
      .update({ 
        name: editOrgName.trim(),
        vat_gst_number: editVatGstNumber.trim() || null,
      })
      .eq("id", organization.id);

    if (error) {
      toast.error("Failed to update organization name: " + error.message);
      console.error("Organization name update error:", error);
    } else {
      toast.success("Organization details updated successfully!");
      setIsEditing(false);
      fetchOrganization();
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-muted-foreground">Loading organization profile...</p>
      </div>
    );
  }

  if (!organization) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-muted-foreground">Organization data not found or you are not associated with one.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">My Organization Profile</h1>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl font-semibold flex items-center">
            <Building className="mr-2 h-5 w-5 text-blue-500" />
            Organization Details
          </CardTitle>
          <CardDescription>View and manage your company's information.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpdateOrgName} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="orgName">Organization Name</Label>
              <Input
                id="orgName"
                value={editOrgName}
                onChange={(e) => setEditOrgName(e.target.value)}
                disabled={!isEditing}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="vatGstNumber">VAT/GST Number (Optional)</Label>
              <Input
                id="vatGstNumber"
                placeholder="e.g., 27AAAAA0000A1Z5"
                value={editVatGstNumber}
                onChange={(e) => setEditVstGstNumber(e.target.value)}
                disabled={!isEditing}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="planType">Subscription Plan</Label>
              <Input id="planType" value={organization.plan_type} disabled className="capitalize bg-gray-100 dark:bg-gray-800" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="createdAt">Founded On</Label>
              <Input id="createdAt" value={formatDateTime(new Date(organization.created_at), "PPP")} disabled className="bg-gray-100 dark:bg-gray-800" />
            </div>

            {isEditing ? (
              <div className="flex gap-2">
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
                <Button type="button" variant="outline" onClick={() => { setIsEditing(false); setEditOrgName(organization.name); setEditVatGstNumber(organization.vat_gst_number || ""); }}>
                  Cancel
                </Button>
              </div>
            ) : (
              <Button type="button" onClick={() => setIsEditing(true)}>
                Edit Organization Details
              </Button>
            )}
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl font-semibold flex items-center">
            <Users className="mr-2 h-5 w-5 text-purple-500" />
            Current Usage & Limits
          </CardTitle>
          <CardDescription>Overview of your current resource utilization.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between border rounded-md p-3">
              <p className="text-sm font-medium">Active Guards</p>
              <span className="text-lg font-bold">{organization.current_guards_count || 0}</span>
            </div>
            <div className="flex items-center justify-between border rounded-md p-3">
              <p className="text-sm font-medium">Active Clients</p>
              <span className="text-lg font-bold">{organization.current_clients_count || 0}</span>
            </div>
            <div className="flex items-center justify-between border rounded-md p-3">
              <p className="text-sm font-medium">Shifts This Month</p>
              <span className="text-lg font-bold">{organization.current_shifts_this_month || 0}</span>
            </div>
            <div className="flex items-center justify-between border rounded-md p-3">
              <p className="text-sm font-medium">Timesheets This Month</p>
              <span className="text-lg font-bold">{organization.current_timesheets_this_month || 0}</span>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mt-4">
            Last monthly usage reset: {organization.last_monthly_reset_date ? formatDateTime(new Date(organization.last_monthly_reset_date), "PPP") : "N/A"}
          </p>
          <Button variant="outline" asChild>
            <a href="/pricing">
              <DollarSign className="mr-2 h-4 w-4" />
              View Pricing & Upgrade
            </a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminOrganizationProfile;