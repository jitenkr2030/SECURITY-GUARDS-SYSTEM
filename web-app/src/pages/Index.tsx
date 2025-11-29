"use client";

import { MadeWithDyad } from "@/components/made-with-dyad";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Shield, Users, MapPin, PlayCircle, Quote } from "lucide-react";
import { useTranslation } from "react-i18next"; // Import useTranslation

const Index = () => {
  const { t } = useTranslation(); // Initialize useTranslation

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <div className="text-center p-4">
        <h1 className="text-5xl font-extrabold mb-6 text-primary dark:text-primary-foreground">
          Global Security Operations: All-in-One Guard Management App
        </h1>
        <p className="text-xl text-gray-700 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
          {t('home.subtitle')}
        </p>
        <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-3xl mx-auto">
          Discover a **leading guard tracking app** and an **all-in-one solution for private security agencies worldwide**. Our platform offers real-time GPS tracking, efficient guard attendance app features, and a comprehensive **security guard shift management platform** to streamline your operations.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button asChild size="lg" className="bg-blue-600 hover:bg-blue-700 text-white">
                <Link to="/guard">
                  <Shield className="mr-2 h-5 w-5" />
                  {t('home.guard_portal')}
                </Link>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{t('home.guard_portal_tooltip')}</p>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button asChild size="lg" variant="outline" className="border-blue-600 text-blue-600 hover:bg-blue-50 dark:border-blue-400 dark:text-blue-400 dark:hover:bg-gray-800">
                <Link to="/client">
                  <Users className="mr-2 h-5 w-5" />
                  {t('home.client_portal')}
                </Link>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{t('home.client_portal_tooltip')}</p>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button asChild size="lg" variant="secondary" className="bg-green-600 hover:bg-green-700 text-white">
                <Link to="/field-officer">
                  <MapPin className="mr-2 h-5 w-5" />
                  {t('home.field_officer_portal')}
                </Link>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{t('home.field_officer_portal_tooltip')}</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>

      {/* Explainer Video/GIF Section */}
      <div className="w-full max-w-4xl mx-auto p-4 mt-12 text-center">
        <Card className="p-6 shadow-lg">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-primary dark:text-primary-foreground flex items-center justify-center">
              <PlayCircle className="mr-3 h-8 w-8 text-red-500" />
              Key Features: Streamline Guard Attendance, Shifts & Incident Reporting
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="aspect-video bg-gray-200 dark:bg-gray-800 flex items-center justify-center rounded-lg text-muted-foreground text-lg">
              <iframe
                width="100%"
                height="100%"
                src="https://www.youtube.com/embed/EeI7od3HgsA"
                title="YouTube video player"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              {t('home.video_description')}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Testimonial Section */}
      <div className="w-full max-w-4xl mx-auto p-4 mt-12 text-center">
        <Card className="p-6 shadow-lg">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-primary dark:text-primary-foreground flex items-center justify-center">
              <Quote className="mr-3 h-8 w-8 text-purple-500" />
              Trusted by Leading Security Agencies Worldwide
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg italic text-gray-700 dark:text-gray-300 mb-4">
              {t('home.testimonial_quote')}
            </p>
            <p className="font-semibold text-primary dark:text-primary-foreground">
              {t('home.testimonial_author')}
            </p>
            <p className="text-sm text-muted-foreground mt-4">
              Used by security agencies across various countries to enhance their operations.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Revised CTA Section */}
      <div className="w-full max-w-4xl mx-auto p-4 mt-12">
        <Card className="text-center p-6 shadow-lg">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-primary dark:text-primary-foreground">
              Empower Your Security Team Today
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg text-gray-700 dark:text-gray-300 mb-6">
              {t('home.cta_description')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" variant="default">
                <Link to="/contact-us">
                  {t('home.book_demo')}
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/contact-us">
                  {t('home.contact_sales')}
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="absolute bottom-4">
        <MadeWithDyad />
      </div>
    </div>
  );
};

export default Index;