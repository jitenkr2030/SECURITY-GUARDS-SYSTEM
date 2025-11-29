import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { supabase } from "@/lib/supabaseClient";
import { Mail, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDateTimeFormatter } from "@/hooks/use-date-time-formatter";

interface PublicInquiry {
  id: string;
  name: string | null;
  email: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}

const FieldOfficerPublicInquiries = () => {
  const [inquiries, setInquiries] = useState<PublicInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [currentInquiry, setCurrentInquiry] = useState<PublicInquiry | null>(null);

  const [editStatus, setEditStatus] = useState("");
  const { formatDateTime } = useDateTimeFormatter();

  const fetchInquiries = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("public_inquiries")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Failed to load public inquiries: " + error.message);
      console.error("Error fetching public inquiries:", error);
    } else {
      setInquiries(data as PublicInquiry[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchInquiries();

    const channel = supabase
      .channel('public_inquiries_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'public_inquiries' },
        (payload) => {
          console.log('Public inquiry change received!', payload);
          fetchInquiries();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleEditClick = (inquiry: PublicInquiry) => {
    setCurrentInquiry(inquiry);
    setEditStatus(inquiry.status);
    setIsEditDialogOpen(true);
  };

  const handleUpdateInquiryStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentInquiry) return;

    setLoading(true);
    const { error } = await supabase
      .from("public_inquiries")
      .update({ status: editStatus })
      .eq("id", currentInquiry.id);

    if (error) {
      toast.error("Failed to update inquiry status: " + error.message);
      console.error("Public inquiry status update error:", error);
    } else {
      toast.success("Inquiry status updated successfully!");
      setIsEditDialogOpen(false);
      fetchInquiries();
    }
    setLoading(false);
  };

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Public Inquiries</h1>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xl font-semibold">
            <Mail className="inline-block mr-2 h-5 w-5 text-blue-500" />
            All Public Contact Messages
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading inquiries...</p>
          ) : inquiries.length === 0 ? (
            <p className="text-sm text-muted-foreground">No public inquiries found.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Message</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {inquiries.map((inquiry) => (
                    <TableRow key={inquiry.id}>
                      <TableCell className="font-medium">
                        {formatDateTime(new Date(inquiry.created_at), "PPpp")}
                      </TableCell>
                      <TableCell>{inquiry.name || "N/A"}</TableCell>
                      <TableCell>{inquiry.email}</TableCell>
                      <TableCell>{inquiry.subject}</TableCell>
                      <TableCell className="max-w-[300px] truncate">
                        {inquiry.message}
                      </TableCell>
                      <TableCell className="capitalize">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          inquiry.status === 'New' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                          inquiry.status === 'In Progress' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                          inquiry.status === 'Resolved' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                          'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                        }`}>
                          {inquiry.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => handleEditClick(inquiry)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Inquiry Status Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Update Public Inquiry Status</DialogTitle>
            <DialogDescription>
              Update the status for the inquiry from {currentInquiry?.name || "N/A"} ({currentInquiry?.email}) regarding "{currentInquiry?.subject}".
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateInquiryStatus} className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="inquiryMessage">Message</Label>
              <Textarea
                id="inquiryMessage"
                value={currentInquiry?.message || ""}
                readOnly
                rows={6}
                className="bg-gray-100 dark:bg-gray-800"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="editStatus">Status</Label>
              <Select onValueChange={setEditStatus} value={editStatus}>
                <SelectTrigger id="editStatus">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="New">New</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Resolved">Resolved</SelectItem>
                  <SelectItem value="Closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Save changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FieldOfficerPublicInquiries;