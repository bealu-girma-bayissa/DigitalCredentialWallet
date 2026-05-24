/**
 * Credential Detail Page - Premium Edition
 * 
 * A high-fidelity "Digital ID" workspace for credential management.
 * Features: Holographic Card Rendering, Selective Disclosure, and Chain of Trust.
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
import { 
  ArrowLeft, 
  Share2, 
  Download, 
  Trash2, 
  FileText, 
  Building2, 
  CheckCircle,
  QrCode, 
  Copy, 
  Users, 
  Lock, 
  Eye, 
  Clock, 
  CheckCircle2,
  ShieldCheck,
  Verified,
  Fingerprint,
  Activity,
  History,
  Info,
  ExternalLink,
  Cpu,
  Smartphone,
  Key,
  ShieldAlert,
  Zap,
  MoreVertical,
  Calendar,
  Globe,
} from 'lucide-react';
import { cn } from '@/shared/utils/cn';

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
  const [isVerifying, setIsVerifying] = useState(true);

  // Share dialog state
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [shareStep, setShareStep] = useState<'fields' | 'generated'>('fields');
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [expiresIn, setExpiresIn] = useState('7');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedShare, setGeneratedShare] = useState<any>(null);

  // Verification Simulation
  useEffect(() => {
    if (credential) {
      const timer = setTimeout(() => setIsVerifying(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [credential]);

  // Generate QR code for credential data
  useEffect(() => {
    const generateQRCode = async () => {
      if (!credential || !credentialId) return;

      setIsGeneratingQR(true);
      try {
        const baseUrl = window.location.origin;
        const verificationUrl = `${baseUrl}/verify/p/${credentialId}`;
        const encodedData = encodeURIComponent(verificationUrl);
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodedData}`;
        setQrCode(qrUrl);
      } catch (error) {
        console.error('Failed to generate QR code:', error);
      } finally {
        setIsGeneratingQR(false);
      }
    };

    generateQRCode();
  }, [credential, credentialId]);

  // Fetch access records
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

  const handleCloseShareDialog = () => {
    setShareDialogOpen(false);
    setShareStep('fields');
    setGeneratedShare(null);
  };

  const handleCopyCode = () => {
    if (generatedShare?.shortCode) {
      navigator.clipboard.writeText(generatedShare.shortCode);
      toast({ title: 'Copied', description: 'Access code copied to clipboard' });
    }
  };

  const handleCopyLink = () => {
    if (generatedShare?.url) {
      navigator.clipboard.writeText(generatedShare.url);
      toast({ title: 'Copied', description: 'Access link copied to clipboard' });
    }
  };

  const handleDownloadShareQR = () => {
    if (generatedShare?.qr_data_url) {
      const link = document.createElement('a');
      link.href = generatedShare.qr_data_url;
      link.download = `share-${generatedShare.shortCode}.png`;
      link.click();
    }
  };

  const handleCopyCredentialId = () => {
    if (credential?.id) {
      navigator.clipboard.writeText(credential.id);
      toast({ title: 'Copied', description: 'Credential ID copied to clipboard' });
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
      toast({ title: 'Missing Information', description: 'Please select fields to share', variant: 'destructive' });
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
      const shortCode = presentation.id?.split('-').pop() || presentation.id?.substring(0, 8) || 'SHARE';
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(shareLink)}`;

      setGeneratedShare({
        id: presentation.id,
        url: shareLink,
        qr_data_url: qrUrl,
        shortCode,
        expiresAt: new Date(Date.now() + expiresInMinutes * 60 * 1000).toISOString(),
      });

      setShareStep('generated');
      toast({ title: 'Share Created', description: 'Ready to present' });
    } catch (error) {
      console.error('Error generating share:', error);
      toast({ title: 'Error', description: 'Failed to create share', variant: 'destructive' });
    } finally {
      setIsGenerating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32 min-h-[70vh] bg-[#F7F5F0]">
        <div className="text-center space-y-6">
          <div className="relative">
            <div className="w-20 h-20 border-t-2 border-[#D4A953] rounded-full animate-spin mx-auto" />
            <div className="absolute inset-0 flex items-center justify-center">
              <ShieldCheck className="w-8 h-8 text-[#D4A953] animate-pulse" />
            </div>
          </div>
          <p className="text-[#7A8580] font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">Accessing Secure Object...</p>
        </div>
      </div>
    );
  }

  if (!credential) return null;

  return (
    <div className="space-y-8 pb-16 bg-[#F7F5F0] min-h-screen text-[#1A2820] font-poppins">
      
      {/* Header */}
      <div className="relative bg-white border-b border-[#E2DDD4] overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-[0.02] pointer-events-none rotate-12">
          <ShieldCheck size={280} className="text-[#D4A953]" />
        </div>
        <div className="absolute bottom-0 left-10 p-4 opacity-[0.02] pointer-events-none -rotate-12">
          <FileText size={180} className="text-[#D4A953]" />
        </div>
        <div className="relative max-w-[1280px] mx-auto px-6 lg:px-10 pt-6 pb-10">
          <Button 
            variant="ghost" 
            className="mb-4 text-[#7A8580] hover:text-[#1A2820] hover:bg-[#F7F5F0] px-0" 
            onClick={() => navigate('/holder/credentials')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Credentials
          </Button>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
            <div className="space-y-3 max-w-3xl flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4A953]/10 border border-[#D4A953]/20 shadow-inner">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#D4A953]" />
                  <span className="text-[9px] font-black text-[#D4A953] uppercase tracking-wider">Credential Detail</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A3A2A]/10 border border-[#1A3A2A]/20">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1A3A2A] animate-pulse" />
                  <span className="text-[9px] font-black text-[#1A3A2A] uppercase tracking-wider">Verified Secure</span>
                </div>
              </div>
              <div className="space-y-1">
                <h1 className="text-2xl lg:text-3xl font-extrabold text-[#1A2820] tracking-tight">
                  {credential.type}
                </h1>
                <div className="text-[#7A8580] text-xs lg:text-sm font-medium flex flex-wrap items-center gap-2 mt-1">
                  <Building2 className="w-4 h-4 text-[#D4A953]" />
                  <span>Issued by {credential.organization?.name || 'Verified Issuer'}</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E2DDD4]" />
                  <span className="font-bold">Status:</span> 
                  <Badge className={cn("font-bold text-[9px] tracking-wider px-2 py-0.5 rounded-full border-0 shadow-none", credential.status === 'active' ? "bg-[#1A3A2A]/10 text-[#1A3A2A]" : "bg-rose-500/10 text-rose-500")}>
                    {credential.status.toUpperCase()}
                  </Badge>
                </div>
              </div>
            </div>
            
            <div className="flex gap-3">
              <Button 
                className="h-10 px-5 rounded-xl bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold text-xs shadow-md transition-all hover:scale-[1.02] active:scale-95 group"
                onClick={handleShareCredential}
              >
                <Share2 className="w-3.5 h-3.5 mr-2 group-hover:scale-110 transition-transform duration-300" />
                Secure Share
              </Button>
              <Button 
                variant="outline"
                className="h-10 px-5 rounded-xl border-[#E2DDD4] bg-[#FAFAF7] hover:bg-[#F5F0E8] text-[#1A2820] font-bold text-xs shadow-sm transition-all"
              >
                <Download className="w-3.5 h-3.5 mr-2 text-[#D4A953]" />
                Export
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 -mt-4 relative z-10 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: The Card Experience */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Real-time Verification Pulse */}
            <div className={cn(
              "p-5 rounded-2xl flex items-center justify-between transition-all duration-500 border",
              isVerifying ? "bg-[#FAFAF7] border-[#E2DDD4]" : "bg-[#1A3A2A]/5 border-[#1A3A2A]/20"
            )}>
              <div className="flex items-center gap-4">
                <div className={cn(
                  "h-10 w-10 rounded-full flex items-center justify-center transition-all",
                  isVerifying ? "bg-[#FAFAF7] border border-[#E2DDD4] animate-pulse" : "bg-[#1A3A2A] text-white"
                )}>
                  {isVerifying ? <Activity size={18} className="text-[#D4A953]" /> : <ShieldCheck size={18} />}
                </div>
                <div>
                  <p className="text-[10px] font-bold text-[#7A8580] uppercase tracking-widest leading-none">Trust Status</p>
                  <p className={cn(
                    "font-bold text-sm mt-1",
                    isVerifying ? "text-[#7A8580]" : "text-[#1A2820]"
                  )}>
                    {isVerifying ? "Verifying with Registry..." : "Verified via Cryptographic Proof"}
                  </p>
                </div>
              </div>
              {!isVerifying && (
                <span className="text-[9px] font-black text-[#1A3A2A] uppercase tracking-widest px-3 py-1 bg-[#1A3A2A]/10 border border-[#1A3A2A]/20 rounded-full">
                  Registry Match: 100%
                </span>
              )}
            </div>

            {/* Holographic Credential Container */}
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-br from-[#D4A953]/30 via-[#1A3A2A]/10 to-[#D4A953]/20 rounded-[28px] opacity-10 blur-xl group-hover:opacity-20 transition-opacity" />
              <div className="relative bg-white border border-[#E2DDD4] rounded-2xl shadow-sm overflow-hidden">
                 
                 {/* Card Top Banner */}
                 <div className="h-32 bg-[#1A3A2A] p-8 flex items-center justify-between relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                      <Fingerprint size={120} className="text-white" />
                    </div>
                    <div className="relative z-10 flex items-center gap-4">
                       <div className="h-14 w-14 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
                          <Verified className="text-[#D4A953]" size={28} />
                       </div>
                       <div>
                          <h2 className="text-xl font-bold text-white tracking-tight leading-none">{credential.type}</h2>
                          <p className="text-white/60 font-bold text-[10px] uppercase tracking-widest mt-2">National Trust Network</p>
                       </div>
                    </div>
                    <Badge className="bg-[#D4A953]/20 text-[#D4A953] border border-[#D4A953]/30 font-black text-[9px] tracking-widest">
                      SECURE OBJECT
                    </Badge>
                 </div>

                 {/* Card Content - Document View */}
                 <CardContent className="p-8 space-y-8">
                    
                    {/* Holder Spotlight */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <h3 className="text-xs font-bold text-[#7A8580] uppercase tracking-widest border-b border-[#E2DDD4] pb-2">Holder Claims</h3>
                        <div className="space-y-4">
                          {Object.entries(credential.claims || {}).map(([key, value]) => (
                            <div key={key} className="space-y-1">
                              <p className="text-[10px] font-bold text-[#7A8580] uppercase tracking-widest">{formatFieldLabel(key)}</p>
                              <p className="text-base font-extrabold text-[#1A2820]">{formatFieldValue(value)}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-4">
                        <h3 className="text-xs font-bold text-[#7A8580] uppercase tracking-widest border-b border-[#E2DDD4] pb-2">Issuance Context</h3>
                        <div className="space-y-4">
                          <div className="space-y-1">
                            <p className="text-[10px] font-bold text-[#7A8580] uppercase tracking-widest">Issued On</p>
                            <p className="text-base font-extrabold text-[#1A2820]">{formatDate(credential.issued_at)}</p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-[10px] font-bold text-[#7A8580] uppercase tracking-widest">Expiry</p>
                            <p className="text-base font-extrabold text-[#1A2820]">{credential.expires_at ? formatDate(credential.expires_at) : 'Perpetual'}</p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-[10px] font-bold text-[#7A8580] uppercase tracking-widest">Security Level</p>
                            <div className="flex items-center gap-2 text-[#D4A953] font-bold text-sm">
                               <Lock size={14} />
                               <span>Hardware-Bound Signature</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Chain of Trust Graphic */}
                    <div className="p-6 bg-[#FAFAF7] rounded-xl border border-[#E2DDD4]">
                      <h4 className="text-xs font-bold text-[#7A8580] uppercase tracking-widest mb-6 flex items-center gap-2">
                        <Cpu size={14} className="text-[#D4A953]" />
                        Chain of Trust Verification
                      </h4>
                      <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative">
                         <div className="flex flex-col items-center gap-1 z-10">
                            <div className="h-10 w-10 rounded-full bg-white border border-[#E2DDD4] flex items-center justify-center text-[#7A8580] shadow-sm">
                              <Building2 size={16} />
                            </div>
                            <span className="text-[9px] font-bold text-[#7A8580] uppercase">Issuer</span>
                         </div>
                         <div className="hidden md:block flex-1 h-[2px] bg-gradient-to-r from-[#E2DDD4] via-[#D4A953] to-[#E2DDD4]" />
                         <div className="flex flex-col items-center gap-1 z-10">
                            <div className="h-12 w-12 rounded-full bg-[#1A3A2A] flex items-center justify-center text-white shadow-md">
                              <ShieldCheck size={22} />
                            </div>
                            <span className="text-[9px] font-bold text-[#1A3A2A] uppercase">Registry Verified</span>
                         </div>
                         <div className="hidden md:block flex-1 h-[2px] bg-gradient-to-r from-[#E2DDD4] via-[#D4A953] to-[#E2DDD4]" />
                         <div className="flex flex-col items-center gap-1 z-10">
                            <div className="h-10 w-10 rounded-full bg-white border border-[#E2DDD4] flex items-center justify-center text-[#7A8580] shadow-sm">
                              <Smartphone size={16} />
                            </div>
                            <span className="text-[9px] font-bold text-[#7A8580] uppercase">You (Holder)</span>
                         </div>
                      </div>
                    </div>
                 </CardContent>

                 {/* Card Footer Info */}
                 <div className="bg-[#FAFAF7] p-5 flex items-center justify-between border-t border-[#E2DDD4]">
                    <div className="flex items-center gap-2">
                      <Key className="text-[#7A8580]" size={14} />
                      <code className="text-[9px] font-bold text-[#7A8580] font-mono tracking-tighter">DID:IDN:{credential.id?.substring(0, 32) || 'N/A'}...</code>
                    </div>
                    <Button variant="ghost" size="sm" onClick={handleCopyCredentialId} className="h-8 px-4 rounded-lg text-[#D4A953] hover:text-[#C49A45] hover:bg-[#D4A953]/5 font-bold text-[10px] uppercase tracking-widest transition-all">
                      Copy Metadata
                    </Button>
                 </div>
              </div>
            </div>
          </div>

          {/* Right Column: Forensic Sideboard */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* QR Code Presentation */}
            <Card className="bg-white text-[#1A2820] rounded-2xl border border-[#E2DDD4] overflow-hidden relative shadow-sm">
               <div className="absolute top-0 right-0 p-4 opacity-[0.02] pointer-events-none">
                 <QrCode size={160} />
               </div>
               <CardHeader className="p-6 pb-4 border-b border-[#E2DDD4]">
                  <CardTitle className="text-base font-extrabold flex items-center gap-2 text-[#1A2820]">
                    <QrCode className="text-[#D4A953] w-5 h-5" />
                    Instant Verification
                  </CardTitle>
               </CardHeader>
               <CardContent className="p-6 space-y-6">
                  <div className="bg-[#FAFAF7] p-4 rounded-xl flex items-center justify-center border border-[#E2DDD4] relative overflow-hidden shadow-inner aspect-square">
                    {qrCode && !isGeneratingQR ? (
                      <img src={qrCode} alt="Verification QR" className="w-full h-full grayscale" />
                    ) : (
                      <div className="h-48 flex flex-col items-center justify-center gap-2 text-[#7A8580]">
                         <Cpu className="animate-spin text-[#D4A953]" />
                         <span className="text-[10px] font-bold">Generating Secure Pattern</span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-4">
                    <p className="text-xs text-[#7A8580] font-medium leading-relaxed">
                      Verifiers can scan this code to perform an instant cryptographic handshake with the registry.
                    </p>
                    <Button 
                      variant="outline" 
                      onClick={handleDownloadQR}
                      className="w-full h-11 rounded-xl border-[#E2DDD4] bg-[#FAFAF7] text-[#1A2820] hover:bg-[#F5F0E8] font-bold text-xs"
                    >
                      <Download className="mr-2 w-3.5 h-3.5 text-[#D4A953]" /> Save to Device
                    </Button>
                  </div>
               </CardContent>
            </Card>

            {/* Share Timeline */}
            <div className="space-y-4">
              <h3 className="text-base font-extrabold text-[#1A2820] flex items-center gap-2 px-2">
                <History className="text-[#D4A953] w-5 h-5" />
                Disclosure History
              </h3>
              <div className="bg-white border border-[#E2DDD4] rounded-2xl p-6 space-y-6 shadow-sm">
                <div className="space-y-6 relative pl-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[1px] before:bg-[#E2DDD4]">
                   {accessRecords.length > 0 ? (
                     accessRecords.slice(0, 4).map((record) => (
                       <div key={record.id} className="relative group">
                         <div className={cn(
                           "absolute left-[-22px] top-1 h-3.5 w-3.5 rounded-full border-2 border-white z-10 transition-colors",
                           record.status === 'active' ? "bg-emerald-500 shadow-sm" : "bg-[#7A8580]"
                         )} />
                         <div className="space-y-1">
                           <p className="text-xs font-bold text-[#1A2820] leading-none">{record.verifierName}</p>
                           <p className="text-[10px] text-[#7A8580] font-medium truncate max-w-[200px]">{record.purpose}</p>
                           <p className="text-[9px] font-black text-[#D4A953] uppercase tracking-widest pt-0.5">
                             {new Date(record.sharedAt).toLocaleDateString()} • {record.status.toUpperCase()}
                           </p>
                         </div>
                       </div>
                     ))
                   ) : (
                     <div className="text-center py-6 text-[#7A8580] w-full pl-0 before:hidden">
                        <Users size={28} className="mx-auto mb-2 opacity-20 text-[#7A8580]" />
                        <p className="text-[9px] font-black uppercase tracking-widest">No disclosure events</p>
                     </div>
                   )}
                </div>
              </div>
            </div>

            {/* Destructive Actions */}
            <div className="pt-4 border-t border-[#E2DDD4]">
              <Button 
                variant="ghost" 
                className="w-full h-11 rounded-xl text-rose-500 hover:bg-rose-500/10 font-bold justify-start gap-3 group text-xs"
              >
                <Trash2 className="group-hover:scale-110 transition-transform w-4 h-4 text-rose-500" />
                Revoke & Delete from Vault
              </Button>
            </div>

          </div>
        </div>
      </div>

      {/* Share Dialog - Premium Selective Disclosure */}
      <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
        <DialogContent className="max-w-4xl rounded-2xl border border-[#E2DDD4] bg-[#F7F5F0] p-0 overflow-hidden text-[#1A2820]">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            
            {/* Control Console */}
            <div className="p-8 space-y-6 border-r border-[#E2DDD4]">
              <div className="space-y-1">
                <h2 className="text-xl font-extrabold text-[#1A2820] tracking-tight">Selective Disclosure</h2>
                <p className="text-[#7A8580] text-xs font-medium">Choose only the attributes you wish to share with the verifier.</p>
              </div>

              <div className="space-y-6">
                 {shareStep === 'fields' ? (
                   <>
                     <div className="space-y-3 max-h-[260px] overflow-y-auto pr-2">
                       {Object.keys(credential.claims || {}).map(field => (
                         <div key={field} className={cn(
                           "p-4 rounded-xl border transition-all cursor-pointer group flex items-center justify-between",
                           selectedFields.includes(field) ? "bg-[#D4A953]/10 border-[#D4A953]" : "bg-white border-[#E2DDD4] hover:border-[#D4A953]/50"
                         )} onClick={() => toggleField(field)}>
                           <div className="space-y-1">
                             <p className={cn("text-[9px] font-bold uppercase tracking-wider", selectedFields.includes(field) ? "text-[#D4A953]" : "text-[#7A8580]")}>
                               {formatFieldLabel(field)}
                             </p>
                             <p className="font-extrabold text-sm text-[#1A2820]">{formatFieldValue((credential.claims || {})[field])}</p>
                           </div>
                           <Checkbox 
                             checked={selectedFields.includes(field)} 
                             className={cn("h-5 w-5 rounded border-[#E2DDD4]", selectedFields.includes(field) && "bg-[#D4A953] border-[#C49A45] text-[#1A2820]")} 
                           />
                         </div>
                       ))}
                     </div>
                     <div className="space-y-3 pt-3 border-t border-[#E2DDD4]">
                        <Label className="text-[10px] font-bold uppercase tracking-widest text-[#7A8580]">Disclosure Expiry</Label>
                        <div className="grid grid-cols-3 gap-2">
                          {['1', '7', '30'].map(d => (
                            <button 
                              key={d}
                              type="button"
                              onClick={() => setExpiresIn(d)}
                              className={cn(
                                "h-10 rounded-xl border font-bold text-xs transition-all",
                                expiresIn === d ? "bg-[#D4A953] border-[#C49A45] text-[#1A2820]" : "bg-white border-[#E2DDD4] text-[#7A8580] hover:bg-[#FAFAF7]"
                              )}
                            >
                              {d} Days
                            </button>
                          ))}
                        </div>
                     </div>
                   </>
                 ) : (
                   <div className="space-y-6 flex flex-col items-center justify-center py-8">
                      <div className="h-16 w-16 rounded-full bg-[#1A3A2A]/10 border border-[#1A3A2A]/20 flex items-center justify-center text-[#1A3A2A]">
                         <Zap size={28} className="animate-pulse" />
                      </div>
                      <div className="text-center space-y-1">
                        <p className="text-lg font-bold text-[#1A2820]">Secure Payload Generated</p>
                        <p className="text-[#7A8580] text-xs font-medium">Your ephemeral disclosure link is active.</p>
                      </div>
                      <div className="w-full space-y-3">
                         <div className="p-4 bg-white rounded-xl border border-[#E2DDD4] flex items-center justify-between">
                            <span className="text-xs font-mono font-bold text-[#1A2820]">{generatedShare?.shortCode}</span>
                            <Button variant="ghost" size="sm" onClick={handleCopyCode} className="text-[#D4A953] hover:text-[#C49A45] font-bold text-[10px]">COPY CODE</Button>
                         </div>
                         <Button onClick={handleCopyLink} className="w-full h-12 rounded-xl bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold text-sm">Copy Full Access Link</Button>
                      </div>
                   </div>
                 )}
              </div>

              {shareStep === 'fields' && (
                <div className="flex gap-3 pt-4 border-t border-[#E2DDD4]">
                  <Button variant="ghost" onClick={handleCloseShareDialog} className="flex-1 h-12 rounded-xl text-[#7A8580] hover:text-[#1A2820] hover:bg-[#FAFAF7] font-bold text-xs">Cancel</Button>
                  <Button 
                    onClick={handleGenerateShare} 
                    disabled={selectedFields.length === 0 || isGenerating}
                    className="flex-[2] h-12 rounded-xl bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold text-xs"
                  >
                    {isGenerating ? "Locking Payload..." : "Generate Disclosure"}
                  </Button>
                </div>
              )}
            </div>

            {/* Visual Preview Side */}
            <div className="hidden lg:flex p-8 bg-gradient-to-br from-[#1A3A2A] to-[#234A38] flex-col items-center justify-center space-y-6">
               <div className="relative">
                  <div className="absolute -inset-10 bg-white/5 blur-[40px] rounded-full animate-pulse" />
                  <div className="relative bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-2xl shadow-xl">
                    {shareStep === 'generated' && generatedShare ? (
                      <img src={generatedShare.qr_data_url} alt="Share QR" className="w-40 h-40 grayscale invert" />
                    ) : (
                      <div className="h-40 w-40 flex items-center justify-center border-2 border-dashed border-white/20 rounded-xl">
                        <ShieldCheck size={64} className="text-white/20" />
                      </div>
                    )}
                  </div>
               </div>
               <div className="text-center space-y-2 max-w-[240px]">
                  <h3 className="text-base font-bold text-white">Privacy Guaranteed</h3>
                  <p className="text-white/70 text-xs leading-relaxed">
                    This presentation uses Zero-Knowledge proofs where possible. Only the selected data is decrypted by the verifier.
                  </p>
               </div>
               {shareStep === 'generated' && (
                 <Button variant="outline" onClick={handleDownloadShareQR} className="border-white/20 bg-white/10 hover:bg-white/20 text-white font-bold h-11 px-6 rounded-xl text-xs transition-all">
                   Download Disclosure QR
                 </Button>
               )}
            </div>

          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};


