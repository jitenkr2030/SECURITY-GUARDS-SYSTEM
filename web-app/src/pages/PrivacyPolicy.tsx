"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldQuestion } from "lucide-react";
import { useTranslation } from "react-i18next";

const PrivacyPolicy: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-center">{t('privacy_policy.title')}</h1>
      <p className="text-muted-foreground text-center max-w-2xl mx-auto">
        {t('privacy_policy.subtitle')}
      </p>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <ShieldQuestion className="mr-2 h-5 w-5 text-blue-500" />
            {t('privacy_policy.section1_title')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {t('privacy_policy.section1_content')}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <ShieldQuestion className="mr-2 h-5 w-5 text-green-500" />
            {t('privacy_policy.section2_title')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {t('privacy_policy.section2_content')}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <ShieldQuestion className="mr-2 h-5 w-5 text-purple-500" />
            {t('privacy_policy.section3_title')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {t('privacy_policy.section3_content')}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <ShieldQuestion className="mr-2 h-5 w-5 text-red-500" />
            {t('privacy_policy.section4_title')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {t('privacy_policy.section4_content')}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <ShieldQuestion className="mr-2 h-5 w-5 text-yellow-500" />
            {t('privacy_policy.section5_title')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {t('privacy_policy.section5_content')}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <ShieldQuestion className="mr-2 h-5 w-5 text-teal-500" />
            {t('privacy_policy.section6_title')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {t('privacy_policy.section6_content')}
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default PrivacyPolicy;