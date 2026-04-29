/**
 * Credential Detail Page
 * 
 * Display detailed information about a credential in professional template card design
 * with QR code, issuer info, and access history
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCredentialDetail } from '@/modules/holder';
import { sharesApi } from '@/modules/holder/features/shares/shares.api';
import { formatFieldLabel, formatFieldValue, formatDate } from '@/core/utils/credentialFormatting';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import { ArrowLeft, Share2, Download, Trash2, FileText, Building2, CheckCircle, QrCode, Copy, Users, Lock, Eye, Clock, CheckCircle2 } from 'lucide-react';

interface AccessRecord {
  id: string;
  verifierName: string;
  purpose: string;
  sharedAt: string;
  expiresAt: string;
  status: 'active' | 'expired' | 'revoked';
}

export const CredentialDetailPage: React.FC = () => {
  const { credentialId } = useParams<{ credentialId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: credential, isLoading } = useCredentialDetail(credentialId || '');

  const [qrCode, setQrCode] = useState<string | null>(null);
  const [accessRecords, setAccessRecords] = useState<AccessRecord[]>([]);
  const [isGeneratingQR, setIsGeneratingQR] = useState(false);

  // Share dialog state
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [shareStep, setShareStep] = useState<'fields' | 'generated'>('fields');
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [expiresIn, setExpiresIn] = useState('7');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedShare, setGeneratedShare] = useState<any>(null);

  // Generate QR code for credential data
  useEffect(() => {
    const generateQRCode = async () => {
      if (!credential || !credentialId) return;

      setIsGeneratingQR(true);
      try {
        // Generate QR code with verification URL format (consistent with verification system)
        // The QR code should contain only the verification URL, not credential data
        const baseUrl = window.location.origin;
        const verificationUrl = `${baseUrl}/verify/p/${credentialId}`;
        
        const qrDataUrl = await generateQRCodeFromData(verificationUrl);
        setQrCode(qrDataUrl);
      } catch (error) {
        console.error('Failed to generate QR code:', error);
      } finally {
        setIsGeneratingQR(false);
      }
    };

    generateQRCode();
  }, [credential, credentialId]);

  // Fetch access records (shares)
  useEffect(() => {
    const fetchAccessRecords = async () => {
      if (!credentialId) return;

      try {
        const shares = await sharesApi.getCredentialShares(credentialId);
        const records: AccessRecord[] = shares.map(share => ({
          id: share.shareId,
          verifierName: share.verifierName,
          purpose: share.purpose || 'Credential Verification',
          sharedAt: share.sharedAt,
          expiresAt: share.expiresAt,
          status: share.status as 'active' | 'expired' | 'revoked',
        }));
        setAccessRecords(records);
      } catch (error) {
        console.error('Failed to fetch access records:', error);
      }
    };

    fetchAccessRecords();
  }, [credentialId]);

  const generateQRCodeFromData = async (data: string): Promise<string> => {
    // Using a simple QR code generation approach
    // In production, you might use a library like qrcode.react or call a backend service
    try {
      const encodedData = encodeURIComponent(data);
      // Using QR Server API as fallback
      return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodedData}`;
    } catch (error) {
      console.error('QR code generation failed:', error);
      return '';
    }
  };

  const handleCopyCredentialId = () => {
    if (credential?.id) {
      navigator.clipboard.writeText(credential.id);
      toast({
        title: 'Copied',
        description: 'Credential ID copied to clipboard',
      });
    }
  };

  const handleDownloadQR = () => {
    if (qrCode) {
      const link = document.createElement('a');
      link.href = qrCode;
      link.download = `credential-${credentialId}.png`;
      link.click();
    }
  };

  const handleShareCredential = () => {
    setSelectedFields([]);
    setShareStep('fields');
    setGeneratedShare(null);
    setShareDialogOpen(true);
  };

  const toggleField = (field: string) => {
    setSelectedFields(prev =>
      prev.includes(field) ? prev.filter(f => f !== field) : [...prev, field]
    );
  };

  const handleGenerateShare = async () => {
    if (!credential || selectedFields.length === 0) {
      toast({
        title: 'Missing Information',
        description: 'Please select at least one field to share',
        variant: 'destructive',
      });
      return;
    }

    setIsGenerating(true);
    try {
      const expiresInMinutes = parseInt(expiresIn) * 24 * 60;
      const presentation = await sharesApi.createPresentation(
        [credentialId || ''],
        selectedFields,
        expiresInMinutes
      );

      const baseUrl = window.location.origin;
      const shareLink = `${baseUrl}/verify/p/${presentation.id}`;
      const shortCode = presentation.id.split('-').pop() || presentation.id.substring(0, 8);
      const qrDataUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(shareLink)}`;

      setGeneratedShare({
        id: presentation.id,
        url: shareLink,
        qr_data_url: qrDataUrl,
        shortCode,
        expiresAt: new Date(Date.now() + expiresInMinutes * 60 * 1000).toISOString(),
      });

      setShareStep('generated');

      toast({
        title: 'Share Created',
        description: 'Your credential is ready to share',
      });
    } catch (error) {
      console.error('Error generating share:', error);
      toast({
        title: 'Error',
        description: 'Failed to create share',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyLink = () => {
    if (generatedShare?.url) {
      navigator.clipboard.writeText(generatedShare.url);
      toast({
        title: 'Copied',
        description: 'Share link copied to clipboard',
      });
    }
  };

  const handleCopyCode = () => {
    if (generatedShare?.shortCode) {
      navigator.clipboard.writeText(generatedShare.shortCode);
      toast({
        title: 'Copied',
        description: 'Share code copied to clipboard',
      });
    }
  };

  const handleDownloadShareQR = () => {
    if (generatedShare?.qr_data_url) {
      const link = document.createElement('a');
      link.href = generatedShare.qr_data_url;
      link.download = `credential-share-${generatedShare.shortCode}.png`;
      link.click();
    }
  };

  const handleCloseShareDialog = () => {
    setShareDialogOpen(false);
    setSelectedFields([]);
    setShareStep('fields');
    setGeneratedShare(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-500">Loading credential...</div>
      </div>
    );
  }

  if (!credential) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-500">Credential not found</div>
      </div>
    );
  }

  const statusColors: Record<string, string> = {
    active: 'bg-green-100 text-green-800',
    expired: 'bg-red-100 text-red-800',
    revoked: 'bg-gray-100 text-gray-800',
    suspended: 'bg-yellow-100 text-yellow-800',
  };

  const accessStatusColors: Record<string, string> = {
    active: 'bg-green-50 border-green-200',
    expired: 'bg-gray-50 border-gray-200',
    revoked: 'bg-red-50 border-red-200',
  };

  const accessStatusBadgeColors: Record<string, string> = {
    active: 'bg-green-100 text-green-800',
    expired: 'bg-gray-100 text-gray-800',
    revoked: 'bg-red-100 text-red-800',
  };

  return (
    <div className="p-3 xs:p-4 sm:p-6 md:p-8 space-y-4 xs:space-y-5 sm:space-y-6">
      {/* Header - Mobile-first responsive */}
      <div className="flex flex-col xs:flex-row xs:items-start xs:justify-between gap-3 xs:gap-4">
        <div className="flex items-start gap-2 xs:gap-3 sm:gap-4 flex-1 min-w-0">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/holder/credentials')}
            className="flex-shrink-0 h-9 w-9 xs:h-10 xs:w-10"
          >
            <ArrowLeft className="w-4 h-4 xs:w-5 xs:h-5" />
          </Button>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl xs:text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-2 xs:gap-2.5">
              <FileText className="text-[#2EC4B6] flex-shrink-0" size={24} />
              <span className="truncate">{credential.type || credential.credential_type || 'Credential'}</span>
            </h1>
            <p className="text-xs xs:text-sm sm:text-base text-gray-600 mt-1 flex items-center gap-1 truncate">
              <Building2 size={14} className="flex-shrink-0" />
              {credential.organization?.name || 'Unknown Organization'}
            </p>
          </div>
        </div>
        <Badge className={`${statusColors[credential.status]} font-semibold text-xs xs:text-sm sm:text-base px-2.5 xs:px-3 py-1 flex-shrink-0`}>
          {credential.status}
        </Badge>
      </div>

      {/* Main content - Mobile-first responsive grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 xs:gap-5 sm:gap-6">
        {/* Left: Credential Template Card */}
        <div className="lg:col-span-2 space-y-3 xs:space-y-4">
          {/* Professional Credential Card - Responsive */}
          <Card className="border-2 border-[#2EC4B6]/20 shadow-xl overflow-hidden">
            {/* Header with gradient - Responsive padding */}
            <CardHeader className="bg-gradient-to-r from-[#2EC4B6] via-[#1ABC9C] to-[#1ABC9C] text-white pb-6 xs:pb-7 sm:pb-8">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-xl xs:text-2xl sm:text-3xl text-white font-bold truncate">
                    {credential.type || credential.credential_type || 'Credential'}
                  </CardTitle>
                  <p className="text-[#2EC4B6]/30 mt-1.5 xs:mt-2 text-xs xs:text-sm">Digital Credential Document</p>
                </div>
                <CheckCircle size={32} className="text-white flex-shrink-0 hidden xs:block" />
                <CheckCircle size={24} className="text-white flex-shrink-0 xs:hidden" />
              </div>
            </CardHeader>

            <CardContent className="pt-5 xs:pt-6 sm:pt-8 space-y-0">
              {/* Document Header - Responsive */}
              <div className="border-b-4 border-gray-300 pb-4 xs:pb-5 sm:pb-6 mb-4 xs:mb-5 sm:mb-6">
                <h2 className="text-lg xs:text-xl sm:text-2xl font-bold text-gray-900 mb-3 xs:mb-4">CREDENTIAL DOCUMENT</h2>
                <div className="space-y-1.5 xs:space-y-2">
                  <div className="flex flex-col xs:flex-row xs:justify-between xs:items-center gap-1 xs:gap-2">
                    <span className="text-gray-700 font-medium text-xs xs:text-sm">Issuer:</span>
                    <span className="text-gray-900 font-bold text-xs xs:text-sm xs:text-right">{credential.organization?.name || 'Unknown Organization'}</span>
                  </div>
                  <div className="flex flex-col xs:flex-row xs:justify-between xs:items-center gap-1 xs:gap-2">
                    <span className="text-gray-700 font-medium text-xs xs:text-sm">Credential ID:</span>
                    <span className="text-gray-900 font-mono text-[10px] xs:text-xs break-all xs:text-right">{credential.id || '—'}</span>
                  </div>
                </div>
              </div>

              {/* Holder Information Section - Responsive */}
              {credential.claims && Object.keys(credential.claims).length > 0 && (
                <div className="border-b-2 border-gray-300 pb-4 xs:pb-5 sm:pb-6 mb-4 xs:mb-5 sm:mb-6">
                  <h3 className="text-base xs:text-lg font-bold text-gray-900 mb-3 xs:mb-4 pb-2 border-b-2 border-gray-200">Holder Information</h3>
                  <div className="space-y-2 xs:space-y-3">
                    {Object.entries(credential.claims).map(([key, value]) => (
                      <div key={key} className="flex flex-col xs:flex-row xs:justify-between xs:items-center py-1.5 xs:py-2 border-b border-gray-100 gap-1 xs:gap-2">
                        <span className="text-gray-700 font-medium text-xs xs:text-sm">{formatFieldLabel(key)}:</span>
                        <span className="text-gray-900 font-semibold text-xs xs:text-sm xs:text-right">{formatFieldValue(value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Validity Section - Responsive */}
              <div className="border-b-2 border-gray-300 pb-4 xs:pb-5 sm:pb-6 mb-4 xs:mb-5 sm:mb-6">
                <h3 className="text-base xs:text-lg font-bold text-gray-900 mb-3 xs:mb-4 pb-2 border-b-2 border-gray-200">Validity</h3>
                <div className="space-y-2 xs:space-y-3">
                  <div className="flex flex-col xs:flex-row xs:justify-between xs:items-center py-1.5 xs:py-2 border-b border-gray-100 gap-1 xs:gap-2">
                    <span className="text-gray-700 font-medium text-xs xs:text-sm">Issued Date:</span>
                    <span className="text-gray-900 font-semibold text-xs xs:text-sm xs:text-right">
                      {formatDate(credential.issued_at)}
                    </span>
                  </div>
                  <div className="flex flex-col xs:flex-row xs:justify-between xs:items-center py-1.5 xs:py-2 gap-1 xs:gap-2">
                    <span className="text-gray-700 font-medium text-xs xs:text-sm">Expiration:</span>
                    <span className="text-gray-900 font-semibold text-xs xs:text-sm xs:text-right">
                      {credential.expires_at ? formatDate(credential.expires_at) : 'No Expiry'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Issuer Information Section - Responsive */}
              {credential.organization && (
                <div className="border-b-2 border-gray-300 pb-4 xs:pb-5 sm:pb-6 mb-4 xs:mb-5 sm:mb-6">
                  <h3 className="text-base xs:text-lg font-bold text-gray-900 mb-3 xs:mb-4 pb-2 border-b-2 border-gray-200">Issuer Information</h3>
                  <div className="space-y-2 xs:space-y-3">
                    <div className="flex flex-col xs:flex-row xs:justify-between xs:items-center py-1.5 xs:py-2 border-b border-gray-100 gap-1 xs:gap-2">
                      <span className="text-gray-700 font-medium text-xs xs:text-sm">Organization Name:</span>
                      <span className="text-gray-900 font-semibold text-xs xs:text-sm xs:text-right">{credential.organization.name || '—'}</span>
                    </div>
                    {credential.organization.type && (
                      <div className="flex flex-col xs:flex-row xs:justify-between xs:items-center py-1.5 xs:py-2 border-b border-gray-100 gap-1 xs:gap-2">
                        <span className="text-gray-700 font-medium text-xs xs:text-sm">Organization Type:</span>
                        <span className="text-gray-900 font-semibold text-xs xs:text-sm xs:text-right">{credential.organization.type}</span>
                      </div>
                    )}
                    {credential.organization.id && (
                      <div className="flex flex-col xs:flex-row xs:justify-between xs:items-center py-1.5 xs:py-2 gap-1 xs:gap-2">
                        <span className="text-gray-700 font-medium text-xs xs:text-sm">Organization ID:</span>
                        <span className="text-gray-900 font-mono text-[10px] xs:text-xs break-all xs:text-right">{credential.organization.id}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Credential Data Section - Responsive */}
              <div className="border-b-2 border-gray-300 pb-4 xs:pb-5 sm:pb-6">
                <h3 className="text-base xs:text-lg font-bold text-gray-900 mb-3 xs:mb-4 pb-2 border-b-2 border-gray-200">Credential Data</h3>
                <div className="space-y-2 xs:space-y-3">
                  <div className="flex flex-col xs:flex-row xs:justify-between xs:items-center py-1.5 xs:py-2 border-b border-gray-100 gap-1 xs:gap-2">
                    <span className="text-gray-700 font-medium text-xs xs:text-sm">Credential Type:</span>
                    <span className="text-gray-900 font-semibold text-xs xs:text-sm xs:text-right">{credential.type || credential.credential_type || '—'}</span>
                  </div>
                  {credential.format && (
                    <div className="flex flex-col xs:flex-row xs:justify-between xs:items-center py-1.5 xs:py-2 gap-1 xs:gap-2">
                      <span className="text-gray-700 font-medium text-xs xs:text-sm">Format:</span>
                      <span className="text-gray-900 font-semibold text-xs xs:text-sm xs:text-right">{credential.format}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Metadata Section - Responsive */}
              {(credential.metadata?.description || (credential.metadata?.tags && credential.metadata.tags.length > 0)) && (
                <div className="pt-4 xs:pt-5 sm:pt-6">
                  {credential.metadata?.description && (
                    <div className="mb-3 xs:mb-4 p-3 xs:p-4 bg-blue-50 border-l-4 border-blue-400 rounded">
                      <p className="text-[10px] xs:text-xs font-bold text-blue-600 uppercase mb-1.5 xs:mb-2">Description</p>
                      <p className="text-xs xs:text-sm text-blue-900">{credential.metadata.description}</p>
                    </div>
                  )}
                  {credential.metadata?.tags && credential.metadata.tags.length > 0 && (
                    <div>
                      <p className="text-[10px] xs:text-xs font-bold text-gray-600 uppercase mb-2 xs:mb-3">Tags</p>
                      <div className="flex flex-wrap gap-1.5 xs:gap-2">
                        {credential.metadata.tags.map((tag: string) => (
                          <Badge key={tag} variant="outline" className="text-[10px] xs:text-xs bg-gray-100">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Sidebar - Mobile-first responsive */}
        <div className="space-y-3 xs:space-y-4">
          {/* QR Code Card - Responsive */}
          <Card className="border-2 border-[#2EC4B6]/20">
            <CardHeader className="bg-gradient-to-r from-[#2EC4B6]/10 to-transparent pb-3 xs:pb-4">
              <CardTitle className="text-sm xs:text-base flex items-center gap-1.5 xs:gap-2">
                <QrCode className="w-4 h-4 xs:w-5 xs:h-5 text-[#2EC4B6]" />
                Credential QR Code
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 xs:space-y-4">
              {qrCode && !isGeneratingQR ? (
                <>
                  <div className="flex justify-center p-3 xs:p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <img src={qrCode} alt="Credential QR Code" className="w-32 h-32 xs:w-40 xs:h-40" />
                  </div>
                  <Button
                    size="sm"
                    onClick={handleDownloadQR}
                    className="w-full bg-[#2EC4B6] hover:bg-[#1ABC9C] gap-2 h-9 xs:h-10 text-xs xs:text-sm"
                  >
                    <Download className="w-3.5 h-3.5 xs:w-4 xs:h-4" />
                    Download QR
                  </Button>
                </>
              ) : (
                <div className="flex items-center justify-center py-6 xs:py-8 text-gray-500 text-xs xs:text-sm">
                  {isGeneratingQR ? 'Generating QR code...' : 'QR code unavailable'}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Actions Card - Responsive */}
          <Card>
            <CardHeader className="pb-3 xs:pb-4">
              <CardTitle className="text-sm xs:text-base">Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5 xs:space-y-2">
              <Button
                onClick={handleShareCredential}
                className="w-full justify-start gap-2 bg-[#2EC4B6] hover:bg-[#1ABC9C] h-9 xs:h-10 text-xs xs:text-sm"
              >
                <Share2 className="w-3.5 h-3.5 xs:w-4 xs:h-4" />
                Share Credential
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2 h-9 xs:h-10 text-xs xs:text-sm">
                <Download className="w-3.5 h-3.5 xs:w-4 xs:h-4" />
                Download
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 h-9 xs:h-10 text-xs xs:text-sm"
              >
                <Trash2 className="w-3.5 h-3.5 xs:w-4 xs:h-4" />
                Delete
              </Button>
            </CardContent>
          </Card>

          {/* Credential ID Card - Responsive */}
          <Card>
            <CardHeader className="pb-3 xs:pb-4">
              <CardTitle className="text-sm xs:text-base">Credential ID</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5 xs:space-y-2">
              <p className="text-[10px] xs:text-xs font-mono text-gray-600 break-all bg-gray-50 p-2 xs:p-2.5 rounded border border-gray-200">
                {credential.id}
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={handleCopyCredentialId}
                className="w-full gap-2 h-8 xs:h-9 text-xs xs:text-sm"
              >
                <Copy className="w-3.5 h-3.5 xs:w-4 xs:h-4" />
                Copy ID
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Access History Section - Mobile-first responsive */}
      <Card className="border-2 border-[#2EC4B6]/20">
        <CardHeader className="bg-gradient-to-r from-[#2EC4B6]/10 to-transparent pb-3 xs:pb-4">
          <CardTitle className="flex items-center gap-1.5 xs:gap-2 text-base xs:text-lg">
            <Users className="w-4 h-4 xs:w-5 xs:h-5 text-[#2EC4B6]" />
            Access & Sharing History
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 xs:pt-5 sm:pt-6">
          <Tabs defaultValue="active" className="w-full">
            <TabsList className="grid w-full grid-cols-3 h-auto">
              <TabsTrigger value="active" className="text-[10px] xs:text-xs sm:text-sm py-2 xs:py-2.5">
                Active ({accessRecords.filter(r => r.status === 'active').length})
              </TabsTrigger>
              <TabsTrigger value="expired" className="text-[10px] xs:text-xs sm:text-sm py-2 xs:py-2.5">
                Expired ({accessRecords.filter(r => r.status === 'expired').length})
              </TabsTrigger>
              <TabsTrigger value="revoked" className="text-[10px] xs:text-xs sm:text-sm py-2 xs:py-2.5">
                Revoked ({accessRecords.filter(r => r.status === 'revoked').length})
              </TabsTrigger>
            </TabsList>

            {/* Active Access - Responsive */}
            <TabsContent value="active" className="space-y-2.5 xs:space-y-3 mt-3 xs:mt-4">
              {accessRecords.filter(r => r.status === 'active').length > 0 ? (
                accessRecords.filter(r => r.status === 'active').map(record => (
                  <div key={record.id} className={`p-3 xs:p-4 rounded-lg border-2 ${accessStatusColors[record.status]}`}>
                    <div className="flex items-start justify-between gap-2 xs:gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 xs:gap-2 mb-1.5 xs:mb-2 flex-wrap">
                          <Eye className="w-3.5 h-3.5 xs:w-4 xs:h-4 text-green-600 flex-shrink-0" />
                          <p className="font-semibold text-gray-900 text-xs xs:text-sm truncate">{record.verifierName}</p>
                          <Badge className={`${accessStatusBadgeColors[record.status]} text-[10px] xs:text-xs`}>Active</Badge>
                        </div>
                        <p className="text-xs xs:text-sm text-gray-600 mb-1.5 xs:mb-2 line-clamp-2">{record.purpose}</p>
                        <div className="flex flex-col xs:flex-row xs:gap-3 gap-1 text-[10px] xs:text-xs text-gray-600">
                          <span>Shared: {new Date(record.sharedAt).toLocaleDateString()}</span>
                          <span>Expires: {new Date(record.expiresAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <Lock className="w-4 h-4 xs:w-5 xs:h-5 text-green-600 flex-shrink-0" />
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-xs xs:text-sm p-3 xs:p-4 bg-gray-50 rounded-lg text-center">No active shares</p>
              )}
            </TabsContent>

            {/* Expired Access - Responsive */}
            <TabsContent value="expired" className="space-y-2.5 xs:space-y-3 mt-3 xs:mt-4">
              {accessRecords.filter(r => r.status === 'expired').length > 0 ? (
                accessRecords.filter(r => r.status === 'expired').map(record => (
                  <div key={record.id} className={`p-3 xs:p-4 rounded-lg border-2 opacity-60 ${accessStatusColors[record.status]}`}>
                    <div className="flex items-start justify-between gap-2 xs:gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 xs:gap-2 mb-1.5 xs:mb-2 flex-wrap">
                          <Eye className="w-3.5 h-3.5 xs:w-4 xs:h-4 text-gray-400 flex-shrink-0" />
                          <p className="font-semibold text-gray-900 text-xs xs:text-sm truncate">{record.verifierName}</p>
                          <Badge className={`${accessStatusBadgeColors[record.status]} text-[10px] xs:text-xs`}>Expired</Badge>
                        </div>
                        <p className="text-xs xs:text-sm text-gray-600 mb-1.5 xs:mb-2 line-clamp-2">{record.purpose}</p>
                        <div className="flex flex-col xs:flex-row xs:gap-3 gap-1 text-[10px] xs:text-xs text-gray-600">
                          <span>Shared: {new Date(record.sharedAt).toLocaleDateString()}</span>
                          <span>Expired: {new Date(record.expiresAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-xs xs:text-sm p-3 xs:p-4 bg-gray-50 rounded-lg text-center">No expired shares</p>
              )}
            </TabsContent>

            {/* Revoked Access - Responsive */}
            <TabsContent value="revoked" className="space-y-2.5 xs:space-y-3 mt-3 xs:mt-4">
              {accessRecords.filter(r => r.status === 'revoked').length > 0 ? (
                accessRecords.filter(r => r.status === 'revoked').map(record => (
                  <div key={record.id} className={`p-3 xs:p-4 rounded-lg border-2 opacity-60 ${accessStatusColors[record.status]}`}>
                    <div className="flex items-start justify-between gap-2 xs:gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 xs:gap-2 mb-1.5 xs:mb-2 flex-wrap">
                          <Eye className="w-3.5 h-3.5 xs:w-4 xs:h-4 text-red-400 flex-shrink-0" />
                          <p className="font-semibold text-gray-900 text-xs xs:text-sm truncate">{record.verifierName}</p>
                          <Badge className={`${accessStatusBadgeColors[record.status]} text-[10px] xs:text-xs`}>Revoked</Badge>
                        </div>
                        <p className="text-xs xs:text-sm text-gray-600 mb-1.5 xs:mb-2 line-clamp-2">{record.purpose}</p>
                        <div className="flex flex-col xs:flex-row xs:gap-3 gap-1 text-[10px] xs:text-xs text-gray-600">
                          <span>Shared: {new Date(record.sharedAt).toLocaleDateString()}</span>
                          <span>Revoked: {new Date(record.expiresAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-xs xs:text-sm p-3 xs:p-4 bg-gray-50 rounded-lg text-center">No revoked shares</p>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Share Credential Dialog */}
      <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
        <DialogContent className="max-w-full xs:max-w-lg sm:max-w-2xl lg:max-w-4xl mx-3 xs:mx-auto max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg xs:text-xl sm:text-2xl">Share Credential</DialogTitle>
            <DialogDescription className="text-xs xs:text-sm">
              {shareStep === 'fields' && 'Select which information to share'}
              {shareStep === 'generated' && 'Your credential is ready to share'}
            </DialogDescription>
          </DialogHeader>

          {credential && (
            <>
              {/* Step 1: Select Fields */}
              {shareStep === 'fields' && (
                <div className="space-y-4 xs:space-y-5 sm:space-y-6">
                  {/* Credential Document Card */}
                  <Card className="border-2 border-[#2EC4B6]/20 shadow-lg">
                    <CardHeader className="bg-gradient-to-r from-[#2EC4B6] via-[#1ABC9C] to-[#1ABC9C] text-white pb-4 xs:pb-5 sm:pb-6">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-base xs:text-lg sm:text-xl text-white font-bold truncate">
                            {credential.type || credential.credential_type || 'Credential'}
                          </CardTitle>
                          <p className="text-white/70 mt-1 text-xs xs:text-sm">Digital Credential Document</p>
                        </div>
                        <CheckCircle2 className="w-6 h-6 xs:w-7 xs:h-7 sm:w-8 sm:h-8 text-white flex-shrink-0" />
                      </div>
                    </CardHeader>
                    <CardContent className="pt-4 xs:pt-5 sm:pt-6 space-y-3 xs:space-y-4">
                      <div className="border-b-2 border-gray-300 pb-3 xs:pb-4">
                        <h3 className="text-sm xs:text-base font-bold text-gray-900 mb-2 xs:mb-3">CREDENTIAL INFORMATION</h3>
                        <div className="space-y-1.5 xs:space-y-2">
                          <div className="flex justify-between items-center text-xs xs:text-sm">
                            <span className="text-gray-700 font-medium">Issuer:</span>
                            <span className="text-gray-900 font-bold">{credential.organization?.name || 'Unknown'}</span>
                          </div>
                          <div className="flex justify-between items-center text-xs xs:text-sm">
                            <span className="text-gray-700 font-medium">Issued:</span>
                            <span className="text-gray-900 font-semibold">
                              {credential.issued_at ? new Date(credential.issued_at).toLocaleDateString() : 'N/A'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Field Selection */}
                  <div className="space-y-2 xs:space-y-3">
                    <Label className="text-sm xs:text-base font-semibold">Select Fields to Share</Label>
                    <p className="text-xs xs:text-sm text-gray-600">Choose which information the verifier can see</p>
                    <div className="space-y-2 max-h-48 xs:max-h-60 overflow-y-auto border-2 rounded-lg p-3 xs:p-4 bg-gray-50">
                      {Object.keys(credential.claims || {}).length > 0 ? (
                        Object.keys(credential.claims || {}).map(field => (
                          <div key={field} className="flex items-center gap-2 xs:gap-3 p-2 hover:bg-white rounded transition-colors">
                            <Checkbox
                              id={field}
                              checked={selectedFields.includes(field)}
                              onCheckedChange={() => toggleField(field)}
                              className="flex-shrink-0"
                            />
                            <Label htmlFor={field} className="cursor-pointer capitalize font-medium text-gray-700 flex-1 text-xs xs:text-sm">
                              {field.replace(/_/g, ' ')}
                            </Label>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs xs:text-sm text-gray-500 text-center py-4">No fields available</p>
                      )}
                    </div>
                    {selectedFields.length > 0 && (
                      <p className="text-xs text-green-600 mt-2">✓ {selectedFields.length} field(s) selected</p>
                    )}
                  </div>

                  {/* Expiration */}
                  <div className="space-y-1.5 xs:space-y-2">
                    <Label className="text-sm xs:text-base font-semibold">Expiration Period</Label>
                    <select
                      value={expiresIn}
                      onChange={(e) => setExpiresIn(e.target.value)}
                      className="w-full px-2.5 xs:px-3 py-2 xs:py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2EC4B6] text-xs xs:text-sm"
                    >
                      <option value="1">1 Day</option>
                      <option value="7">7 Days</option>
                      <option value="30">30 Days</option>
                      <option value="90">90 Days</option>
                    </select>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col xs:flex-row gap-2 xs:gap-3 pt-3 xs:pt-4 border-t">
                    <Button
                      variant="outline"
                      onClick={handleCloseShareDialog}
                      className="w-full xs:flex-1 h-10 xs:h-11 text-xs xs:text-sm"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleGenerateShare}
                      disabled={selectedFields.length === 0 || isGenerating}
                      className="w-full xs:flex-1 bg-[#2EC4B6] hover:bg-[#1ABC9C] font-semibold h-10 xs:h-11 text-xs xs:text-sm"
                    >
                      {isGenerating ? 'Creating...' : 'Generate Share'}
                    </Button>
                  </div>
                </div>
              )}

              {/* Step 2: Share Generated */}
              {shareStep === 'generated' && generatedShare && (
                <div className="space-y-4 xs:space-y-5 sm:space-y-6">
                  {/* QR Code */}
                  <div className="flex flex-col items-center space-y-2 xs:space-y-3">
                    <div className="bg-white p-3 xs:p-4 rounded-lg border-2 border-[#2EC4B6]/20">
                      <img
                        src={generatedShare.qr_data_url}
                        alt="Share QR Code"
                        className="w-32 h-32 xs:w-40 xs:h-40 sm:w-48 sm:h-48"
                      />
                    </div>
                    <p className="text-xs xs:text-sm text-gray-600">Scan to verify credential</p>
                  </div>

                  {/* Share Options */}
                  <div className="space-y-2.5 xs:space-y-3">
                    <div className="space-y-1.5 xs:space-y-2">
                      <Label className="text-xs xs:text-sm font-semibold">Share Link</Label>
                      <div className="flex gap-1.5 xs:gap-2">
                        <Input
                          value={generatedShare.url}
                          readOnly
                          className="bg-gray-50 text-xs xs:text-sm h-9 xs:h-10"
                        />
                        <Button
                          size="icon"
                          onClick={handleCopyLink}
                          className="bg-[#2EC4B6] hover:bg-[#1ABC9C] h-9 w-9 xs:h-10 xs:w-10 flex-shrink-0"
                        >
                          <Copy className="w-3.5 h-3.5 xs:w-4 xs:h-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-1.5 xs:space-y-2">
                      <Label className="text-xs xs:text-sm font-semibold">Share Code</Label>
                      <div className="flex gap-1.5 xs:gap-2">
                        <Input
                          value={generatedShare.shortCode}
                          readOnly
                          className="bg-gray-50 text-xs xs:text-sm font-mono font-bold h-9 xs:h-10"
                        />
                        <Button
                          size="icon"
                          onClick={handleCopyCode}
                          className="bg-[#2EC4B6] hover:bg-[#1ABC9C] h-9 w-9 xs:h-10 xs:w-10 flex-shrink-0"
                        >
                          <Copy className="w-3.5 h-3.5 xs:w-4 xs:h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Expiry Info */}
                  <div className="p-2.5 xs:p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-xs xs:text-sm text-blue-900 flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 xs:w-4 xs:h-4 flex-shrink-0" />
                      <span>Expires {new Date(generatedShare.expiresAt).toLocaleDateString()}</span>
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col xs:flex-row gap-2 xs:gap-3 pt-3 xs:pt-4 border-t">
                    <Button
                      variant="outline"
                      onClick={handleDownloadShareQR}
                      className="w-full xs:flex-1 gap-2 h-10 xs:h-11 text-xs xs:text-sm"
                    >
                      <Download className="w-3.5 h-3.5 xs:w-4 xs:h-4" />
                      Download QR
                    </Button>
                    <Button
                      onClick={handleCloseShareDialog}
                      className="w-full xs:flex-1 bg-[#2EC4B6] hover:bg-[#1ABC9C] font-semibold h-10 xs:h-11 text-xs xs:text-sm"
                    >
                      Done
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
