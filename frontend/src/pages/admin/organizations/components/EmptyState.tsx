import { LucideIcon } from 'lucide-react';

export function EmptyState({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center bg-slate-50/30 rounded-2xl m-4 border-2 border-dashed border-slate-100">
      <div className="h-16 w-16 bg-white rounded-2xl shadow-xl flex items-center justify-center mb-6 border border-slate-100">
        <Icon className="h-7 w-7 text-gray-600" />
      </div>
      <h3 className="text-xl font-black text-slate-900 uppercase">{label}</h3>
      <p className="text-gray-500 font-bold max-w-xs text-sm">Refine your search or sync the data core.</p>
    </div>
  );
}
