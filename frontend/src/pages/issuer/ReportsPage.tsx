import { Card, CardContent } from '@/components/ui/card';
import { BarChart3 } from 'lucide-react';

export function IssuerReportsPage() {
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-slate-900">Reports</h1><p className="text-slate-600">Analytics and insights</p></div>

      <Card className="bg-white">
        <CardContent className="py-16 text-center">
          <BarChart3 size={48} className="mx-auto mb-4 text-slate-300" />
          <h3 className="text-lg font-semibold mb-2 text-slate-900">Reports Coming Soon</h3>
          <p className="text-slate-600 max-w-md mx-auto">
            Credential analytics and reporting features are under development. Check back later for issuance trends, verification stats, and insights.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}