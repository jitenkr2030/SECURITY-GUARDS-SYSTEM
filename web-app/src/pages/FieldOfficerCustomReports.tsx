import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { CalendarIcon, FileText, Filter, Users, Download } from "lucide-react"; // Added Download icon
import { useDateTimeFormatter } from "@/hooks/use-date-time-formatter"; // Import new hook

interface ReportDataRow {
  [key: string]: any;
}

interface UserProfile {
  id: string;
  first_name: string | null;
  last_name: string | null;
  role: string | null;
}

interface Service {
  id: string;
  name: string;
}

const FieldOfficerCustomReports = () => {
  const { user, loading: authLoading } = useAuth();
  const [reportType, setReportType] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterUserId, setFilterUserId] = useState<string>("all");
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [filterServiceId, setFilterServiceId] = useState<string>("all");
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [reportResults, setReportResults] = useState<ReportDataRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [availableUsers, setAvailableUsers] = useState<UserProfile[]>([]);
  const [availableServices, setAvailableServices] = useState<Service[]>([]);
  const { formatDateTime } = useDateTimeFormatter(); // Use the hook

  const reportTypes = [
    { value: "incidents", label: "Incidents" },
    { value: "timesheets", label: "Timesheets" },
    { value: "shifts", label: "Shifts" },
    { value: "client_inquiries", label: "Client Inquiries" },
    { value: "tasks", label: "Tasks" },
    { value: "panic_alerts", label: "Panic Alerts" },
    { value: "salary_payments", label: "Salary Payments" },
    { value: "invoices", label: "Invoices" }, // Added invoices to report types
  ];

  const statusOptions: { [key: string]: string[] } = {
    incidents: ["Open", "In Progress", "Resolved", "Closed"],
    timesheets: ["Pending", "Approved", "Rejected"],
    client_inquiries: ["Open", "In Progress", "Resolved", "Closed"],
    tasks: ["Pending", "In Progress", "Completed", "Cancelled"],
    panic_alerts: ["Active", "Resolved"],
    salary_payments: ["Pending", "Processing", "Paid", "Failed"],
    shifts: [], // Shifts don't have a status column
    invoices: ["pending", "paid", "cancelled"], // Statuses for invoices
  };

  const priorityOptions = ["Low", "Medium", "High", "Urgent"];

  useEffect(() => {
    const fetchUsersAndServices = async () => {
      const { data: usersData, error: usersError } = await supabase
        .from("profiles")
        .select("id, first_name, last_name, role");
      if (usersError) {
        console.error("Error fetching users:", usersError.message);
      } else {
        setAvailableUsers(usersData || []);
      }

      const { data: servicesData, error: servicesError } = await supabase
        .from("services")
        .select("id, name");
      if (servicesError) {
        console.error("Error fetching services:", servicesError.message);
      } else {
        setAvailableServices(servicesData || []);
      }
    };
    fetchUsersAndServices();
  }, []);

  const handleGenerateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportType) {
      toast.error("Please select a report type.");
      return;
    }

    setLoading(true);
    setReportResults([]);

    const filters = {
      status: filterStatus,
      userId: filterUserId,
      priority: filterPriority,
      serviceId: filterServiceId,
      startDate: startDate ? startDate.toISOString() : undefined,
      endDate: endDate ? endDate.toISOString() : undefined,
    };

    try {
      const { data, error } = await supabase.functions.invoke('generate-report', {
        body: {
          reportType,
          filters,
        },
      });

      if (error) {
        toast.error("Failed to generate report: " + error.message);
        console.error("Error generating report:", error);
      } else {
        setReportResults(data as ReportDataRow[]);
        toast.success("Report generated successfully!");
      }
    } catch (error: any) {
      toast.error("An unexpected error occurred: " + error.message);
      console.error("Unexpected error during report analysis:", error);
    } finally {
      setLoading(false);
    }
  };

  const getTableHeaders = () => {
    if (reportResults.length === 0) return [];
    const firstRow = reportResults[0];
    const headers = Object.keys(firstRow).filter(key => 
      !['user_id', 'client_id', 'service_id', 'profiles', 'creator_profile', 'incident_comments', 'client_inquiry_comments', 'timesheet_comments', 'support_messages'].includes(key)
    );
    return headers;
  };

  const formatCellValue = (key: string, value: any, row: ReportDataRow) => {
    if (key.includes('_at') || key.includes('_date')) {
      try {
        return value ? formatDateTime(new Date(value), "PPpp") : "N/A";
      } catch (e) {
        return String(value); // Fallback for invalid dates
      }
    }
    if (key === 'amount' || key === 'price' || key === 'tax_amount') {
      return value ? `₹${parseFloat(value).toFixed(2)}` : 'N/A';
    }
    if (key === 'hours_worked') {
      return value ? `${parseFloat(value).toFixed(2)} hrs` : 'N/A';
    }
    if (key === 'latitude' || key === 'longitude') {
      return value ? parseFloat(value).toFixed(6) : 'N/A';
    }
    if (key === 'status' || key === 'priority' || key === 'billing_cycle' || key === 'plan_type') {
      return <span className="capitalize">{String(value)}</span>;
    }
    if (key === 'target_roles' && Array.isArray(value)) {
      return value.join(', ');
    }
    if (key === 'image_url' && value) {
      return <a href={value} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">View Image</a>;
    }
    if (key === 'invoice_url' && value) {
      return <a href={value} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">View Invoice</a>;
    }
    if (key === 'cashfree_payout_id' || key === 'cashfree_order_id' || key === 'cashfree_payment_id' || key === 'cashfree_invoice_id' || key === 'cashfree_subscription_id') {
      return <span className="text-xs text-muted-foreground break-all">{value || 'N/A'}</span>;
    }
    
    // Handle nested profiles for user names
    if (key === 'profiles' && row.profiles) {
      return `${row.profiles.first_name || ''} ${row.profiles.last_name || ''}`.trim();
    }
    if (key === 'creator_profile' && row.creator_profile) {
      return `${row.creator_profile.first_name || ''} ${row.creator_profile.last_name || ''}`.trim();
    }
    if (key === 'services' && row.services) {
      return row.services.name;
    }

    return String(value);
  };

  const handleExportCsv = () => {
    if (reportResults.length === 0) {
      toast.info("No data to export.");
      return;
    }

    const headers = getTableHeaders();
    const csvRows = [];

    // Add header row
    csvRows.push(headers.map(header => `"${header.replace(/_/g, ' ').toUpperCase()}"`).join(','));

    // Add data rows
    reportResults.forEach(row => {
      const values = headers.map(header => {
        let cellValue = row[header];
        // Special handling for nested objects and arrays for CSV export
        if (header === 'profiles' && row.profiles) {
          cellValue = `${row.profiles.first_name || ''} ${row.profiles.last_name || ''}`.trim();
        } else if (header === 'creator_profile' && row.creator_profile) {
          cellValue = `${row.creator_profile.first_name || ''} ${row.creator_profile.last_name || ''}`.trim();
        } else if (header === 'services' && row.services) {
          cellValue = row.services.name;
        } else if (header.includes('_at') || header.includes('_date')) {
          try {
            cellValue = cellValue ? formatDateTime(new Date(cellValue), "PPpp") : "N/A";
          } catch (e) {
            cellValue = String(cellValue);
          }
        } else if (header === 'amount' || header === 'price' || header === 'tax_amount') {
          cellValue = cellValue ? parseFloat(cellValue).toFixed(2) : '0.00';
        } else if (header === 'hours_worked') {
          cellValue = cellValue ? parseFloat(cellValue).toFixed(2) : '0.00';
        } else if (header === 'latitude' || header === 'longitude') {
          cellValue = cellValue ? parseFloat(cellValue).toFixed(6) : 'N/A';
        } else if (header === 'target_roles' && Array.isArray(cellValue)) {
          cellValue = cellValue.join(', ');
        } else if (typeof cellValue === 'object' && cellValue !== null) {
          cellValue = JSON.stringify(cellValue); // Stringify complex objects
        }
        
        // Escape double quotes and wrap in double quotes for CSV
        return `"${String(cellValue).replace(/"/g, '""')}"`;
      });
      csvRows.push(values.join(','));
    });

    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `${reportType}_report_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Report exported to CSV!");
  };

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Custom Reports</h1>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="mr-2 h-5 w-5 text-purple-500" />
            Generate Custom Report
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerateReport} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="reportType">Report Type</Label>
              <Select onValueChange={setReportType} value={reportType}>
                <SelectTrigger id="reportType">
                  <SelectValue placeholder="Select report type" />
                </SelectTrigger>
                <SelectContent>
                  {reportTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {reportType && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {statusOptions[reportType] && statusOptions[reportType].length > 0 && (
                  <div className="grid gap-2">
                    <Label htmlFor="filterStatus">Filter by Status</Label>
                    <Select onValueChange={setFilterStatus} value={filterStatus}>
                      <SelectTrigger id="filterStatus">
                        <SelectValue placeholder="All Statuses" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        {statusOptions[reportType].map((status) => (
                          <SelectItem key={status} value={status}>
                            {status}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="grid gap-2">
                  <Label htmlFor="filterUserId">Filter by User</Label>
                  <Select onValueChange={setFilterUserId} value={filterUserId}>
                    <SelectTrigger id="filterUserId">
                      <SelectValue placeholder="All Users" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Users</SelectItem>
                      {availableUsers.map((user) => (
                        <SelectItem key={user.id} value={user.id}>
                          {user.first_name} {user.last_name} ({user.role})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {reportType === 'tasks' && (
                  <div className="grid gap-2">
                    <Label htmlFor="filterPriority">Filter by Priority</Label>
                    <Select onValueChange={setFilterPriority} value={filterPriority}>
                      <SelectTrigger id="filterPriority">
                        <SelectValue placeholder="All Priorities" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Priorities</SelectItem>
                        {priorityOptions.map((priority) => (
                          <SelectItem key={priority} value={priority}>
                            {priority}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {reportType === 'invoices' && (
                  <div className="grid gap-2">
                    <Label htmlFor="filterServiceId">Filter by Service</Label>
                    <Select onValueChange={setFilterServiceId} value={filterServiceId}>
                      <SelectTrigger id="filterServiceId">
                        <SelectValue placeholder="All Services" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Services</SelectItem>
                        {availableServices.map((service) => (
                          <SelectItem key={service.id} value={service.id}>
                            {service.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="grid gap-2">
                  <Label htmlFor="startDate">Start Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !startDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {startDate ? formatDateTime(startDate, "PPP") : <span>Select start date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={startDate}
                        onSelect={setStartDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="endDate">End Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !endDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {endDate ? formatDateTime(endDate, "PPP") : <span>Select end date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={endDate}
                        onSelect={setEndDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading || !reportType}>
              {loading ? "Generating..." : "Generate Report"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {reportResults.length > 0 && (
        <Card className="mt-6">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="flex items-center">
              <Filter className="mr-2 h-5 w-5 text-blue-500" />
              Report Results
            </CardTitle>
            <Button onClick={handleExportCsv} disabled={reportResults.length === 0}>
              <Download className="mr-2 h-4 w-4" />
              Export to CSV
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    {getTableHeaders().map((header) => (
                      <TableHead key={header} className="capitalize">
                        {header.replace(/_/g, ' ')}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reportResults.map((row, rowIndex) => (
                    <TableRow key={rowIndex}>
                      {getTableHeaders().map((header) => (
                        <TableCell key={header}>
                          {formatCellValue(header, row[header], row)}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {reportResults.length === 0 && !loading && reportType && (
        <p className="text-center text-muted-foreground mt-8">No data found for the selected criteria.</p>
      )}
    </div>
  );
};

export default FieldOfficerCustomReports;