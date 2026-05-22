/**
 * Public Verify Page
 * 
 * A verification display page for credential validation with premium Ethiopian branding.
 */

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { baseClient } from '@/core/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { 
  CheckCircle2, 
  AlertCircle, 
  Loader, 
  ArrowRight, 
  Clock, 
  Eye, 
  Share2, 
  Copy, 
  Mail, 
  MessageCircle, 
  Home, 
  Shield, 
  Lock, 
  Zap, 
  Globe, 
  FileText, 
  Building2, 
  Calendar, 
  Info,
  ShieldCheck,
  Fingerprint,
  SearchCheck,
  History,
  ChevronRight,
  RefreshCw,
  Check
 } from 'lucide-react';
import { cn } from '@/shared/utils/cn';

interface CredentialDisclosure {
  credential_id: string;
  credential_uuid: string;
  credential_type: string;
  disclosed_claims: string[];
  issuer_org: string;
  expires_at: string;
  credential_status: string;
}

interface VerificationData {
  verification_result_id: string;
  presentation_id: string;
  holder_did: string;
  status: string;
  verified_claims: Record<string, any>;
  verifier_org_name?: string;
  presentation_disclosed_claims: string[];
  credential_disclosures: CredentialDisclosure[];
  validity_checks: Array<{
    credential_id: string;
    credential_type: string;
    issuer: string;
    checks: Array<{ name: string; status: string; message?: string }>;
  }>;
}

interface PresentationData {
  id: string;
  holder_did: string;
  disclosed_claims_snapshot: string[];
  created_at: string;
  status: string;
  verification_request?: {
    id: string;
    purpose: string;
    expires_at: string;
  };
}

interface ErrorState {
  type: 'not_found' | 'expired' | 'invalid' | 'network' | 'unknown';
  message: string;
  details?: string;
}

