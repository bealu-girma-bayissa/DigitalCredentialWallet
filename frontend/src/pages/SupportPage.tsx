import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, LifeBuoy, Mail, MapPin, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  SUPPORT_EMAIL,
  SUPPORT_PHONE,
  SUPPORT_PHONE_DISPLAY,
} from '@/shared/components/landing/Footer';

export const SupportPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#131917] text-[#F0EDE5]">
      <header className="border-b border-[#D4A953]/20 bg-[#1C2522]/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#A1B0AA] hover:text-[#D4A953] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden />
            Back to home
          </Link>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#D4A953]">
            Contact &amp; Support
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-[#F0EDE5] flex items-center gap-2 font-sans">
            <LifeBuoy className="w-8 h-8 text-[#D4A953]" aria-hidden />
            Support
          </h1>
          <p className="text-[#A1B0AA] mt-2 max-w-2xl font-sans">
            Get help with your digital wallet, credential requests, verification, and account access.
            Our team assists holders, issuers, and verifiers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-[#1C2522] border-[#D4A953]/20 hover:border-[#D4A953]/40 transition-colors">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2 text-[#F0EDE5]">
                <Mail className="w-5 h-5 text-[#D4A953]" aria-hidden />
                Email
              </CardTitle>
            </CardHeader>
            <CardContent>
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="text-[#D4A953] font-medium hover:text-[#E8C97A] hover:underline break-all"
              >
                {SUPPORT_EMAIL}
              </a>
              <p className="text-sm text-[#A1B0AA] mt-2">Typical response within 1–2 business days.</p>
            </CardContent>
          </Card>

          <Card className="bg-[#1C2522] border-[#D4A953]/20 hover:border-[#D4A953]/40 transition-colors">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2 text-[#F0EDE5]">
                <Phone className="w-5 h-5 text-[#D4A953]" aria-hidden />
                Hotline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <a
                href={`tel:${SUPPORT_PHONE}`}
                className="text-[#D4A953] font-medium hover:text-[#E8C97A] hover:underline"
              >
                {SUPPORT_PHONE_DISPLAY}
              </a>
              <p className="text-sm text-[#A1B0AA] mt-2">Mon–Fri, 8:00–17:00 EAT.</p>
            </CardContent>
          </Card>

          <Card className="bg-[#1C2522] border-[#D4A953]/20 hover:border-[#D4A953]/40 transition-colors">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2 text-[#F0EDE5]">
                <MapPin className="w-5 h-5 text-[#D4A953]" aria-hidden />
                Office
              </CardTitle>
            </CardHeader>
            <CardContent className="text-[#A1B0AA]">
              Addis Ababa, Ethiopia
              <p className="text-sm mt-2">National Digital Wallet Programme</p>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-[#1C2522] border-[#D4A953]/25">
          <CardHeader>
            <CardTitle className="text-[#F0EDE5]">Report an issue</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-[#A1B0AA] text-sm">
              Describe login problems, credential issues, verification errors, or registration
              difficulties and we will follow up by email.
            </p>
            <Button
              asChild
              className="bg-[#D4A953] hover:bg-[#E8C97A] text-[#131917] font-semibold"
            >
              <a href={`mailto:${SUPPORT_EMAIL}?subject=Support%20Request%20-%20Digital%20Wallet`}>
                Email support team
              </a>
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};
