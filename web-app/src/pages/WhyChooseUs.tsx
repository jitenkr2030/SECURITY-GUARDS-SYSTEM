"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck, Users, MapPin, Lightbulb, HeartHandshake, DollarSign } from "lucide-react";

const WhyChooseUs: React.FC = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-center">Why Choose Us?</h1>
      <p className="text-muted-foreground text-center max-w-2xl mx-auto">
        At GuardsManagementApp, we are committed to providing unparalleled security solutions tailored to your needs. Discover what sets us apart, including our **security guard tracking software** and comprehensive **security agency shift management system**.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="text-center p-6">
          <CardHeader>
            <ShieldCheck className="h-12 w-12 text-blue-600 mx-auto mb-4" />
            <CardTitle className="text-xl font-semibold">Advanced Security</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              We leverage cutting-edge technology and highly trained personnel to ensure your safety and peace of mind. Our **guards management app** is designed for optimal performance.
            </p>
          </CardContent>
        </Card>

        <Card className="text-center p-6">
          <CardHeader>
            <Users className="h-12 w-12 text-green-600 mx-auto mb-4" />
            <CardTitle className="text-xl font-semibold">Expert Team</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Our team comprises experienced security professionals dedicated to protecting your assets and loved ones. We provide the **best guard patrol system in India**.
            </p>
          </CardContent>
        </Card>

        <Card className="text-center p-6">
          <CardHeader>
            <MapPin className="h-12 w-12 text-red-600 mx-auto mb-4" />
            <CardTitle className="text-xl font-semibold">Real-time Monitoring</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              With live location tracking and instant alerts, we provide real-time oversight and rapid response capabilities. Our **security guard tracking software** ensures constant vigilance.
            </p>
          </CardContent>
        </Card>

        <Card className="text-center p-6">
          <CardHeader>
            <Lightbulb className="h-12 w-12 text-yellow-600 mx-auto mb-4" />
            <CardTitle className="text-xl font-semibold">Smart Solutions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              From predictive risk analysis to automated reporting, our smart solutions streamline security operations, including our efficient **guard attendance app**.
            </p>
          </CardContent>
        </Card>

        <Card className="text-center p-6">
          <CardHeader>
            <HeartHandshake className="h-12 w-12 text-purple-600 mx-auto mb-4" />
            <CardTitle className="text-xl font-semibold">Client-Centric Approach</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Your safety is our priority. We offer personalized services and dedicated support to meet your unique requirements, utilizing our robust **security agency shift management system**.
            </p>
          </CardContent>
        </Card>

        <Card className="text-center p-6">
          <CardHeader>
            <DollarSign className="h-12 w-12 text-teal-600 mx-auto mb-4" />
            <CardTitle className="text-xl font-semibold">Transparent Pricing</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Clear and competitive pricing with no hidden fees. Choose a plan that fits your budget and needs for our **guards management app**.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default WhyChooseUs;