export const PublicVerifyPage: React.FC = () => {
  let { presentationId } = useParams<{ presentationId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [verificationData, setVerificationData] = useState<VerificationData | null>(null);
  const [presentation, setPresentation] = useState<PresentationData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<ErrorState | null>(null);
  const [isExpired, setIsExpired] = useState(false);
  const [copied, setCopied] = useState(false);

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(currentUrl);
    setCopied(true);
    toast({ 
      title: 'Success', 
      description: 'Verification link copied to clipboard' 
    });
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    const fetchPresentation = async () => {
      if (!presentationId) {
        setError({
          type: 'invalid',
          message: 'No verification ID provided',
          details: 'Please use a valid verification link.'
        });
        setIsLoading(false);
        return;
      }

      try {
        const verifyResponse = await baseClient.get(`/verification/verify/${presentationId}/`);
        if (verifyResponse.data) {
          setVerificationData(verifyResponse.data);
          setIsExpired(false);
        }
        
        const presentationResponse = await baseClient.get(`/verification/presentations/${presentationId}/`);
        if (presentationResponse.data) {
          setPresentation(presentationResponse.data);
          if (presentationResponse.data.verification_request?.expires_at) {
            const expiryDate = new Date(presentationResponse.data.verification_request.expires_at);
            setIsExpired(new Date() > expiryDate);
          }
        }
      } catch (err: any) {
        setError({
          type: err.response?.status === 404 ? 'not_found' : 'unknown',
          message: 'Verification Unavailable',
          details: 'The system could not verify this credential.'
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchPresentation();
  }, [presentationId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#F7F5F0] via-[#F0EDE5] to-[#E8E4DB] flex flex-col items-center justify-center p-4">
        <div className="relative">
          <div className="w-20 h-20 border-t-2 border-[#D4A953] rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <ShieldCheck className="w-8 h-8 text-[#D4A953] animate-pulse" />
          </div>
        </div>
        <p className="mt-8 text-[#4A5351] font-bold tracking-widest text-[10px] uppercase animate-pulse">
          Verifying Credential...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F9F5F0] via-[#F0EDE5] to-[#E8E4DB] bg-[#F7F5F0] text-[#1A2820]">
      {/* Header - Ethiopian Branding */}
      <header className="sticky top-0 z-50 bg-gradient-to-r from-[#1A3A2A] to-[#234A38] backdrop-blur-xl border-b border-[#D4A953]/15 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-3 group cursor-pointer"
            >
              <img
                src="/ethiologo.png"
                alt="Logo"
                className="h-10 w-10 rounded-xl object-contain shadow-sm"
              />
              <div className="text-left">
                <h1 className="text-lg font-bold text-[#1A2820] leading-none">National Digital Wallet</h1>
                <p className="text-xs font-semibold text-[#D4A953] uppercase tracking-wider">Ethiopia</p>
              </div>
            </button>
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#009A44]/10 border border-[#009A44]/20">
                <ShieldCheck className="w-3.5 h-3.5 text-[#009A44]" />
                <span className="text-[10px] font-bold text-[#009A44] uppercase tracking-wider">Secured Session</span>
              </div>
              <Button variant="ghost" onClick={() => navigate('/')} className="text-[#4A5351] hover:text-[#D4A953] hover:bg-[#D4A953]/10 h-10 w-10 rounded-lg">
                <Home className="w-5 h-5" />
              </Button>
              <Button variant="outline" onClick={() => navigate('/support')} className="border-[#D4A953]/40 text-[#4A5351] hover:border-[#D4A953] hover:text-[#D4A953] rounded-lg">
                Support
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 ">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          
          {/* Left Column: Verification Identity */}
          <div className="lg:col-span-7 space-y-8">
            
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#009A44]/10 border border-[#009A44]/20">
                <SearchCheck className="w-4 h-4 text-[#009A44]" />
                <span className="text-[10px] font-bold text-[#009A44] uppercase tracking-widest">Validation Active</span>
              </div>
              <h1 className="text-3xl lg:text-5xl font-bold text-[#1A2820] tracking-tight leading-tight">
                {isExpired
                  ? 'Verification Link Expired'
                  : error
                    ? 'Verification Unavailable'
                    : verificationData?.status === 'failed'
                      ? 'Verification Failed'
                      : verificationData?.status === 'verified'
                        ? 'Digital Credential Verified'
                        : 'Verification Result'}
              </h1>
              <p className="text-[#4A5351] text-base lg:text-lg font-medium leading-relaxed max-w-2xl">
                {error
                  ? error.details || error.message
                  : verificationData?.status === 'failed'
                    ? 'One or more validity checks did not pass. Review the checks below before trusting this presentation.'
                    : 'This presentation has been cryptographically validated against the official issuer registry.'}
              </p>
            </div>

            {/* Document Cards */}
            {!isExpired && verificationData?.credential_disclosures.map((cred, idx) => (
              <div key={idx} className="relative bg-white border border-[#E2DDD4] rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-all">
                <div className="p-6 lg:p-10 space-y-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-[#7A8580]" />
                        <span className="text-[10px] font-bold text-[#7A8580] uppercase tracking-widest">{cred.issuer_org}</span>
                      </div>
                      <h3 className="text-xl lg:text-2xl font-bold text-[#1A2820]">{cred.credential_type}</h3>
                    </div>
                    <div className="h-14 w-14 rounded-xl bg-[#FAFAF7] flex items-center justify-center border border-[#E2DDD4]">
                      <ShieldCheck className="w-8 h-8 text-[#009A44]" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-[#E2DDD4]">
                    <div className="space-y-4">
                      <h4 className="text-[10px] font-bold text-[#7A8580] uppercase tracking-widest">Disclosed Attributes</h4>
                      <div className="space-y-3">
                        {cred.disclosed_claims.map((claim, cIdx) => (
                          <div key={cIdx} className="flex items-center gap-3">
                            <div className="h-2 w-2 rounded-full bg-[#D4A953]" />
                            <span className="text-sm font-bold text-[#1A2820] capitalize">{claim.replace(/_/g, ' ')}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-4">
                      <h4 className="text-[10px] font-bold text-[#7A8580] uppercase tracking-widest">Lifecycle Status</h4>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-[#4A5351] font-medium">Registry Status</span>
                          <span className="bg-[#EEF7F1] text-[#009A44] border border-[#009A44]/30 font-bold px-3 py-0.5 rounded-full text-[11px]">ACTIVE</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-[#4A5351] font-medium">Valid Until</span>
                          <span className="text-[#1A2820] font-bold">{new Date(cred.expires_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Right Column: Trust Diagnostics */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Chain of Trust */}
            <Card className="bg-white border border-[#E2DDD4] rounded-2xl shadow-md overflow-hidden">
              <CardHeader className="p-5 border-b border-[#E2DDD4] bg-[#FAFAF7]">
                <CardTitle className="text-[#1A2820] text-base flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#009A44]" />
                  Chain of Trust
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 lg:p-8">
                <div className="relative space-y-8">
                  <div className="absolute left-[9px] top-4 bottom-4 w-0.5 bg-[#E2DDD4]" />
                  
                  {[
                    ...(verificationData?.validity_checks?.length
                      ? verificationData.validity_checks.flatMap((vc) =>
                          (vc.checks || []).map((check) => ({
                            title: (check.name || 'check').replace(/_/g, ' '),
                            desc: check.message || '',
                            status: check.status === 'passed' ? 'validated' : 'failed',
                          }))
                        )
                      : [{ title: 'Verification', desc: 'No check details', status: 'active' }]),
                  ].map((step, sIdx) => (
                    <div key={sIdx} className="relative flex items-start gap-4">
                      <div className={cn(
                        "z-10 h-5 w-5 rounded-full flex items-center justify-center border-2",
                        step.status === 'validated'
                          ? "bg-[#009A44] border-[#009A44]"
                          : step.status === 'failed'
                            ? "bg-red-500 border-red-500"
                            : "bg-white border-[#D4A953]"
                      )}>
                        {step.status === 'validated' ? (
                          <Check className="w-3 h-3 text-white" />
                        ) : (
                          <div className="w-1.5 h-1.5 bg-[#D4A953] rounded-full animate-pulse" />
                        )}
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-[#1A2820] leading-none capitalize">{step.title}</p>
                        <p className="text-xs text-[#7A8580] font-medium">{step.desc || 'Validation passed successfully'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Sharing / Actions */}
            {!isExpired && (
              <div className="space-y-3">
                <h4 className="text-[10px] font-bold text-[#7A8580] uppercase tracking-widest px-4">Actions</h4>
                <div className="grid grid-cols-1 gap-3">
                  <Button 
                    onClick={handleCopyLink}
                    className="h-14 rounded-xl bg-[#D4A953] hover:bg-[#C49A45] text-white font-bold text-base shadow-md hover:shadow-lg transition-all"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    {copied ? 'Link Copied' : 'Copy Verification Link'}
                  </Button>
                  <div className="grid grid-cols-2 gap-3">
                    <Button variant="outline" className="h-12 rounded-xl border-[#D6CFC4] text-[#4A5351] hover:bg-[#FAFAF7] font-semibold">
                      <Mail className="w-4 h-4 mr-2 text-[#D4A953]" />
                      Email
                    </Button>
                    <Button variant="outline" className="h-12 rounded-xl border-[#D6CFC4] text-[#4A5351] hover:bg-[#FAFAF7] font-semibold">
                      <MessageCircle className="w-4 h-4 mr-2 text-[#009A44]" />
                      Share
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Technical Metadata */}
            <div className="p-6 bg-[#FAFAF7] border border-[#E2DDD4] rounded-2xl space-y-4">
              <h4 className="text-[10px] font-bold text-[#7A8580] uppercase tracking-widest">Presentation Identity</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[#7A8580] font-medium">Presentation ID</span>
                  <span className="text-[#1A2820] font-mono font-semibold truncate max-w-[150px]">{presentationId}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[#7A8580] font-medium">Holder DID</span>
                  <span className="text-[#1A2820] font-mono font-semibold truncate max-w-[150px]">{presentation?.holder_did}</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* Footer - Ethiopian Branding */}
      <footer className="bg-[#1A2820] text-[#8A9590] py-12 mt-16 border-t border-[#D4A953]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <div className="flex flex-col items-center space-y-4">
            <div className="h-12 w-12 rounded-xl bg-[#D4A953]/10 flex items-center justify-center shadow-md">
              <ShieldCheck className="w-6 h-6 text-[#D4A953]" />
            </div>
            <h2 className="text-xl font-bold text-[#D4A953] max-w-lg leading-tight">
              Powered by National Trust Infrastructure
            </h2>
            <p className="text-[#8A9590] max-w-md mx-auto text-sm leading-relaxed">
              Every credential verified through this platform is protected by bank-grade encryption and standardized W3C decentralized identity protocols.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6 text-[10px] font-bold text-[#7A8580] tracking-widest uppercase">
            <span>Encrypted Session</span>
            <div className="w-1 h-1 rounded-full bg-[#7A8580]" />
            <span>W3C Standard</span>
            <div className="w-1 h-1 rounded-full bg-[#7A8580]" />
            <span>National Registry</span>
          </div>
          <p className="text-xs text-[#7A8580]">
            &copy; {new Date().getFullYear()} Federal Democratic Republic of Ethiopia. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};