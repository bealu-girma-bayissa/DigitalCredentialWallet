import React from 'react';
import { Bell } from 'lucide-react';
import { NotificationCenter } from '@/modules/issuer/features/notifications/components/NotificationCenter';

export function IssuerNotificationsPage() {
  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
          <Bell className="w-7 h-7 text-indigo-600" />
          Notifications
        </h1>
        <div className="bg-white border border-slate-200 rounded-2xl">
          <NotificationCenter />
        </div>
      </div>
    </div>
  );
}

