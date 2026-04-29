import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/core/auth/useAuth';
import { User, Mail, Phone, Building } from 'lucide-react';

export function IssuerSettingsPage() {
  const { user } = useAuth();

  return (
    <div className="max-w-2xl space-y-6">
      <div><h1 className="text-2xl font-bold text-slate-900">Settings</h1><p className="text-slate-600">Manage your account</p></div>

      <Card className="bg-white">
        <CardHeader><CardTitle className="flex items-center gap-2"><User size={18} /> Profile</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2"><Label className="text-slate-700">Email</Label><Input value={user?.email || ''} disabled /></div>
            <div className="space-y-2"><Label className="text-slate-700">Role</Label><Input value={user?.role || ''} disabled /></div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white">
        <CardHeader><CardTitle className="flex items-center gap-2"><Building size={18} /> Organization</CardTitle>
          <CardDescription>Your organization details</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2"><Label className="text-slate-700">Organization Name</Label><Input placeholder="Not set" disabled /></div>
            <div className="space-y-2"><Label className="text-slate-700">Organization Type</Label><Input placeholder="Not set" disabled /></div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white">
        <CardHeader><CardTitle>Security</CardTitle></CardHeader>
        <CardContent>
          <Button variant="outline">Change Password</Button>
        </CardContent>
      </Card>
    </div>
  );
}