import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { VerifierProfile } from '../verifier-profile.api';
import { Mail, Phone, CheckCircle, Edit2 } from 'lucide-react';

interface ProfileCardProps {
  profile: VerifierProfile;
  onEdit?: () => void;
}

export function ProfileCard({ profile, onEdit }: ProfileCardProps) {
  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white flex items-center justify-between">
        <CardTitle className="text-lg font-bold text-slate-800">
          Verifier Profile
        </CardTitle>
        {onEdit && (
          <Button
            size="sm"
            variant="outline"
            onClick={onEdit}
            className="gap-2"
          >
            <Edit2 className="w-4 h-4" />
            Edit
          </Button>
        )}
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        <div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            Organization
          </p>
          <p className="text-sm font-semibold text-slate-800">
            {profile.organization_name}
          </p>
        </div>

        <div className="pt-3 border-t border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            Verifier Type
          </p>
          <Badge className="bg-violet-100 text-violet-700 border-0 capitalize">
            {profile.verifier_type}
          </Badge>
        </div>

        <div className="pt-3 border-t border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            Purpose
          </p>
          <p className="text-sm text-slate-700">{profile.purpose}</p>
        </div>

        <div className="pt-3 border-t border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            Contact Information
          </p>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-slate-700">
              <Mail className="w-4 h-4 text-slate-400" />
              {profile.contact_email}
            </div>
            {profile.contact_phone && (
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <Phone className="w-4 h-4 text-slate-400" />
                {profile.contact_phone}
              </div>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            Status
          </p>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <Badge className="bg-emerald-100 text-emerald-700 border-0">
              {profile.is_active ? 'Active' : 'Inactive'}
            </Badge>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            Total Verifications
          </p>
          <p className="text-2xl font-bold text-slate-800">
            {profile.total_verifications}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
