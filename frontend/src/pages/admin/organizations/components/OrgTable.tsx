import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ChevronRight } from 'lucide-react';
import { Organization } from '@/modules/admin/features/organizations/organizations.types';
import { cn } from '@/shared/utils/cn';

export function OrgTable({
  data,
  onSelect,
}: {
  data: Organization[];
  onSelect: (o: Organization) => void;
}) {
  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader className="bg-slate-50/80 sticky top-0 z-10">
            <TableRow className="hover:bg-transparent border-slate-100 h-16">
              <TableHead className="font-black text-[#64748B] uppercase tracking-widest text-[10px] px-8">
                Institution
              </TableHead>
              <TableHead className="font-black text-[#64748B] uppercase tracking-widest text-[10px]">
                Contact
              </TableHead>
              <TableHead className="font-black text-[#64748B] uppercase tracking-widest text-[10px]">
                Status
              </TableHead>
              <TableHead className="font-black text-[#64748B] uppercase tracking-widest text-[10px]">
                Type
              </TableHead>
              <TableHead className="font-black text-[#64748B] uppercase tracking-widest text-[10px] text-right px-8">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((org) => (
              <TableRow
                key={org.id}
                className="group cursor-pointer border-slate-50 hover:bg-[#F1F5F9]/60 h-20"
                onClick={() => onSelect(org)}
              >
                <TableCell className="px-8">
                  <OrgNameCell org={org} />
                </TableCell>
                <TableCell>
                  <span className="text-[#0F172A] font-extrabold text-xs">{org.official_email}</span>
                </TableCell>
                <TableCell>
                  <StatusBadge status={org.status} />
                </TableCell>
                <TableCell>
                  <span className="text-gray-600 font-bold text-[10px] uppercase">
                    {org.registration_role || '—'}
                  </span>
                </TableCell>
                <TableCell className="text-right px-8">
                  <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-white hover:shadow-md">
                    <ChevronRight className="h-5 w-5 text-gray-600 group-hover:text-[#1E2A5E] group-hover:translate-x-1 transition-all" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="md:hidden divide-y divide-slate-100">
        {data.map((org) => (
          <div
            key={org.id}
            className="p-5 active:bg-slate-50 cursor-pointer flex items-center justify-between gap-4"
            onClick={() => onSelect(org)}
          >
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <OrgAvatar org={org} size="lg" />
              <div className="min-w-0">
                <div className="font-extrabold text-[#0F172A] text-base truncate uppercase">{org.name}</div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-gray-500 font-bold text-[10px] uppercase truncate">
                    {org.organization_type_name || org.organization_type}
                  </span>
                  <StatusBadge status={org.status} compact />
                </div>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-gray-600 flex-shrink-0" />
          </div>
        ))}
      </div>
    </>
  );
}

function OrgNameCell({ org }: { org: Organization }) {
  return (
    <div className="flex items-center gap-4">
      <OrgAvatar org={org} />
      <div>
        <div className="font-black text-[#0F172A] text-sm uppercase tracking-tight">{org.name}</div>
        <div className="text-gray-500 font-bold text-[10px] flex items-center gap-2 uppercase">
          {org.organization_type_name || org.organization_type}
          <span className="h-1 w-1 rounded-full bg-slate-200" />
          <span>ID: {org.id?.slice(0, 8)}</span>
        </div>
      </div>
    </div>
  );
}

function OrgAvatar({ org, size = 'md' }: { org: Organization; size?: 'md' | 'lg' }) {
  const cls = size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  return (
    <div
      className={cn(
        cls,
        'rounded-xl flex items-center justify-center font-black shadow-sm border border-slate-100 flex-shrink-0',
        org.status === 'approved'
          ? 'bg-white text-[#1E2A5E]'
          : org.status === 'rejected'
            ? 'bg-red-50 text-red-600'
            : org.status === 'suspended'
              ? 'bg-amber-50 text-amber-600'
              : 'bg-white text-orange-600',
      )}
    >
      {org.name?.charAt(0) || '?'}
    </div>
  );
}

function StatusBadge({ status, compact }: { status: string; compact?: boolean }) {
  const base = compact
    ? 'px-2 py-0.5 rounded-full font-black text-[8px] whitespace-nowrap'
    : 'px-3 py-1 rounded-full font-black text-[8px] border shadow-sm';
  const tone =
    status === 'approved'
      ? 'bg-green-100 text-green-700 border-green-200'
      : status === 'rejected'
        ? 'bg-red-100 text-red-700 border-red-200'
        : status === 'suspended'
          ? 'bg-amber-100 text-amber-700 border-amber-200'
          : 'bg-orange-100 text-orange-700 border-orange-200';
  return <Badge className={cn(base, tone)}>{status?.toUpperCase()}</Badge>;
}
