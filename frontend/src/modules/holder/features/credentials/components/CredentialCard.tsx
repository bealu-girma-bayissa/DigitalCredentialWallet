import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye, Share2, Trash2, Archive } from 'lucide-react';
import type { HolderCredentialSummary } from '../credentials.types';

interface CredentialCardProps {
  credential: HolderCredentialSummary;
  onView?: (id: string) => void;
  onShare?: (id: string) => void;
  onDelete?: (id: string) => void;
  onArchive?: (id: string) => void;
  isLoading?: boolean;
}

const statusColors: Record<string, string> = {
  active: 'bg-green-100 text-green-800',
  expired: 'bg-red-100 text-red-800',
  revoked: 'bg-gray-100 text-gray-800',
};

export const CredentialCard: React.FC<CredentialCardProps> = ({
  credential,
  onView,
  onShare,
  onDelete,
  onArchive,
  isLoading = false,
}) => {
  const statusColor = statusColors[credential.status] || 'bg-blue-100 text-blue-800';

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{credential.type}</CardTitle>
            {credential.option && (
              <CardDescription className="text-sm mt-1">{credential.option}</CardDescription>
            )}
          </div>
          <Badge className={statusColor}>{credential.status}</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="text-sm text-gray-600">
          <p>Issued: {new Date(credential.issued_at).toLocaleDateString()}</p>
        </div>

        <div className="flex gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onView?.(credential.credential_id)}
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            <Eye size={16} />
            View
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => onShare?.(credential.credential_id)}
            disabled={isLoading || credential.status !== 'active'}
            className="flex items-center gap-2"
          >
            <Share2 size={16} />
            Share
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => onArchive?.(credential.credential_id)}
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            <Archive size={16} />
            Archive
          </Button>

          <Button
            variant="destructive"
            size="sm"
            onClick={() => onDelete?.(credential.credential_id)}
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            <Trash2 size={16} />
            Delete
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
