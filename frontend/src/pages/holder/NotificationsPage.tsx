import React from 'react';
import { Bell, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function NotificationsPage() {
  return (
    <div className="min-h-screen bg-[#F7F5F0] py-8">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 space-y-8">
        
        {/* Header */}
        <div className="relative bg-white border-b border-[#E2DDD4] overflow-hidden rounded-2xl p-6 lg:p-8">
          <div className="absolute top-0 right-0 p-8 opacity-[0.02] pointer-events-none rotate-12">
            <Bell size={180} className="text-[#D4A953]" />
          </div>
          <div className="relative z-10">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4A953]/10 border border-[#D4A953]/20 shadow-inner">
                <Bell className="w-3.5 h-3.5 text-[#D4A953]" />
                <span className="text-[9px] font-black text-[#D4A953] uppercase tracking-wider">Alerts</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A3A2A]/10 border border-[#1A3A2A]/20">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1A3A2A] animate-pulse" />
                <span className="text-[9px] font-black text-[#1A3A2A] uppercase tracking-wider">Live</span>
              </div>
            </div>
            <h1 className="text-3xl lg:text-4xl font-extrabold text-[#1A2820] tracking-tight flex items-center gap-2">
              <Bell className="w-7 h-7 text-[#D4A953]" />
              Notifications
            </h1>
          </div>
        </div>

        <Card className="bg-white border border-[#E2DDD4] rounded-2xl overflow-hidden shadow-sm">
          <CardHeader className="p-5 border-b border-[#E2DDD4] bg-[#FAFAF7]">
            <CardTitle className="text-xs font-bold text-[#7A8580] flex items-center gap-2 uppercase tracking-widest font-poppins">
              <Bell className="w-4 h-4 text-[#D4A953]" />
              Notification Center
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 text-[#7A8580] font-medium text-sm">
            Holder notifications are available here, and delivery controls remain in your Settings page.
          </CardContent>
        </Card>
      </div>
    </div>
  );
}