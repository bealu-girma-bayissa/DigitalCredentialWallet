import React from 'react';
import { Mail, LifeBuoy, Phone } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const SupportPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
            <LifeBuoy className="w-7 h-7 text-indigo-600" />
            Support
          </h1>
          <p className="text-slate-600 mt-2">Get help with settings, notifications, and account access.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Mail className="w-5 h-5 text-indigo-600" />
                Email
              </CardTitle>
            </CardHeader>
            <CardContent className="text-slate-700">
              support@digitalwallet.et
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Phone className="w-5 h-5 text-indigo-600" />
                Hotline
              </CardTitle>
            </CardHeader>
            <CardContent className="text-slate-700">
              +251-11-000-0000
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

