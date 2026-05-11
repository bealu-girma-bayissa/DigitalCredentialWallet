import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Building2, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import type { IssuerProfile } from '../issuer-profile.api';

interface ProfileCardProps {
  profile: IssuerProfile;
}

export function ProfileCard({ profile }: ProfileCardProps) {
  const getStatusIcon = () => {
    switch (profile.status) {
      case 'approved':
        return <CheckCircle className="w-5 h-5 text-emerald-600" />;
      case 'pending':
        return <Clock className="w-5 h-5 text-amber-600" />;
      case 'revoked':
        return <AlertCircle className="w-5 h-5 text-rose-600" />;
      default:
        return null;
    }
  };

  const getStatusColor = () => {
    switch (profile.status) {
      case 'approved':
        return 'bg-emerald-100 text-emerald-700';
      case 'pending':
        return 'bg-amber-100 text-amber-700';
      case 'revoked':
        return 'bg-rose-100 text-rose-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-violet-100 rounded-xl">
              <Building2 className="w-6 h-6 text-violet-600" />
            </div>
            <CardTitle className="text-xl font-bold text-slate-800">
              {profile.name}
            </CardTitle>
          </div>
          <Badge className={`${getStatusColor()} border-0 flex items-center gap-1`}>
            {getStatusIcon()}
            {profile.status.charAt(0).toUpperCase() + profile.status.slice(1)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        {profile.logo_url && (
          <div>
            <p className="text-sm font-semibold text-slate-600 mb-2">Logo</p>
            <img src={profile.logo_url} alt="Logo" className="h-12 rounded" />
          </div>
        )}
        
        {profile.official_email && (
          <div>
            <p className="text-sm font-semibold text-slate-600 mb-1">Email</p>
            <p className="text-slate-800">{profile.official_email}</p>
          </div>
        )}
        
        {profile.official_phone && (
          <div>
            <p className="text-sm font-semibold text-slate-600 mb-1">Phone</p>
            <p className="text-slate-800">{profile.official_phone}</p>
          </div>
        )}
        
        {profile.website_url && (
          <div>
            <p className="text-sm font-semibold text-slate-600 mb-1">Website</p>
            <a href={profile.website_url} target="_blank" rel="noopener noreferrer" className="text-violet-600 hover:underline">
              {profile.website_url}
            </a>
          </div>
        )}
        
        <div>
          <p className="text-sm font-semibold text-slate-600 mb-1">Brand Color</p>
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded border border-slate-200"
              style={{ backgroundColor: profile.brand_color }}
            />
            <p className="text-slate-800">{profile.brand_color}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
