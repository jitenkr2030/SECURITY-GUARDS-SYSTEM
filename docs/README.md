# Welcome to Guards Management App

This application is a comprehensive security management platform with distinct portals for Guards, Clients, Field Officers, and Company Administrators. Here's a breakdown of the key features and functions implemented so far:

1. Core Authentication & User Management:

User Authentication: Full signup, login, and password reset functionalities.
Role-Based Access Control: Users are assigned roles (Guard, Client, Field Officer, Company Admin) upon signup, and access to different parts of the application is restricted based on these roles.
User Profiles: Users can manage their personal information (first name, last name, avatar) and change their password. Guards can also manage their bank details for salary payouts.
User Management (Field Officer): Field Officers can view and update user roles.
2. Guard Portal Features:

Dashboard: Provides an overview of upcoming shifts, reported incidents, pending tasks, active panic alerts, and open support chats.
Incident Reporting: Guards can submit detailed incident reports, including location (GPS) and image attachments.
Incident Overview: Guards can view and add comments to their reported incidents.
Shift Schedule: Guards can view their assigned shifts.
Timesheet Management: Guards can submit new timesheet entries and view the status and comments on their submitted timesheets.
Task Management: Guards can view their assigned tasks and update their status.
Panic Alerts: A dedicated panic button allows guards to send immediate distress signals with their location. They can also view the status of their submitted panic alerts.
Live Location Tracking: Guards can enable or manually send their live GPS location, which is visible to Field Officers and Clients.
Communications: Guards can view announcements and messages targeted at their role.
Incident Insights (AI): Guards can get simulated AI-driven insights (summary, keywords, recommendations, risk level, trends) for their reported incidents using a Supabase Edge Function.
Support Chat: Guards can initiate and participate in real-time support chats with Field Officers.
3. Client Portal Features:

Dashboard: Provides an overview of active guards, open inquiries, upcoming scheduled shifts, and recent incidents and communications.
Incident Reporting: Clients can submit incident reports with location (GPS) and image attachments.
Inquiry Management: Clients can submit new inquiries and view the status and comments on their submitted inquiries.
Incidents & Communications Overview: A combined view for clients to see their reported incidents and communications targeted at them.
Guard Locations: Clients can view the live locations of active guards on an interactive map.
Reports & Analytics: Clients can view personal reports on their reported incidents and submitted inquiries.
Invoice Management: Clients can view their invoices and initiate payments via Cashfree using a Supabase Edge Function.
4. Field Officer Portal Features:

Dashboard: Provides a comprehensive overview of operational metrics, including total guards, resolved incidents, open inquiries, active panic alerts, pending tasks, scheduled shifts, and open support chats. It also features real-time toast notifications for new panic alerts.
User Management: Field Officers can view and manage user roles.
Shift Management: Field Officers can schedule new shifts for guards and view, edit, and delete all scheduled shifts.
Communication Management: Field Officers can create and send new communications (with rich text content and role targeting), schedule communications for future delivery, and view, edit, and delete all sent communications.
Incident Management: Field Officers can view, filter, sort, edit, and delete all reported incidents, and add comments to them.
Timesheet Management: Field Officers can view, edit, delete, and update the status of all submitted timesheets, and add comments.
Client Inquiry Management: Field Officers can view, update the status of, and add comments to client inquiries.
Panic Alerts Management: Field Officers can view all panic alerts, update their status, and see the recorded and live locations of the guards who triggered them.
Task Management: Field Officers can create new tasks for guards and view, filter, sort, edit, and delete all assigned tasks.
Live Guard Locations: Field Officers can monitor the live locations of all active guards on an interactive map.
Reports & Analytics: Provides detailed reports on incident status distribution, hours worked by guards, and task completion rates.
Support Chat Overview: Field Officers can view and manage all support conversations, send messages, and update chat statuses.
Predictive Risk Modeling (Simulated AI): Field Officers can use a simulated AI tool to analyze past incidents and receive insights.
Service Management: Field Officers can manage the company's services (add, edit, delete).
Invoice Management: Field Officers can create new invoices for clients.
Payout Management: Field Officers can initiate salary payouts to guards via Cashfree using a Supabase Edge Function and view an overview of all salary payments.
5. Company Admin Portal Features:

Dashboard: Provides a high-level overview of total users, incidents, shifts, and timesheets across the entire company.
Company Reports: Offers comprehensive reports and analytics for the entire company, including overall incident status distribution.
System Settings: A placeholder page for future global application configurations.
6. Core Integrations & Technologies:

Supabase: Used for authentication, database (PostgreSQL), real-time subscriptions, storage (for images/avatars), and Edge Functions.
React & TypeScript: The frontend is built with React and typed with TypeScript for robust development.
React Router: Manages client-side routing for a single-page application experience.
Shadcn/ui & Tailwind CSS: Provides a modern, responsive UI with extensive styling capabilities.
Sonner: Used for elegant toast notifications.
React Leaflet: Integrates interactive maps for displaying guard locations.
Recharts: Used for data visualization in reports.
React Quill: Provides a rich text editor for creating communications.
Cashfree: Integrated for payment processing (invoices) and payouts (salaries) via Supabase Edge Functions.
This application provides a robust foundation for managing security operations, communication, and personnel across different user roles.
