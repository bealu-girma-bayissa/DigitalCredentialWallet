/**
 * My Credentials Page
 * 
 * Professional credential management interface
 * Manage and share verified professional documents
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  useCredentials,
  useDeleteCredential,
  useRequestManager,
} from '@/modules/holder';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Eye, Share2, Trash2, Plus, FileText, Wallet, Clock, AlertCircle, CheckCircle, XCircle, ArrowRight } from 'lucide-react';
import { UnifiedShareCredentialDialog } from '@/modules/holder/features/shares/components/UnifiedShareCredentialDialog';
import type { CredentialStatus } from '@/modules/holder';

export const CredentialsPage: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: credentials = [], isLoading } = useCredentials();
  const { mutate: deleteCredential } = useDeleteCredential();
  const { requestHistory = [], isLoadingHistory } = useRequestManager();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<CredentialStatus | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [selectedCredentialForShare, setSelectedCredentialForShare] = useState<any>(null);

  const handleShareClick = (credential: any) => {
    setSelectedCredentialForShare(credential);
    setShareDialogOpen(true);
  };

  // Get pending requests
  const pendingRequests = requestHistory.filter(r => r.status === 'pending');

   const statusColors: Record<string, { bg: string; badge: string }> = {
     active: { bg: 'bg-white', badge: 'bg-emerald-100 text-emerald-800' },
     expired: { bg: 'bg-white', badge: 'bg-rose-100 text-rose-800' },
     revoked: { bg: 'bg-white', badge: 'bg-slate-100 text-slate-800' },
     suspended: { bg: 'bg-white', badge: 'bg-amber-100 text-amber-800' },
   };

   // Derived data
   const filteredCredentials = credentials.filter((credential) => {
     const matchesSearch =
       credential.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
       (credential.organization?.name || credential.issuer?.name || '').toLowerCase().includes(searchTerm.toLowerCase());

     const matchesStatus =
       statusFilter === 'all' || credential.status === statusFilter;

     const matchesType =
       typeFilter === 'all' || credential.type.toLowerCase().includes(typeFilter.toLowerCase());

     return matchesSearch && matchesStatus && matchesType;
   });

   const activeCount = credentials.filter(c => c.status === 'active').length;
   const expiredCount = credentials.filter(c => c.status === 'expired').length;

   const getCredentialIcon = () => {
     return <FileText className="w-5 h-5 text-indigo-600" />;
   };

   // Removed duplicate handleShareClick declaration to fix redeclaration error

  return (
    <div className="p-3 xs:p-4 sm:p-6 md:p-8 space-y-6 xs:space-y-7 sm:space-y-8">
      {/* Header Section - Mobile-first responsive */}
      <div className="flex flex-col xs:flex-row xs:items-start xs:justify-between gap-4 xs:gap-6">
        <div>
          <h1 className="text-2xl xs:text-3xl sm:text-4xl font-bold text-slate-900">My Credentials</h1>
          <p className="text-xs xs:text-sm sm:text-base text-slate-600 mt-1 xs:mt-2">
            Manage and share your verified professional documents.
          </p>
        </div>
        <Button 
          className="w-full xs:w-auto gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 xs:py-5 sm:py-6 px-4 xs:px-5 sm:px-6 text-sm xs:text-base shadow-lg hover:shadow-xl transition-all"
          onClick={() => navigate('/holder/request-credential')}
        >
          <Plus className="w-4 h-4 xs:w-5 xs:h-5" />
          Request Credential
        </Button>
      </div>

      {/* Stats Cards - Mobile-first responsive grid */}
      <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-3 xs:gap-4">
        <Card className="bg-white border-2 border-indigo-100 hover:shadow-lg transition-all">
          <CardContent className="pt-4 xs:pt-5 sm:pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] xs:text-xs sm:text-sm text-indigo-600 font-semibold">TOTAL ACTIVE</p>
                <p className="text-2xl xs:text-3xl font-bold text-slate-900 mt-1">{activeCount}</p>
              </div>
              <Wallet className="w-6 h-6 text-indigo-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-2 border-amber-100 hover:shadow-lg transition-all">
          <CardContent className="pt-4 xs:pt-5 sm:pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] xs:text-xs sm:text-sm text-amber-600 font-semibold">EXPIRING SOON</p>
                <p className="text-2xl xs:text-3xl font-bold text-slate-900 mt-1">
                  {credentials.filter(c => {
                    const expiryDate = new Date(c.expires_at || c.expiry_date || '');
                    const daysUntilExpiry = (expiryDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24);
                    return daysUntilExpiry > 0 && daysUntilExpiry <= 30;
                  }).length}
                </p>
              </div>
              <Clock className="w-6 h-6 text-amber-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-2 border-rose-100 hover:shadow-lg transition-all xs:col-span-2 lg:col-span-1">
          <CardContent className="pt-4 xs:pt-5 sm:pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] xs:text-xs sm:text-sm text-rose-600 font-semibold">EXPIRED</p>
                <p className="text-2xl xs:text-3xl font-bold text-slate-900 mt-1">{expiredCount}</p>
              </div>
              <AlertCircle className="w-6 h-6 text-rose-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Requests Section */}
      {pendingRequests.length > 0 && (
        <div className="space-y-3 xs:space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base xs:text-lg font-semibold text-slate-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-600" />
              Pending Requests ({pendingRequests.length})
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/holder/verification-history')}
              className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 text-xs xs:text-sm gap-1"
            >
              View All
              <ArrowRight className="w-3 h-3 xs:w-4 xs:h-4" />
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 xs:gap-4">
            {pendingRequests.slice(0, 2).map((request) => (
              <Card key={request.id} className="border-2 border-indigo-100 hover:shadow-md transition-shadow bg-white">
                <CardContent className="pt-4 xs:pt-5">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-900 text-sm xs:text-base truncate">
                          {request.organization_name || 'Unknown Organization'}
                        </p>
                        <p className="text-xs xs:text-sm text-slate-600 mt-1">
                          Requesting: {request.credential_types?.join(', ') || 'Credentials'}
                        </p>
                      </div>
                      <Badge className="bg-indigo-100 text-indigo-800 font-semibold text-[10px] xs:text-xs flex-shrink-0">
                        Pending
                      </Badge>
                    </div>
                    <div className="text-xs text-slate-500 border-t pt-2">
                      Requested {new Date(request.created_at).toLocaleDateString()}
                    </div>
                    <Button
                      size="sm"
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium h-8 xs:h-9 text-xs xs:text-sm"
                      onClick={() => navigate('/holder/verification-history')}
                    >
                      Review Request
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Filters Section - Mobile-first responsive */}
      <div className="space-y-3 xs:space-y-4">
        <div className="flex flex-col xs:flex-row xs:items-center xs:justify-between gap-2 xs:gap-4">
          <h2 className="text-base xs:text-lg font-semibold text-slate-900">All Credentials</h2>
          {(searchTerm || statusFilter !== 'all' || typeFilter !== 'all') && (
            <button
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setTypeFilter('all');
              }}
              className="text-xs xs:text-sm text-indigo-600 hover:text-indigo-700 font-medium text-left xs:text-right"
            >
              Clear all filters
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2 xs:gap-3">
          <Input
            placeholder="Search credentials..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 h-9 xs:h-10 text-xs xs:text-sm"
          />
          <Select
            value={typeFilter}
            onValueChange={setTypeFilter}
          >
            <SelectTrigger className="w-full sm:w-40 md:w-48 h-9 xs:h-10 text-xs xs:text-sm">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="degree">Degrees</SelectItem>
              <SelectItem value="certificate">Certificates</SelectItem>
              <SelectItem value="professional">Professional</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={statusFilter}
            onValueChange={(value) =>
              setStatusFilter(value as CredentialStatus | 'all')
            }
          >
            <SelectTrigger className="w-full sm:w-40 md:w-48 h-9 xs:h-10 text-xs xs:text-sm">
              <SelectValue placeholder="Status: Active" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
              <SelectItem value="revoked">Revoked</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Credentials Grid - Mobile-first responsive */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12 xs:py-16">
          <div className="text-slate-500 text-center">
            <div className="animate-spin mb-3 text-2xl xs:text-3xl">⏳</div>
            <p className="text-sm xs:text-base">Loading credentials...</p>
          </div>
        </div>
      ) : filteredCredentials.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 xs:gap-5 sm:gap-6">
          {filteredCredentials.map((credential) => {
            const colors = statusColors[credential.status];
            return (
              <Card 
                key={credential.credential_id || credential.id} 
                className={`border-2 border-indigo-100 hover:shadow-xl transition-all duration-300 overflow-hidden bg-white`}
              >
                <CardHeader className="pb-2 xs:pb-3">
                  <div className="flex items-start justify-between gap-2 xs:gap-3">
                    <div className="flex items-start gap-2 xs:gap-3 flex-1 min-w-0">
                       <div className="text-indigo-600 mt-0.5 xs:mt-1 flex-shrink-0">
                         {getCredentialIcon()}
                       </div>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-sm xs:text-base font-bold text-slate-900 line-clamp-2">
                          {credential.type}
                        </CardTitle>
                        <p className="text-xs xs:text-sm text-slate-600 mt-1 line-clamp-1">
                          {credential.organization?.name || credential.issuer?.name || 'Unknown Issuer'}
                        </p>
                      </div>
                    </div>
                    <Badge className={`${colors.badge} font-semibold text-[10px] xs:text-xs flex-shrink-0`}>
                      {credential.status}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3 xs:space-y-4">
                  {/* Credential Details */}
                  <div className="space-y-1.5 xs:space-y-2 text-xs xs:text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-600 uppercase text-[10px] xs:text-xs font-semibold">ISSUE DATE</span>
                      <span className="font-medium text-slate-900 text-xs xs:text-sm">
                        {credential.issued_at ? new Date(credential.issued_at).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>
                    {credential.credential_id && (
                      <div className="flex justify-between items-center">
                        <span className="text-slate-600 uppercase text-[10px] xs:text-xs font-semibold">ID NUMBER</span>
                        <span className="font-mono font-medium text-slate-900 text-[10px] xs:text-xs">
                          {credential.credential_id.substring(0, 12)}...
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons - Mobile-first responsive */}
                  <div className="flex gap-1.5 xs:gap-2 pt-2 xs:pt-3 border-t border-slate-200">
                    <Button
                      size="sm"
                      className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-medium h-8 xs:h-9 text-xs xs:text-sm px-2 xs:px-3"
                      onClick={() =>
                        navigate(`/holder/credentials/${credential.credential_id || credential.id}`)
                      }
                    >
                      <Eye className="w-3 h-3 xs:w-4 xs:h-4 mr-1" />
                      <span className="hidden xs:inline">View</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 border-indigo-300 text-indigo-600 hover:bg-indigo-50 font-medium h-8 xs:h-9 text-xs xs:text-sm px-2 xs:px-3"
                      onClick={() => handleShareClick(credential)}
                    >
                      <Share2 className="w-3 h-3 xs:w-4 xs:h-4 mr-1" />
                      <span className="hidden xs:inline">Share</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => deleteCredential(credential.credential_id || credential.id)}
                      className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 h-8 xs:h-9 px-2 xs:px-3"
                    >
                      <Trash2 className="w-3 h-3 xs:w-4 xs:h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="border-2 border-dashed border-slate-300 bg-white">
          <CardContent className="py-12 xs:py-16 text-center">
            <div className="flex justify-center mb-3 xs:mb-4">
              <FileText className="w-12 h-12 text-slate-300" />
            </div>
            <h3 className="text-lg xs:text-xl font-semibold text-slate-900 mb-2">No Credentials Found</h3>
            <p className="text-sm xs:text-base text-slate-600 mb-4 xs:mb-6">
              {searchTerm || statusFilter !== 'all' ? 'Try adjusting your filters' : 'Start by requesting your first credential'}
            </p>
            {!searchTerm && statusFilter === 'all' && (
              <Button 
                className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2 h-10 xs:h-11 text-sm xs:text-base"
                onClick={() => navigate('/holder/request-credential')}
              >
                <Plus className="w-4 h-4" />
                Request Credential
              </Button>
            )}
          </CardContent>
        </Card>
      )}

       {/* Share Credential Dialog - Unified Component */}
       <UnifiedShareCredentialDialog
         open={shareDialogOpen}
         onOpenChange={setShareDialogOpen}
         credential={selectedCredentialForShare}
         onSuccess={() => {
           setShareDialogOpen(false);
           // Refresh shares/credentials if needed
         }}
         defaultExpiryDays={7}
       />
    </div>
  );
};
