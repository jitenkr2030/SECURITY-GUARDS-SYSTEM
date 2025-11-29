import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarCheck, Clock, Users, MessageSquareText, BarChart2 } from "lucide-react";

const BlogManageShifts: React.FC = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-center">How to Digitally Manage Security Guard Shifts</h1>
      <p className="text-muted-foreground text-center max-w-2xl mx-auto">
        Efficient **security guard shift management platforms** are crucial for any security agency looking to optimize operations, reduce errors, and ensure comprehensive coverage.
      </p>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <CalendarCheck className="mr-2 h-5 w-5 text-blue-500" />
            1. Centralized Scheduling
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Move away from spreadsheets and whiteboards. A digital **security agency shift management system** allows you to create, view, and modify all shifts from a single, centralized dashboard. This reduces conflicts and ensures every post is covered.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Clock className="mr-2 h-5 w-5 text-green-500" />
            2. Automated Time and Attendance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Integrate shift management with a **guard attendance app**. Guards can clock in and out directly from their mobile devices, often with GPS verification, ensuring accurate timekeeping and reducing payroll discrepancies. This streamlines the entire process from shift start to payment.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Users className="mr-2 h-5 w-5 text-purple-500" />
            3. Easy Guard Assignment and Availability
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Assign shifts based on guard availability, qualifications, and client requirements. Guards can view their upcoming shifts and even request swaps or time off directly through the **guards management app**, simplifying coordination.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <MessageSquareText className="mr-2 h-5 w-5 text-yellow-500" />
            4. Instant Communication and Notifications
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Any changes to the schedule, new assignments, or important announcements can be instantly communicated to relevant guards via the app. This ensures everyone is always up-to-date, minimizing confusion and missed shifts.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart2 className="mr-2 h-5 w-5 text-orange-500" />
            5. Reporting and Compliance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Generate detailed reports on shift coverage, guard hours, and attendance. This data is invaluable for compliance, performance reviews, and optimizing future scheduling strategies, making it a truly **all-in-one solution for private security agencies**.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default BlogManageShifts;