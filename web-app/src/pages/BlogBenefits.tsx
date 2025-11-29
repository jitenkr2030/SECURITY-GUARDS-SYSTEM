import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lightbulb, ShieldCheck, Clock, Users, BarChart2 } from "lucide-react";

const BlogBenefits: React.FC = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-center">Top 5 Benefits of Using a Guard Management App</h1>
      <p className="text-muted-foreground text-center max-w-2xl mx-auto">
        Discover how a modern **guards management app** can revolutionize your security operations, offering unparalleled efficiency and control.
      </p>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <ShieldCheck className="mr-2 h-5 w-5 text-blue-500" />
            1. Enhanced Real-Time Visibility
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            A **security guard tracking software** provides live updates on guard locations, patrol routes, and incident responses. This real-time visibility allows supervisors to monitor operations effectively, ensuring guards are where they need to be and responding promptly to any situation. It's the **best guard patrol system in India** for comprehensive oversight.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Clock className="mr-2 h-5 w-5 text-green-500" />
            2. Streamlined Attendance and Time Tracking
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Say goodbye to manual timesheets. A dedicated **guard attendance app** automates check-ins, check-outs, and break times, reducing errors and saving administrative hours. This ensures accurate payroll and compliance with labor laws.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Users className="mr-2 h-5 w-5 text-purple-500" />
            3. Efficient Shift Scheduling and Communication
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            With a robust **security agency shift management system**, you can easily create, assign, and modify shifts. Guards receive instant notifications, reducing miscommunication and ensuring optimal staffing levels. This leads to a more organized and responsive security team.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Lightbulb className="mr-2 h-5 w-5 text-yellow-500" />
            4. Improved Incident Reporting and Response
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Guards can report incidents directly from their mobile devices, including photos, videos, and GPS coordinates. This speeds up the reporting process and provides detailed, accurate information for faster response and resolution.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart2 className="mr-2 h-5 w-5 text-orange-500" />
            5. Data-Driven Insights and Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Access comprehensive reports on patrol performance, incident trends, and guard activity. These insights help you identify areas for improvement, optimize resource allocation, and make informed decisions to enhance overall security effectiveness.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default BlogBenefits;