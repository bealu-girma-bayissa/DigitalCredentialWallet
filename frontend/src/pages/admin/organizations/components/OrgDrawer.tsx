import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Ban,
  CheckCircle,
  Clock,
  Eye,
  FileText,
  Mail,
  Pause,
  RotateCcw,
  ShieldCheck,
  ThumbsDown,
  Users,
  XCircle,
} from 'lucide-react';
import { Organization } from '@/modules/admin/features/organizations/organizations.types';
import { cn } from '@/shared/utils/cn';

const PENDING_STATUSES = ['pending', 'submitted', 'under_review'];

export function OrgDrawer({
  org,
  onApprove,
  onReject,
  onSuspend,
  onReactivate,
  isProcessing,
}: {
  org: Organization;
  onApprove: (o: Organization) => void;
  onReject: () => void;
  onSuspend: () => void;
  onReactivate: (o: Organization) => void;
  isProcessing: boolean;
}) {
  const navigate = useNavigate();
  const statusIcon =
    org.status === 'approved'
      ? ShieldCheck
      : org.status === 'rejected'
        ? XCircle
        : org.status === 'suspended'
          ? Ban
          : Clock;
  const statusBg =
    org.status === 'approved'
      ? 'bg-green-100 text-green-700'
      : org.status === 'rejected'
        ? 'bg-red-100 text-red-700'
        : org.status === 'suspended'
          ? 'bg-amber-100 text-amber-700'
          : 'bg-orange-100 text-orange-700';
  const badgeColor =
    org.status === 'approved'
      ? 'bg-green-500'
      : org.status === 'rejected'
        ? 'bg-red-500'
        : org.status === 'suspended'
          ? 'bg-amber-500'
          : 'bg-orange-500';

  return (
    <div className="flex flex-col h-full min-h-screen sm:min-h-0">
      <div className="p-6 sm:p-8 border-b border-slate-50 bg-slate-50/30">
        <div className="flex justify-between items-start mb-6">
          <div className={cn('h-14 w-14 rounded-2xl flex items-center justify-center shadow-lg', statusBg)}>
            {React.createElement(statusIcon, { className: 'w-7 h-7' })}
          </div>
          <Badge className={cn('px-3 py-1 text-[10px] font-black uppercase tracking-widest', badgeColor, 'text-gray-900')}>
            {org.status}
          </Badge>
        </div>
        <h2 className="text-2xl font-black text-[#0F172A] mb-2 uppercase">{org.name}</h2>
        <div className="flex items-center gap-2 text-[#64748B] font-semibold text-xs">
          <span>{org.organization_type_name || org.organization_type}</span>
          <span className="h-1 w-1 rounded-full bg-slate-300" />
          <span>ID: #{org.id?.slice(0, 8)}</span>
        </div>
      </div>
      <div className="p-6 sm:p-8 space-y-8 flex-1">
        <section>
          <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-4">Contact</h3>
          <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <div className="h-10 w-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-gray-500">
              <Mail size={18} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase">Official Email</p>
              <p className="text-slate-900 font-extrabold text-sm truncate">{org.official_email}</p>
            </div>
          </div>
        </section>
        <section>
          <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-4">Operations</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
              <Users className="h-4 w-4 text-gray-500 mb-2" />
              <p className="text-[10px] font-bold text-gray-400 uppercase">Members</p>
              <p className="text-xl font-black text-slate-900">{org.member_count || org.members?.length || 0}</p>
            </div>
            <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
              <FileText className="h-4 w-4 text-gray-500 mb-2" />
              <p className="text-[10px] font-bold text-gray-400 uppercase">Documents</p>
              <p className="text-xl font-black text-slate-900">{org.documents?.length || 0}</p>
            </div>
          </div>
        </section>
        {org.status === 'rejected' && org.rejection_reason && (
          <section className="bg-red-50 p-6 rounded-2xl border border-red-100">
            <h3 className="text-[10px] font-black text-red-700 uppercase tracking-widest mb-2">Rejection Reason</h3>
            <p className="text-red-900 font-semibold text-sm">{org.rejection_reason}</p>
          </section>
        )}
        {org.status === 'approved' && (
          <section className="bg-[#1E2A5E] text-gray-900 p-6 rounded-2xl shadow-xl relative overflow-hidden">
            <div className="absolute -right-4 -bottom-4 opacity-10">
              <ShieldCheck className="w-20 h-20" />
            </div>
            <h3 className="text-[10px] font-black text-blue-200 uppercase tracking-widest mb-4">Verification</h3>
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-xl bg-white/10 backdrop-blur flex items-center justify-center">
                <ShieldCheck size={20} />
              </div>
              <div>
                <p className="text-lg font-black uppercase">{org.trust_level || 'medium'} TRUST</p>
                <p className="text-blue-200 text-[10px] font-bold">
                  Vetted on {new Date(org.application_reviewed_at || Date.now()).toLocaleDateString()}
                </p>
              </div>
            </div>
          </section>
        )}
      </div>
      <div className="p-6 border-t border-slate-100 bg-slate-50/50 mt-auto">
        {org.status === 'approved' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button
              className="h-12 bg-white border-slate-200 text-[#0F172A] hover:bg-slate-100 font-black rounded-xl border text-sm"
              onClick={() => navigate(`/admin/organizations/${org.id}/details`)}
            >
              <Eye className="h-4 w-4 mr-2" />
              View Dossier
            </Button>
            <Button
              className="h-12 bg-white border-slate-200 text-[#0F172A] hover:bg-slate-100 font-black rounded-xl border text-sm"
              onClick={() => navigate(`/admin/organizations/${org.id}/dids`)}
            >
              <Eye className="h-4 w-4 mr-2" />
              View DIDs
            </Button>
            <Button
              className="h-12 bg-white border-slate-200 text-[#0F172A] hover:bg-slate-100 font-black rounded-xl border text-sm"
              onClick={() => navigate(`/admin/organizations/${org.id}/trust-registry`)}
            >
              <ShieldCheck className="h-4 w-4 mr-2" />
              Trust Registry
            </Button>
            <Button
              className="h-12 bg-white border-slate-200 text-[#0F172A] hover:bg-slate-100 font-black rounded-xl border text-sm"
              onClick={() => navigate(`/admin/organizations/${org.id}/members`)}
            >
              <Users className="h-4 w-4 mr-2" />
              Manage Staff
            </Button>
            <Button
              variant="destructive"
              className="h-12 sm:col-span-2 bg-[#EF4444] hover:bg-[#DC2626] text-gray-900 font-black rounded-xl shadow-lg shadow-red-200 text-sm"
              onClick={onSuspend}
            >
              <Pause className="h-4 w-4 mr-2" />
              Suspend Partner
            </Button>
          </div>
        ) : PENDING_STATUSES.includes(org.status) ? (
          <div className="grid grid-cols-1 gap-3">
            <Button
              className="h-14 bg-[#009A44] hover:bg-[#007A36] text-gray-900 font-black rounded-xl shadow-xl shadow-green-200 text-base"
              onClick={() => onApprove(org)}
              disabled={isProcessing}
            >
              <CheckCircle className="h-5 w-5 mr-3" />
              {isProcessing ? 'Processing...' : 'Approve Organization'}
            </Button>
            <Button
              variant="outline"
              className="h-14 border-red-200 text-[#EF4444] hover:bg-red-50 font-black rounded-xl text-base"
              onClick={onReject}
            >
              <ThumbsDown className="h-5 w-5 mr-3" />
              Decline Application
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            <Button
              className="h-14 bg-[#1E2A5E] hover:bg-[#0F1A3E] text-gray-900 font-black rounded-xl shadow-xl text-base"
              onClick={() => onReactivate(org)}
              disabled={isProcessing}
            >
              <RotateCcw className="h-5 w-5 mr-3" />
              {isProcessing ? 'Processing...' : 'Reactivate for Review'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
