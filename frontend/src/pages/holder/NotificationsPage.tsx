import React from 'react';
import { Bell } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function NotificationsPage() {
  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
          <Bell className="w-7 h-7 text-indigo-600" />
          Notifications
        </h1>
        <Card>
          <CardHeader>
            <CardTitle>Notification Center</CardTitle>
          </CardHeader>
          <CardContent className="text-slate-600">
            Holder notifications are available here, and delivery controls remain in your Settings page.
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

