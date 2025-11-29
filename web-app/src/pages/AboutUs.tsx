import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Cloud,
  ShieldCheck,
  CalendarDays,
  Clock,
  AlertTriangle,
  MapPin,
  ListTodo,
  ReceiptText,
  BarChart2,
  Smartphone,
  UserCog,
  MessageCircle,
  Lightbulb,
  Building,
  Users,
  DollarSign,
  Scale,
  Leaf,
  CheckCircle // Added CheckCircle import
} from "lucide-react";

const AboutUs: React.FC = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-center">
        🛡️ About GuardsManagementApp
      </h1>
      <p className="text-muted-foreground text-center max-w-2xl mx-auto">
        GuardsManagementApp is an advanced, cloud-based platform designed to
        revolutionize the way security agencies manage their workforce. From
        small guard companies to multinational security firms, our all-in-one
        solution makes guard management smarter, faster, and safer.
      </p>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Cloud className="mr-2 h-5 w-5 text-blue-500" />
            🚀 What We Provide
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* For Security Companies */}
          <div>
            <h3 className="text-xl font-semibold mb-3 flex items-center">
              <Building className="mr-2 h-5 w-5 text-purple-500" />
              For Security Companies
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start">
                <ShieldCheck className="mr-2 h-4 w-4 text-green-500 flex-shrink-0 mt-1" />
                <p>
                  <span className="font-medium text-foreground">
                    Complete Guard Lifecycle Management
                  </span>{" "}
                  – Onboard, schedule, track, and offboard guards with ease.
                </p>
              </li>
              <li className="flex items-start">
                <CalendarDays className="mr-2 h-4 w-4 text-green-500 flex-shrink-0 mt-1" />
                <p>
                  <span className="font-medium text-foreground">
                    Shift Scheduling & Attendance
                  </span>{" "}
                  – Assign shifts, send reminders, and capture live attendance
                  with GPS.
                </p>
              </li>
              <li className="flex items-start">
                <Clock className="mr-2 h-4 w-4 text-green-500 flex-shrink-0 mt-1" />
                <p>
                  <span className="font-medium text-foreground">
                    Timesheet Management
                  </span>{" "}
                  – Automatically generate accurate timesheets for payroll and
                  client billing.
                </p>
              </li>
              <li className="flex items-start">
                <AlertTriangle className="mr-2 h-4 w-4 text-green-500 flex-shrink-0 mt-1" />
                <p>
                  <span className="font-medium text-foreground">
                    Incident Reporting
                  </span>{" "}
                  – Allow guards and clients to report incidents in real time
                  with images, videos, and locations.
                </p>
              </li>
              <li className="flex items-start">
                <MapPin className="mr-2 h-4 w-4 text-green-500 flex-shrink-0 mt-1" />
                <p>
                  <span className="font-medium text-foreground">
                    Live Location Tracking
                  </span>{" "}
                  – Monitor guards’ real-time GPS locations for accountability
                  and emergency response.
                </p>
              </li>
              <li className="flex items-start">
                <AlertTriangle className="mr-2 h-4 w-4 text-green-500 flex-shrink-0 mt-1" />
                <p>
                  <span className="font-medium text-foreground">
                    Panic Alerts
                  </span>{" "}
                  – Guards can instantly send SOS signals with location data for
                  immediate assistance.
                </p>
              </li>
              <li className="flex items-start">
                <ListTodo className="mr-2 h-4 w-4 text-green-500 flex-shrink-0 mt-1" />
                <p>
                  <span className="font-medium text-foreground">
                    Task Management
                  </span>{" "}
                  – Create, assign, and track tasks for guards with status
                  updates.
                </p>
              </li>
              <li className="flex items-start">
                <ReceiptText className="mr-2 h-4 w-4 text-green-500 flex-shrink-0 mt-1" />
                <p>
                  <span className="font-medium text-foreground">
                    Invoices & Payments
                  </span>{" "}
                  – Generate invoices, track payments, and manage financials
                  within the app.
                </p>
              </li>
              <li className="flex items-start">
                <BarChart2 className="mr-2 h-4 w-4 text-green-500 flex-shrink-0 mt-1" />
                <p>
                  <span className="font-medium text-foreground">
                    Reports & Analytics
                  </span>{" "}
                  – Access detailed reports on incidents, shift performance,
                  hours worked, and more.
                </p>
              </li>
            </ul>
          </div>

          {/* For Guards */}
          <div>
            <h3 className="text-xl font-semibold mb-3 flex items-center">
              <Users className="mr-2 h-5 w-5 text-orange-500" />
              For Guards
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start">
                <Smartphone className="mr-2 h-4 w-4 text-green-500 flex-shrink-0 mt-1" />
                <p>
                  <span className="font-medium text-foreground">Mobile App</span>{" "}
                  – Guards can mark attendance, view schedules, report
                  incidents, and communicate directly with supervisors.
                </p>
              </li>
              <li className="flex items-start">
                <UserCog className="mr-2 h-4 w-4 text-green-500 flex-shrink-0 mt-1" />
                <p>
                  <span className="font-medium text-foreground">
                    Profile Management
                  </span>{" "}
                  – Update personal details, bank info for salary payments, and
                  manage documents.
                </p>
              </li>
              <li className="flex items-start">
                <MessageCircle className="mr-2 h-4 w-4 text-green-500 flex-shrink-0 mt-1" />
                <p>
                  <span className="font-medium text-foreground">Support Chat</span>{" "}
                  – Guards can chat securely with field officers or management
                  for support.
                </p>
              </li>
            </ul>
          </div>

          {/* For Field Officers & Admins */}
          <div>
            <h3 className="text-xl font-semibold mb-3 flex items-center">
              <ShieldCheck className="mr-2 h-5 w-5 text-indigo-500" />
              For Field Officers & Admins
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start">
                <BarChart2 className="mr-2 h-4 w-4 text-green-500 flex-shrink-0 mt-1" />
                <p>
                  <span className="font-medium text-foreground">
                    Central Dashboard
                  </span>{" "}
                  – Get a bird’s-eye view of all operations, incidents, tasks,
                  and staff locations.
                </p>
              </li>
              <li className="flex items-start">
                <Users className="mr-2 h-4 w-4 text-green-500 flex-shrink-0 mt-1" />
                <p>
                  <span className="font-medium text-foreground">
                    Client Management
                  </span>{" "}
                  – Provide clients with their own portal to track incidents,
                  guard activity, and invoices.
                </p>
              </li>
              <li className="flex items-start">
                <AlertTriangle className="mr-2 h-4 w-4 text-green-500 flex-shrink-0 mt-1" />
                <p>
                  <span className="font-medium text-foreground">
                    Automated Notifications
                  </span>{" "}
                  – Stay informed with real-time alerts on incidents, shifts,
                  and panic signals.
                </p>
              </li>
              <li className="flex items-start">
                <Lightbulb className="mr-2 h-4 w-4 text-green-500 flex-shrink-0 mt-1" />
                <p>
                  <span className="font-medium text-foreground">
                    AI-Powered Insights
                  </span>{" "}
                  – Simulate risk analysis and receive recommendations on
                  potential threats (optional advanced feature).
                </p>
              </li>
              <li className="flex items-start">
                <Building className="mr-2 h-4 w-4 text-green-500 flex-shrink-0 mt-1" />
                <p>
                  <span className="font-medium text-foreground">
                    Multi-Company & Multi-Site Support
                  </span>{" "}
                  – Manage operations across different sites or clients from a
                  single platform.
                </p>
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <DollarSign className="mr-2 h-5 w-5 text-green-500" />
            🌍 Why Choose GuardsManagementApp?
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start">
              <CheckCircle className="mr-2 h-4 w-4 text-green-500 flex-shrink-0 mt-1" />
              Reduces manual paperwork and errors
            </li>
            <li className="flex items-start">
              <CheckCircle className="mr-2 h-4 w-4 text-green-500 flex-shrink-0 mt-1" />
              Increases operational efficiency and guard accountability
            </li>
            <li className="flex items-start">
              <CheckCircle className="mr-2 h-4 w-4 text-green-500 flex-shrink-0 mt-1" />
              Enhances client satisfaction through transparency
            </li>
            <li className="flex items-start">
              <CheckCircle className="mr-2 h-4 w-4 text-green-500 flex-shrink-0 mt-1" />
              Boosts safety with real-time incident response
            </li>
            <li className="flex items-start">
              <CheckCircle className="mr-2 h-4 w-4 text-green-500 flex-shrink-0 mt-1" />
              <p>
                Scales with you – whether managing 10 guards or 10,000
              </p>
            </li>
            <li className="flex items-start">
              <CheckCircle className="mr-2 h-4 w-4 text-green-500 flex-shrink-0 mt-1" />
              Prepares your business for global standards in security management
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default AboutUs;