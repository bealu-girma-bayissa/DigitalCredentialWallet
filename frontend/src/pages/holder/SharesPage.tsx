import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useShares, useCredentials, useRevokeShare } from '@/modules/holder';
import { UnifiedShareCredentialDialog } from '@/modules/holder/features/shares/components/UnifiedShareCredentialDialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Clock, AlertCircle, Share2, Eye, TrendingUp, BarChart3, Shield, CheckCircle2, QrCode } from 'lucide-react';

export const SharesPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const credentialId = searchParams.get('credential');
  
  const { data: shares = [], isLoading } = useShares();
  const { data: credentials = [] } = useCredentials();
  const { mutate: revokeShare } = useRevokeShare();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedCredential, setSelectedCredential] = useState<any>(null);

  useEffect(() => {
    if (credentialId) {
      const cred = credentials.find(c => c.id === credentialId || c.credential_id === credentialId);
      if (cred) {
        setSelectedCredential(cred);
      }
    }
  }, [credentialId, credentials]);

  const activeShares = shares.filter((share: any) => new Date(share.expiresAt) > new Date());
  const expiredShares = shares.filter((share: any) => new Date(share.expiresAt) <= new Date());

  const handleRevoke = (shareId: string) => {
    revokeShare(shareId, {
      onSuccess: () => {
        // toast or refresh
      },
    });
  };

  const handleShareSuccess = () => {
    setIsDialogOpen(false);
    setSelectedCredential(null);
    // Could invalidate shares query
  };

  return (
    <div className="p-3 xs:p-4 sm:p-6 md:p-8 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-2xl xs:text-3xl sm:text-4xl font-bold text-gray-900">Shares Management</h1>
        <p className="text-xs xs:text-sm sm:text-base text-gray-600">
          Manage access and track your shared digital credentials.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3 xs:gap-4">
        <Card className="bg-gradient-to-br from-green-50 to-green-100/50 border border-green-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] xs:text-xs sm:text-sm text-green-600 font-semibold">ACTIVE SHARES</p>
                <p className="text-2xl xs:text-3xl font-bold text-green-900">{activeShares.length}</p>
              </div>
              <Share2 className="w-6 h-6 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 border border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] xs:text-xs sm:text-sm text-blue-600 font-semibold">TOTAL VIEWS</p>
                <p className="text-2xl xs:text-3xl font-bold text-blue-900">156</p>
              </div>
              <Eye className="w-6 h-6 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100/50 border border-red-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] xs:text-xs sm:text-sm text-red-600 font-semibold">EXPIRING SOON</p>
                <p className="text-2xl xs:text-3xl font-bold text-red-900">3</p>
              </div>
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100/50 border border-purple-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] xs:text-xs sm:text-sm text-purple-600 font-semibold">COMPLIANCE RATE</p>
                <p className="text-2xl xs:text-3xl font-bold text-purple-900">100%</p>
              </div>
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Create Share */}
        <div className="lg:col-span-2">
          <Card className="border-l-4 border-l-[#2EC4B6] shadow-lg">
            <CardHeader className="bg-gradient-to-r from-[#2EC4B6]/5 to-transparent pb-6">
              <CardTitle className="text-2xl flex items-center gap-2">
                <Share2 className="w-6 h-6 text-[#2EC4B6]" />
                + New Share
              </CardTitle>
              <p className="text-sm text-gray-600 mt-2">
                Create a new credential share. Select which information to disclose and set expiration.
              </p>
            </CardHeader>
            <CardContent className="pt-6">
              <Button
                onClick={() => setIsDialogOpen(true)}
                className="bg-[#2EC4B6] hover:bg-[#1ABC9C] gap-2 text-base py-6 font-semibold"
              >
                <Plus className="w-5 h-5" />
                Create New Share
              </Button>

              <UnifiedShareCredentialDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                credential={selectedCredential || undefined}
                credentials={credentials}
                onSuccess={handleShareSuccess}
                defaultExpiryDays={7}
              />
            </CardContent>
          </Card>
        </div>

        {/* Right: Security Info */}
        <div>
          <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-0 text-white h-full">
            <CardContent className="pt-6 space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="w-5 h-5 text-[#2EC4B6]" />
                  <h3 className="text-lg font-bold">Share Securely</h3>
                </div>
                <p className="text-sm text-gray-300 leading-relaxed">
                  Your data is encrypted end-to-end. You maintain full control.
                </p>
              </div>
              <div className="pt-4 border-t border-slate-700 space-y-3">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#2EC4B6] flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-gray-300">End-to-end encryption</p>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#2EC4B6] flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-gray-300">Revoke access anytime</p>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#2EC4B6] flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-gray-300">Audit all verifications</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Shares Tabs */}
      <Tabs defaultValue="active" className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-auto">
          <TabsTrigger value="active" className="gap-2 py-2.5">
            <CheckCircle2 className="w-4 h-4" />
            Active ({activeShares.length})
          </TabsTrigger>
          <TabsTrigger value="expired" className="gap-2 py-2.5">
            <Clock className="w-4 h-4" />
            Expired ({expiredShares.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4 mt-6">
          {activeShares.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeShares.map((share: any) => (
                <Card key={share.shareId} className="border-l-4 border-l-[#2EC4B6]">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="flex items-center gap-2 text-sm">
                          <QrCode className="w-4 h-4 text-[#2EC4B6]" />
                          <span className="truncate">{share.purpose || 'Credential Share'}</span>
                        </CardTitle>
                        <p className="text-xs text-gray-600 mt-1 truncate">{share.verifierName}</p>
                      </div>
                      <Badge className="bg-green-100 text-green-800 text-xs">Active</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <p className="text-gray-600 text-[10px]">Shared</p>
                        <p className="font-semibold">{new Date(share.sharedAt).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 text-[10px]">Expires</p>
                        <p className="font-semibold">{new Date(share.expiresAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    {share.fields && share.fields.length > 0 && (
                      <div>
                        <p className="text-xs font-medium text-gray-700 mb-1">Fields Shared</p>
                        <div className="flex flex-wrap gap-1">
                          {share.fields.map((field: string) => (
                            <Badge key={field} variant="outline" className="text-[10px]">
                              {typeof field === 'string' ? field.replace(/_/g, ' ') : field}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRevoke(share.shareId)}
                      className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      Revoke Access
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <QrCode className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500 font-medium">No active shares</p>
                <p className="text-sm text-gray-400 mt-1">Create your first share to get started</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="expired" className="space-y-4 mt-6">
          {expiredShares.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {expiredShares.map((share: any) => (
                <Card key={share.shareId} className="opacity-60">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="flex items-center gap-2 text-sm">
                          <AlertCircle className="w-4 h-4 text-gray-400" />
                          <span className="truncate">{share.purpose || 'Credential Share'}</span>
                        </CardTitle>
                        <p className="text-xs text-gray-600 mt-1 truncate">{share.verifierName}</p>
                      </div>
                      <Badge className="bg-gray-100 text-gray-800 text-xs">Expired</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <p className="text-gray-600 text-[10px]">Shared</p>
                        <p className="font-semibold">{new Date(share.sharedAt).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 text-[10px]">Expired</p>
                        <p className="font-semibold">{new Date(share.expiresAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Clock className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500 font-medium">No expired shares</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};
