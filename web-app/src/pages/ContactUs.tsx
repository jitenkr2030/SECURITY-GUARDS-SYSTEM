import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Mail, Phone, MapPin } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { supabase } from "@/lib/supabaseClient";
import { useLocation } from "react-router-dom"; // Import useLocation

const ContactUs: React.FC = () => {
  const location = useLocation(); // Get location object to access URL parameters
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Parse URL parameters on component mount
    const params = new URLSearchParams(location.search);
    const prefillSubject = params.get("subject");
    const prefillMessage = params.get("message");

    if (prefillSubject) {
      setSubject(prefillSubject);
    }
    if (prefillMessage) {
      setMessage(prefillMessage);
    }
  }, [location.search]); // Re-run effect if search params change

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (!name || !email || !subject || !message) {
      toast.error("Please fill in all required fields.");
      setLoading(false);
      return;
    }

    const { error } = await supabase.from("public_inquiries").insert({
      name,
      email,
      subject,
      message,
      status: "New", // Default status
    });

    if (error) {
      toast.error("Failed to send message: " + error.message);
      console.error("Contact form submission error:", error);
    } else {
      toast.success("Your message has been sent successfully!");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-center">Contact Us</h1>
      <p className="text-muted-foreground text-center max-w-2xl mx-auto">
        We're here to help! Reach out to us with any questions, inquiries, or support needs regarding our **guards management app** or **security guard tracking software**.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="text-center p-6">
          <CardHeader>
            <Mail className="h-12 w-12 text-blue-600 mx-auto mb-4" />
            <CardTitle className="text-xl font-semibold">Email Us</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              For general inquiries or support, send us an email.
            </p>
            <a href="mailto:info@mirazsec.com" className="text-blue-500 hover:underline mt-2 block">
              info@guardsmanagementapp.com
            </a>
          </CardContent>
        </Card>

        <Card className="text-center p-6">
          <CardHeader>
            <Phone className="h-12 w-12 text-green-600 mx-auto mb-4" />
            <CardTitle className="text-xl font-semibold">Call Us</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Speak directly with our team during business hours.
            </p>
            <a href="tel:+911234567890" className="text-green-500 hover:underline mt-2 block">
              +91 8700189557 / 9871087168
            </a>
          </CardContent>
        </Card>

        <Card className="text-center p-6">
          <CardHeader>
            <MapPin className="h-12 w-12 text-red-600 mx-auto mb-4" />
            <CardTitle className="text-xl font-semibold">Visit Our Office</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Our main office is located at:
            </p>
            <p className="text-sm mt-2">
              Street no-2 Main Sagar Pur, <br />
              South-West, New Delhi, <br />
              Delhi, India
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-8">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Send Us a Message</CardTitle>
          <CardDescription>
            Fill out the form below and we'll get back to you as soon as possible. We provide comprehensive **security guard management solutions**.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Your Name</Label>
              <Input
                id="name"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Your Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="your.email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                placeholder="Inquiry about services, Support request, etc."
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                placeholder="Type your detailed message here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                rows={6}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Sending Message..." : "Send Message"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ContactUs;