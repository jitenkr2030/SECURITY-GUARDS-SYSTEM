import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/context/AuthContext";
import { KeyRound, CheckCircle, XCircle } from "lucide-react";

const AdminLicenseKeyManagement = () => {
  const { user, profile, loading: authLoading, hasPremiumAccess } = useAuth();
  const [licenseKey, setLicenseKey] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const fetchLicenseKey = async () => {
      if (!profile?.organization_id) {
        setLoading(false);
        return;
      }
      setLoading(true);
      const { data, error } = await supabase
        .from("organizations")
        .select("license_key")
        .eq("id", profile.organization_id)
        .single();

      if (error && error.code !== 'PGRST116') {
        toast.error("Failed to load license key: " + error.message);
        console.error("Error fetching license key:", error);
        setLicenseKey("");
      } else if (data) {
        setLicenseKey(data.license_key || "");
      } else {
        setLicenseKey("");
      }
      setLoading(false);
    };

    if (!authLoading) {
      fetchLicenseKey();
    }

    const channel = supabase
      .channel(`license_key_changes:${profile?.organization_id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'organizations', filter: `id=eq.${profile?.organization_id}` },
        (payload) => {
          console.log('License key change received!', payload);
          setLicenseKey((payload.new as any).license_key || "");
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile, authLoading]);

  const handleSaveLicenseKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    if (!profile?.organization_id) {
      toast.error("No organization associated with your profile.");
      setSaving(false);
      return;
    }

    const { error } = await supabase
      .from("organizations")
      .update({ license_key: licenseKey.trim() || null, plan_type: licenseKey.trim() ? 'self_hosted' : 'trial' }) // Set plan_type to self_hosted if key is present
      .eq("id", profile.organization_id);

    if (error) {
      toast.error("Failed to save license key: " + error.message);
      console.error("License key save error:", error);
    } else {
      toast.success("License key saved successfully!");
      setIsEditing(false);
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-muted-foreground">Loading license key information...</p>
      </div>
    );
  }

  if (profile?.role !== 'company_admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-muted-foreground">You do not have permission to view this page.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">License Key Management</h1>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <KeyRound className="mr-2 h-5 w-5 text-blue-500" />
            Self-Hosted License Key
          </CardTitle>
          <CardDescription>
            Manage the license key for your self-hosted GuardsManagementApp instance.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveLicenseKey} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="licenseKey">License Key</Label>
              <Input
                id="licenseKey"
                type="text"
                placeholder="Enter your self-hosted license key"
                value={licenseKey}
                onChange={(e) => setLicenseKey(e.target.value)}
                disabled={!isEditing || saving}
              />
            </div>
            <div className="flex items-center gap-2">
              {licenseKey ? (
                <span className="text-green-600 flex items-center text-sm">
                  <CheckCircle className="mr-1 h-4 w-4" /> License key is set.
                </span>
              ) : (
                <span className="text-red-600 flex items-center text-sm">
                  <XCircle className="mr-1 h-4 w-4" /> No license key set.
                </span>
              )}
            </div>
            {isEditing ? (
              <div className="flex gap-2">
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save License Key"}
                </Button>
                <Button type="button" variant="outline" onClick={() => { setIsEditing(false); setLicenseKey(profile?.organizations?.license_key || ""); }} disabled={saving}>
                  Cancel
                </Button>
              </div>
            ) : (
              <Button type="button" onClick={() => setIsEditing(true)} disabled={saving}>
                {licenseKey ? "Edit License Key" : "Add License Key"}
              </Button>
            )}
          </form>
          <div className="mt-6 p-4 border rounded-md bg-yellow-50 dark:bg-yellow-950 text-yellow-800 dark:text-yellow-200">
            <p className="font-semibold">Important Note:</p>
            <p className="text-sm">
              For a production self-hosted environment, this license key would typically be validated against a secure external service or a cryptographic signature.
              This implementation is a placeholder for demonstration purposes.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminLicenseKeyManagement;