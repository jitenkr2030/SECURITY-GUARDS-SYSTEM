"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { X } from 'lucide-react';
import { Link } from 'react-router-dom'; // Import Link

const COOKIE_CONSENT_KEY = 'cookie_consent_accepted';

const CookieConsentBanner: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (consent !== 'true') {
      setIsVisible(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, 'true');
    setIsVisible(false);
  };

  const handleDecline = () => {
    // In a real application, you would implement logic here to disable non-essential cookies.
    // For this example, we'll just hide the banner and not set the 'accepted' flag.
    // This means it will reappear on next visit, prompting the user again.
    setIsVisible(false);
    // Optionally, you could set a 'declined' flag to prevent repeated prompts for a period.
    // localStorage.setItem('cookie_consent_declined', 'true');
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4">
      <Card className="bg-background text-foreground shadow-lg rounded-lg p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <CardContent className="p-0 flex-grow">
          <p className="text-sm">
            We use cookies to ensure you get the best experience on our website. By continuing to use our site, you agree to our use of cookies.
            You can learn more in our <Link to="/privacy-policy" className="text-blue-500 hover:underline">Privacy Policy</Link>.
          </p>
        </CardContent>
        <div className="flex flex-shrink-0 gap-2">
          <Button onClick={handleAccept} className="bg-blue-600 hover:bg-blue-700 text-white">
            Accept
          </Button>
          <Button onClick={handleDecline} variant="outline">
            Decline
          </Button>
          <Button onClick={() => setIsVisible(false)} variant="ghost" size="icon" className="md:hidden">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default CookieConsentBanner;