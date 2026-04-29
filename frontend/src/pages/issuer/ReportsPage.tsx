import { Card, CardContent } from '@/components/ui/card';
import { BarChart3 } from 'lucide-react';

export function IssuerReportsPage() {
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">Reports</h1><p className="text-gray-500">Analytics and insights</p></div>

      <Card>
        <CardContent className="py-16 text-center">
          <BarChart3 size={48} className="mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-semibold mb-2">Reports Coming Soon</h3>
          <p className="text-gray-500 max-w-md mx-auto">
            Credential analytics and reporting features are under development. Check back later for issuance trends, verification stats, and insights.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}