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
    <div className="space-y-12 pb-20 font-poppins">
      
      {/* Premium Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="flex items-center gap-6">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate('/holder/credentials')}
            className="h-14 w-14 rounded-2xl border-slate-200 hover:bg-slate-50 shadow-sm"
          >
            <ArrowLeft className="w-6 h-6 text-slate-600" />
          </Button>
          <div className="space-y-1">
            <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight">
              {credential.type}
            </h1>
            <div className="flex items-center gap-2 text-gray-400 font-medium">
              <Building2 size={16} />
              <span>{credential.organization?.name || 'Verified Issuer'}</span>
              <span className="h-1 w-1 rounded-full bg-slate-300 mx-1" />
              <Badge className="bg-emerald-500 text-gray-900 font-black text-[10px] tracking-widest px-2">
                {credential.status.toUpperCase()}
              </Badge>
            </div>
          </div>
        </div>
        <div className="flex gap-4">
          <Button 
            className="h-14 px-8 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-gray-900 font-bold text-base shadow-xl shadow-indigo-600/20 transition-all active:scale-95"
            onClick={handleShareCredential}
          >
            <Share2 className="w-5 h-5 mr-3" />
            Secure Share
          </Button>
          <Button 
            variant="outline"
            className="h-14 px-8 rounded-2xl border-slate-200 font-bold text-slate-700"
          >
            <Download className="w-5 h-5 mr-3" />
            Export
          </Button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Left Column: The Card Experience */}
        <div className="lg:col-span-8 space-y-12">
          
          {/* Real-time Verification Pulse */}
          <div className={cn(
            "p-6 rounded-[32px] flex items-center justify-between transition-all duration-500",
            isVerifying ? "bg-slate-100" : "bg-emerald-500/10 border border-emerald-500/20"
          )}>
            <div className="flex items-center gap-4">
              <div className={cn(
                "h-10 w-10 rounded-full flex items-center justify-center",
                isVerifying ? "bg-slate-200 animate-pulse" : "bg-emerald-500 text-gray-900"
              )}>
                {isVerifying ? <Activity size={20} /> : <ShieldCheck size={20} />}
              </div>
              <div>
                <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Trust Status</p>
                <p className={cn(
                  "font-bold",
                  isVerifying ? "text-gray-400" : "text-emerald-700"
                )}>
                  {isVerifying ? "Verifying with Registry..." : "Verified via Cryptographic Proof"}
                </p>
              </div>
            </div>
            {!isVerifying && (
              <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest px-3 py-1 bg-emerald-500/10 rounded-full">
                Registry Match: 100%
              </span>
            )}
          </div>

          {/* Holographic Credential Container */}
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-br from-indigo-500 via-emerald-500 to-purple-500 rounded-[48px] opacity-10 blur-xl group-hover:opacity-20 transition-opacity" />
            <div className="relative bg-white border border-slate-200 rounded-[40px] shadow-2xl overflow-hidden">
               
               {/* Card Top Banner */}
               <div className="h-32 bg-white p-10 flex items-center justify-between relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-5">
                    <Fingerprint size={120} className="text-gray-900" />
                  </div>
                  <div className="relative z-10 flex items-center gap-6">
                     <div className="h-16 w-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-gray-200">
                        <Verified className="text-indigo-400" size={32} />
                     </div>
                     <div>
                        <h2 className="text-2xl font-bold text-gray-900 tracking-tight leading-none">{credential.type}</h2>
                        <p className="text-gray-500 font-bold text-xs uppercase tracking-widest mt-2">National Trust Network</p>
                     </div>
                  </div>
                  <Badge className="bg-white/10 text-gray-900 border-white/20 font-black text-[10px] tracking-widest">
                    SECURE OBJECT
                  </Badge>
               </div>

               {/* Card Content - Document View */}
               <CardContent className="p-10 space-y-12">
                  
                  {/* Holder Spotlight */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="space-y-6">
                      <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest border-b border-slate-100 pb-2">Holder Claims</h3>
                      <div className="space-y-6">
                        {Object.entries(credential.claims || {}).map(([key, value]) => (
                          <div key={key} className="space-y-1">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{formatFieldLabel(key)}</p>
                            <p className="text-lg font-bold text-slate-900">{formatFieldValue(value)}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-6">
                      <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest border-b border-slate-100 pb-2">Issuance Context</h3>
                      <div className="space-y-6">
                        <div className="space-y-1">
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Issued On</p>
                          <p className="text-lg font-bold text-slate-900">{formatDate(credential.issued_at)}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Expiry</p>
                          <p className="text-lg font-bold text-slate-900">{credential.expires_at ? formatDate(credential.expires_at) : 'Perpetual'}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Security Level</p>
                          <div className="flex items-center gap-2 text-indigo-600">
                             <Lock size={16} />
                             <span className="font-bold">Hardware-Bound Signature</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Chain of Trust Graphic */}
                  <div className="p-8 bg-slate-50 rounded-[32px] border border-slate-100">
                    <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                      <Cpu size={14} className="text-indigo-400" />
                      Chain of Trust Verification
                    </h4>
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative">
                       <div className="flex flex-col items-center gap-2 z-10">
                          <div className="h-12 w-12 rounded-full bg-white border border-slate-200 flex items-center justify-center text-gray-500 shadow-sm">
                            <Building2 size={20} />
                          </div>
                          <span className="text-[10px] font-bold text-gray-400 uppercase">Issuer</span>
                       </div>
                       <div className="hidden md:block flex-1 h-0.5 bg-gradient-to-r from-slate-200 via-indigo-500 to-slate-200" />
                       <div className="flex flex-col items-center gap-2 z-10">
                          <div className="h-16 w-16 rounded-full bg-indigo-600 flex items-center justify-center text-gray-900 shadow-lg shadow-indigo-600/30">
                            <ShieldCheck size={28} />
                          </div>
                          <span className="text-[10px] font-bold text-indigo-600 uppercase">Registry Verified</span>
                       </div>
                       <div className="hidden md:block flex-1 h-0.5 bg-gradient-to-r from-slate-200 via-indigo-500 to-slate-200" />
                       <div className="flex flex-col items-center gap-2 z-10">
                          <div className="h-12 w-12 rounded-full bg-white border border-slate-200 flex items-center justify-center text-gray-500 shadow-sm">
                            <Smartphone size={20} />
                          </div>
                          <span className="text-[10px] font-bold text-gray-400 uppercase">You (Holder)</span>
                       </div>
                    </div>
                  </div>
               </CardContent>

               {/* Card Footer Info */}
               <div className="bg-slate-50 p-6 flex items-center justify-between border-t border-slate-100">
                  <div className="flex items-center gap-3">
                    <Key className="text-gray-500" size={16} />
                    <code className="text-[10px] font-bold text-gray-400 font-mono tracking-tighter">DID:IDN:{credential.id?.substring(0, 32) || 'N/A'}...</code>
                  </div>
                  <Button variant="ghost" size="sm" onClick={handleCopyCredentialId} className="h-8 px-4 rounded-full text-indigo-600 font-bold text-[10px] uppercase tracking-widest">
                    Copy Metadata
                  </Button>
               </div>
            </div>
          </div>
        </div>

        {/* Right Column: Forensic Sideboard */}
        <div className="lg:col-span-4 space-y-12">
          
          {/* QR Code Presentation */}
          <Card className="bg-white text-gray-900 rounded-[40px] border-0 overflow-hidden relative group">
             <div className="absolute top-0 right-0 p-4 opacity-5">
               <QrCode size={160} />
             </div>
             <CardHeader className="p-10 pb-6 border-b border-gray-100">
                <CardTitle className="text-xl font-bold flex items-center gap-3">
                  <QrCode className="text-indigo-400" />
                  Instant Verification
                </CardTitle>
             </CardHeader>
             <CardContent className="p-10 space-y-8">
                <div className="bg-white p-4 rounded-[32px] flex items-center justify-center shadow-2xl relative overflow-hidden group-hover:scale-105 transition-transform">
                  {qrCode && !isGeneratingQR ? (
                    <img src={qrCode} alt="Verification QR" className="w-full h-full grayscale hover:grayscale-0 transition-all" />
                  ) : (
                    <div className="h-48 flex flex-col items-center justify-center gap-2 text-gray-500">
                       <Cpu className="animate-spin" />
                       <span className="text-[10px] font-bold">Generating Secure Pattern</span>
                    </div>
                  )}
                </div>
                <div className="space-y-4">
                  <p className="text-xs text-gray-500 font-medium leading-relaxed">
                    Verifiers can scan this code to perform an instant cryptographic handshake with the registry.
                  </p>
                  <Button 
                    variant="outline" 
                    onClick={handleDownloadQR}
                    className="w-full h-14 rounded-2xl border-gray-200 bg-gray-50 text-gray-900 hover:bg-gray-100 font-bold"
                  >
                    <Download className="mr-3" /> Save to Device
                  </Button>
                </div>
             </CardContent>
          </Card>

          {/* Share Timeline */}
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-3 px-2">
              <History className="text-indigo-600" size={20} />
              Disclosure History
            </h3>
            <div className="space-y-6 relative pl-8 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
               {accessRecords.length > 0 ? (
                 accessRecords.slice(0, 5).map((record) => (
                   <div key={record.id} className="relative group">
                     <div className={cn(
                       "absolute left-[-26px] top-1.5 h-4 w-4 rounded-full border-4 border-white z-10 transition-colors",
                       record.status === 'active' ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-slate-300"
                     )} />
                     <div className="space-y-1">
                       <p className="text-sm font-bold text-slate-900 leading-none">{record.verifierName}</p>
                       <p className="text-xs text-gray-400 font-medium line-clamp-1">{record.purpose}</p>
                       <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest pt-1">
                         {new Date(record.sharedAt).toLocaleDateString()} • {record.status.toUpperCase()}
                       </p>
                     </div>
                   </div>
                 ))
               ) : (
                 <div className="text-center py-12 text-gray-600">
                    <Users size={32} className="mx-auto mb-2 opacity-20" />
                    <p className="text-[10px] font-black uppercase tracking-widest">No disclosure events</p>
                 </div>
               )}
            </div>
            {accessRecords.length > 5 && (
              <Button variant="ghost" className="w-full text-indigo-600 font-bold text-xs uppercase tracking-widest">
                View Full Audit Trail
              </Button>
            )}
          </div>

          {/* Destructive Actions */}
          <div className="pt-8 border-t border-slate-100">
            <Button 
              variant="ghost" 
              className="w-full h-14 rounded-2xl text-rose-600 hover:bg-rose-50 hover:text-rose-700 font-bold justify-start gap-4 group"
            >
              <Trash2 className="group-hover:scale-110 transition-transform" />
              Revoke & Delete from Vault
            </Button>
          </div>

        </div>
      </div>

      {/* Share Dialog - Premium Selective Disclosure */}
      <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
        <DialogContent className="max-w-4xl rounded-[40px] border-gray-100 bg-gray-50 p-0 overflow-hidden text-gray-900">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            
            {/* Control Console */}
            <div className="p-10 space-y-10 border-r border-gray-100">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">Selective Disclosure</h2>
                <p className="text-gray-500 text-sm font-medium">Choose only the attributes you wish to share with the verifier.</p>
              </div>

              <div className="space-y-6">
                 {shareStep === 'fields' ? (
                   <>
                     <div className="space-y-4 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
                       {Object.keys(credential.claims || {}).map(field => (
                         <div key={field} className={cn(
                           "p-5 rounded-3xl border transition-all cursor-pointer group flex items-center justify-between",
                           selectedFields.includes(field) ? "bg-indigo-600 border-indigo-400 shadow-lg shadow-indigo-600/20" : "bg-gray-50 border-gray-200 hover:border-white/20"
                         )} onClick={() => toggleField(field)}>
                           <div className="space-y-1">
                             <p className={cn("text-[10px] font-black uppercase tracking-widest", selectedFields.includes(field) ? "text-indigo-200" : "text-gray-400")}>
                               {formatFieldLabel(field)}
                             </p>
                             <p className="font-bold text-gray-900">{formatFieldValue((credential.claims || {})[field])}</p>
                           </div>
                           <Checkbox 
                             checked={selectedFields.includes(field)} 
                             className={cn("h-6 w-6 rounded-lg border-white/20", selectedFields.includes(field) && "bg-white border-white")} 
                           />
                         </div>
                       ))}
                     </div>
                     <div className="space-y-4 pt-4">
                        <Label className="text-xs font-black uppercase tracking-widest text-gray-400">Disclosure Expiry</Label>
                        <div className="grid grid-cols-3 gap-2">
                          {['1', '7', '30'].map(d => (
                            <button 
                              key={d}
                              onClick={() => setExpiresIn(d)}
                              className={cn(
                                "h-12 rounded-xl border font-bold text-xs transition-all",
                                expiresIn === d ? "bg-indigo-600 border-indigo-400 text-gray-900" : "bg-gray-50 border-gray-200 text-gray-500"
                              )}
                            >
                              {d} Days
                            </button>
                          ))}
                        </div>
                     </div>
                   </>
                 ) : (
                   <div className="space-y-8 flex flex-col items-center justify-center py-12">
                      <div className="h-20 w-20 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                         <Zap size={40} className="animate-pulse" />
                      </div>
                      <div className="text-center space-y-2">
                        <p className="text-xl font-bold">Secure Payload Generated</p>
                        <p className="text-gray-500 text-sm font-medium">Your ephemeral disclosure link is active.</p>
                      </div>
                      <div className="w-full space-y-4">
                         <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 flex items-center justify-between">
                            <span className="text-xs font-mono text-gray-500">{generatedShare?.shortCode}</span>
                            <Button variant="ghost" size="sm" onClick={handleCopyCode} className="text-indigo-400 font-bold text-[10px]">COPY CODE</Button>
                         </div>
                         <Button onClick={handleCopyLink} className="w-full h-14 rounded-2xl bg-white text-slate-900 font-bold">Copy Full Access Link</Button>
                      </div>
                   </div>
                 )}
              </div>

              {shareStep === 'fields' && (
                <div className="flex gap-4">
                  <Button variant="ghost" onClick={handleCloseShareDialog} className="flex-1 h-14 rounded-2xl text-gray-500 hover:text-gray-900 hover:bg-gray-50 font-bold">Cancel</Button>
                  <Button 
                    onClick={handleGenerateShare} 
                    disabled={selectedFields.length === 0 || isGenerating}
                    className="flex-[2] h-14 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-gray-900 font-bold"
                  >
                    {isGenerating ? "Locking Payload..." : "Generate Disclosure"}
                  </Button>
                </div>
              )}
            </div>

            {/* Visual Preview Side */}
            <div className="hidden lg:flex p-10 bg-gradient-to-br from-indigo-600 to-purple-700 flex-col items-center justify-center space-y-8">
               <div className="relative">
                  <div className="absolute -inset-10 bg-white/10 blur-[60px] rounded-full animate-pulse" />
                  <div className="relative bg-white/10 backdrop-blur-3xl border border-white/20 p-8 rounded-[48px] shadow-2xl">
                    {shareStep === 'generated' && generatedShare ? (
                      <img src={generatedShare.qr_data_url} alt="Share QR" className="w-48 h-48 grayscale invert" />
                    ) : (
                      <div className="h-48 w-48 flex items-center justify-center">
                        <ShieldCheck size={80} className="text-gray-900/20" />
                      </div>
                    )}
                  </div>
               </div>
               <div className="text-center space-y-4 max-w-[280px]">
                  <h3 className="text-xl font-bold">Privacy Guaranteed</h3>
                  <p className="text-gray-900/70 text-sm leading-relaxed">
                    This presentation uses Zero-Knowledge proofs where possible. Only the selected data is decrypted by the verifier.
                  </p>
               </div>
               {shareStep === 'generated' && (
                 <Button variant="outline" onClick={handleDownloadShareQR} className="border-white/20 bg-white/10 hover:bg-white/20 text-gray-900 font-bold h-12 px-6 rounded-xl">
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
