import React from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { cn } from '@/shared/utils/cn';
import {
  Building2,
  Fingerprint,
  ShieldCheck,
  Users,
  ArrowLeft,
} from 'lucide-react';

const NAV_ITEMS = [
  { path: '/admin/organizations/{{id}}/details', label: 'Overview', icon: Building2 },
  { path: '/admin/organizations/{{id}}/dids', label: 'DIDs', icon: Fingerprint },
  { path: '/admin/organizations/{{id}}/trust-registry', label: 'Trust Registry', icon: ShieldCheck },
  { path: '/admin/organizations/{{id}}/members', label: 'Members', icon: Users },
];

interface OrgSubNavProps {
  organizationName?: string;
}

export const OrgSubNav: React.FC<OrgSubNavProps> = ({ organizationName }) => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  if (!id) return null;

  const currentPath = location.pathname;

  return (
    <div className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-20">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-3">
          <div className="flex items-center gap-4 min-w-0">
            <button
              onClick={() => navigate('/admin/organizations')}
              className="flex-shrink-0 h-8 w-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 hover:text-gray-700 transition-colors"
            >
              <ArrowLeft size={16} />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-gray-400 font-medium truncate">Organization</p>
              <p className="text-sm font-bold text-gray-900 truncate max-w-[300px]">
                {organizationName || 'Loading...'}
              </p>
            </div>
          </div>
        </div>
        <nav className="flex gap-1 pb-0 -mb-px overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const path = item.path.replace('{{id}}', id);
            const isActive =
              item.label === 'Overview'
                ? currentPath === path || currentPath === `/admin/organizations/${id}/details`
                : currentPath.startsWith(path.replace(/\/+$/, ''));

            return (
              <button
                key={item.path}
                onClick={() => navigate(path)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-lg border-b-2 transition-all whitespace-nowrap",
                  isActive
                    ? 'border-indigo-600 text-indigo-700 bg-indigo-50/50'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50'
                )}
              >
                <item.icon size={15} className={isActive ? 'text-indigo-600' : 'text-gray-400'} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};