import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, Plus, Filter } from 'lucide-react';
import { CredentialCard } from './CredentialCard';
import type { HolderCredentialSummary, CredentialStatus } from '../credentials.types';

interface CredentialsListProps {
  credentials: HolderCredentialSummary[];
  isLoading?: boolean;
  onView?: (id: string) => void;
  onShare?: (id: string) => void;
  onDelete?: (id: string) => void;
  onArchive?: (id: string) => void;
  onAddNew?: () => void;
  onStatusChange?: (status: CredentialStatus) => void;
}

export const CredentialsList: React.FC<CredentialsListProps> = ({
  credentials,
  isLoading = false,
  onView,
  onShare,
  onDelete,
  onArchive,
  onAddNew,
  onStatusChange,
}) => {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [activeStatus, setActiveStatus] = React.useState<CredentialStatus>('active');

  const filteredCredentials = credentials.filter(cred => {
    const matchesSearch = cred.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (cred.option?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
    const matchesStatus = cred.status === activeStatus;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: credentials.length,
    active: credentials.filter(c => c.status === 'active').length,
    expired: credentials.filter(c => c.status === 'expired').length,
    revoked: credentials.filter(c => c.status === 'revoked').length,
  };

  const handleStatusChange = (status: CredentialStatus) => {
    setActiveStatus(status);
    onStatusChange?.(status);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Credentials</h1>
          <p className="text-gray-600 mt-1">Manage and view your digital credentials</p>
        </div>
        <Button onClick={onAddNew} className="flex items-center gap-2">
          <Plus size={18} />
          Request Credential
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold">{stats.total}</p>
              <p className="text-sm text-gray-600">Total Credentials</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-green-700">{stats.active}</p>
              <p className="text-sm text-green-600">Active</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-red-700">{stats.expired}</p>
              <p className="text-sm text-red-600">Expired</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-gray-200 bg-gray-50">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-gray-700">{stats.revoked}</p>
              <p className="text-sm text-gray-600">Revoked</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4 items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 text-gray-400" size={18} />
              <Input
                placeholder="Search credentials..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline" className="flex items-center gap-2">
              <Filter size={18} />
              Filter
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeStatus} onValueChange={(v) => handleStatusChange(v as CredentialStatus)}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="active">
            Active
            <Badge variant="secondary" className="ml-2">{stats.active}</Badge>
          </TabsTrigger>
          <TabsTrigger value="expired">
            Expired
            <Badge variant="secondary" className="ml-2">{stats.expired}</Badge>
          </TabsTrigger>
          <TabsTrigger value="revoked">
            Revoked
            <Badge variant="secondary" className="ml-2">{stats.revoked}</Badge>
          </TabsTrigger>
          <TabsTrigger value="all">
            All
            <Badge variant="secondary" className="ml-2">{stats.total}</Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeStatus} className="space-y-4">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <Card key={i}>
                  <CardContent className="pt-6 space-y-3">
                    <Skeleton className="h-6 w-1/3" />
                    <Skeleton className="h-4 w-1/2" />
                    <div className="flex gap-2">
                      <Skeleton className="h-9 w-20" />
                      <Skeleton className="h-9 w-20" />
                      <Skeleton className="h-9 w-20" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredCredentials.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCredentials.map(credential => (
                <CredentialCard
                  key={credential.credential_id}
                  credential={credential}
                  onView={onView}
                  onShare={onShare}
                  onDelete={onDelete}
                  onArchive={onArchive}
                  isLoading={isLoading}
                />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="pt-12 pb-12 text-center">
                <p className="text-gray-600 mb-4">No credentials found</p>
                <Button onClick={onAddNew} variant="outline">
                  Request Your First Credential
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};
