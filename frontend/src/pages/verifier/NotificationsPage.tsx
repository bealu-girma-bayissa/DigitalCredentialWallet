import React from 'react';
import { Link } from 'react-router-dom';
import { Bell, Settings } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { VerifierPageShell } from '@/modules/verifier/layout/VerifierPageShell';

export function VerifierNotificationsPage() {
  return (
    <VerifierPageShell
      title="Notifications"
      description="Verification alerts and account updates will appear here."
      maxWidth="lg"
    >
      <Card className="border border-[#E2DDD4] rounded-2xl shadow-sm">
        <CardHeader className="border-b border-[#E2DDD4] bg-[#FAFAF7] rounded-t-2xl">
          <CardTitle className="flex items-center gap-2 text-[#1A2820]">
            <Bell className="w-5 h-5 text-[#D4A953]" />
            Notification center
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-4 text-[#7A8580]">
          <p className="text-sm leading-relaxed">
            You have no new notifications. When holders complete verification requests or
            your organization status changes, updates will show up in this inbox.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button
              asChild
              variant="outline"
              className="border-[#E2DDD4] font-bold"
            >
              <Link to="/verifier/settings">
                <Settings className="w-4 h-4 mr-2" />
                Notification preferences
              </Link>
            </Button>
            <Button
              asChild
              className="bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold"
            >
              <Link to="/support">Contact support</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </VerifierPageShell>
  );
}
