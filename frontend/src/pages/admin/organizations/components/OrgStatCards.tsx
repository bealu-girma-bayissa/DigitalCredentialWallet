import { Card, CardContent } from '@/components/ui/card';
import { ChevronRight, LucideIcon } from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import { OrgTabValue } from '../hooks/useOrganizationsAdmin';

type Stat = {
  label: string;
  value: number;
  icon: LucideIcon;
  color: string;
  subtext: string;
  tab: OrgTabValue;
};

export function OrgStatCards({
  stats,
  onSelectTab,
}: {
  stats: Stat[];
  onSelectTab: (tab: OrgTabValue) => void;
}) {
  const colors: Record<string, string> = {
    blue: 'text-blue-600 bg-blue-50 border-blue-100',
    orange: 'text-orange-600 bg-orange-50 border-orange-100',
    red: 'text-red-600 bg-red-50 border-red-100',
    amber: 'text-amber-600 bg-amber-50 border-amber-100',
    slate: 'text-slate-600 bg-slate-50 border-slate-100',
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {stats.map((s) => (
        <Card
          key={s.label}
          className="border-none shadow-sm bg-white overflow-hidden group hover:shadow-lg transition-all duration-500 rounded-2xl cursor-pointer"
          onClick={() => onSelectTab(s.tab)}
        >
          <CardContent className="p-5 sm:p-8">
            <div className="flex justify-between items-start mb-4">
              <div
                className={cn(
                  'h-12 w-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110',
                  colors[s.color] || colors.slate,
                )}
              >
                <s.icon className="h-6 w-6" />
              </div>
              <ChevronRight className="h-5 w-5 text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <h3 className="text-3xl font-black text-[#0F172A] mb-1">{s.value}</h3>
            <p className="text-[#64748B] text-[10px] uppercase font-black tracking-widest">{s.label}</p>
            <p className="text-gray-500 text-[10px] font-bold mt-1">{s.subtext}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
