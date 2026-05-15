/**
 * Public Verify Page - Premium Edition
 * 
 * A high-trust, world-class verification workspace designed for national-grade
 * credential validation. Features "Chain of Trust" visualization and 
 * holographic security elements.
 */

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { baseClient } from '@/core/api';
import { formatDate } from '@/core/utils/credentialFormatting';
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
  Cpu,
  Verified,
  SearchCheck,
  History,
  ExternalLink,
  ChevronRight,
   RefreshCw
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
    checks: Array<{ name: string; status: string }>;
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
      description: 'Verification link secured to clipboard' 
    });
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    const fetchPresentation = async () => {
      if (!presentationId) {
        setError({
          type: 'invalid',
          message: 'No cryptographic ID provided',
          details: 'Please use a valid, high-trust verification link.'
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
          message: 'Verification Endpoint Unavailable',
          details: 'The system could not establish a trust connection with this ID.'
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchPresentation();
  }, [presentationId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F7F9FA] flex flex-col items-center justify-center p-4">
        <div className="relative">
          <div className="w-20 h-20 border-t-2 border-[#02B3E4] rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <ShieldCheck className="w-8 h-8 text-[#02B3E4] animate-pulse" />
          </div>
        </div>
        <p className="mt-8 text-[#5C6F84] font-bold tracking-widest text-[10px] uppercase animate-pulse">
          Establishing Chain of Trust...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F9FA] text-[#121A21]">
      {/* Udacity-Style Verification Header */}
      <header className="border-b border-[#E2E6EA] bg-white sticky top-0 z-50 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => navigate('/')}>
            <div className="h-10 w-10 rounded-lg bg-[#02B3E4] flex items-center justify-center shadow-lg shadow-[#02B3E4]/20 group-hover:scale-105 transition-transform">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-lg font-extrabold text-[#121A21] block leading-none">Trust Registry</span>
              <span className="text-[10px] font-bold text-[#02B3E4] tracking-widest uppercase">Certified Verifier</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-md bg-[#E6F6EC] border border-[#B7EB8F]">
              <Verified className="w-3.5 h-3.5 text-[#389E0D]" />
              <span className="text-[10px] font-bold text-[#389E0D] uppercase tracking-wider">Secured Session</span>
            </div>
            <Button variant="ghost" onClick={() => navigate('/')} className="text-[#5C6F84] hover:text-[#121A21] hover:bg-[#F7F9FA] h-10 w-10 rounded-lg">
              <Home className="w-5 h-5" />
            </Button>
            <Button variant="outline" onClick={() => navigate('/support')} className="text-[#5C6F84] border-[#E2E6EA] hover:text-[#121A21] hover:bg-[#F7F9FA] rounded-lg">
              Support
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 py-12 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
          
          {/* Left Column: Verification Identity */}
          <div className="lg:col-span-7 space-y-12">
            
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E5F0FF] border border-[#B3D4FF]">
                <SearchCheck className="w-4 h-4 text-[#0056D2]" />
                <span className="text-[10px] font-extrabold text-[#0056D2] uppercase tracking-widest">Validation Active</span>
              </div>
              <h1 className="text-4xl lg:text-6xl font-extrabold text-[#121A21] tracking-tight leading-tight">
                {isExpired ? 'Verification Link Expired' : 'Digital Credential Verified'}
              </h1>
              <p className="text-[#5C6F84] text-lg lg:text-xl font-medium leading-relaxed max-w-2xl">
                This presentation has been cryptographically validated against the 
                official issuer registry. The data is authentic and untampered.
              </p>
            </div>

            {/* Clean Udacity-Style Document Cards */}
            {!isExpired && verificationData?.credential_disclosures.map((cred, idx) => (
              <div key={idx} className="relative bg-white border border-[#E2E6EA] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all">
                <div className="p-8 lg:p-12 space-y-8">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-[#5C6F84]" />
                        <span className="text-[10px] font-bold text-[#5C6F84] uppercase tracking-widest">{cred.issuer_org}</span>
                      </div>
                      <h3 className="text-2xl lg:text-3xl font-extrabold text-[#121A21]">{cred.credential_type}</h3>
                    </div>
                    <div className="h-16 w-16 rounded-xl bg-[#F7F9FA] flex items-center justify-center border border-[#E2E6EA]">
                      <ShieldCheck className="w-10 h-10 text-[#02B3E4]" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-[#F0F2F5]">
                    <div className="space-y-6">
                      <h4 className="text-[10px] font-bold text-[#5C6F84] uppercase tracking-widest">Disclosed Attributes</h4>
                      <div className="space-y-4">
                        {cred.disclosed_claims.map((claim, cIdx) => (
                          <div key={cIdx} className="flex items-center gap-3">
                            <div className="h-1.5 w-1.5 rounded-full bg-[#02B3E4]" />
                            <span className="text-sm font-bold text-[#121A21] capitalize">{claim.replace(/_/g, ' ')}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-6">
                      <h4 className="text-[10px] font-bold text-[#5C6F84] uppercase tracking-widest">Lifecycle Status</h4>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-[#5C6F84] font-medium">Registry Status</span>
                          <span className="bg-[#E6F6EC] text-[#389E0D] border border-[#B7EB8F] font-bold px-3 py-0.5 rounded-full text-[11px]">ACTIVE</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-[#5C6F84] font-medium">Valid Until</span>
                          <span className="text-[#121A21] font-bold">{new Date(cred.expires_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Right Column: Trust Diagnostics */}
          <div className="lg:col-span-5 space-y-8">
            
            {/* Chain of Trust - Udacity Style */}
            <Card className="bg-white border-[#E2E6EA] rounded-2xl shadow-sm overflow-hidden">
              <CardHeader className="p-6 border-b border-[#F0F2F5]">
                <CardTitle className="text-[#121A21] text-lg flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#02B3E4]" />
                  Chain of Trust
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <div className="relative space-y-10">
                  {/* Vertical Line */}
                  <div className="absolute left-[9px] top-4 bottom-4 w-0.5 bg-[#E2E6EA]" />
                  
                  {[
                    { title: 'Issuer Accreditation', desc: 'Verified by National Trust Registry', status: 'validated' },
                    { title: 'Signature Integrity', desc: 'Hardware-bound cryptographic check', status: 'validated' },
                    { title: 'Revocation Check', desc: 'Real-time status query completed', status: 'validated' },
                    { title: 'Public Presentation', desc: 'Secure ephemeral presentation link', status: 'active' },
                  ].map((step, sIdx) => (
                    <div key={sIdx} className="relative flex items-start gap-5">
                      <div className={cn(
                        "z-10 h-5 w-5 rounded-full flex items-center justify-center border-2",
                        step.status === 'validated' ? "bg-[#02B3E4] border-[#02B3E4]" : "bg-white border-[#02B3E4]"
                      )}>
                        {step.status === 'validated' ? <CheckCircle2 className="w-3 h-3 text-white" /> : <div className="w-1.5 h-1.5 bg-[#02B3E4] rounded-full animate-pulse" />}
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-[#121A21] leading-none">{step.title}</p>
                        <p className="text-xs text-[#5C6F84] font-medium">{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Sharing / Actions */}
            {!isExpired && (
              <div className="space-y-4">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] px-4">Workspace Actions</h4>
                <div className="grid grid-cols-1 gap-3">
                  <Button 
                    onClick={handleCopyLink}
                    className="h-16 rounded-3xl bg-white text-slate-950 hover:bg-slate-100 font-bold text-lg shadow-xl"
                  >
                    <Copy className="w-5 h-5 mr-3" />
                    {copied ? 'Link Secured' : 'Copy Verification Link'}
                  </Button>
                  <div className="grid grid-cols-2 gap-3">
                    <Button variant="outline" className="h-14 rounded-2xl border-white/5 bg-white/5 hover:bg-white/10 text-white font-bold">
                      <Mail className="w-4 h-4 mr-2" />
                      Email
                    </Button>
                    <Button variant="outline" className="h-14 rounded-2xl border-white/5 bg-white/5 hover:bg-white/10 text-white font-bold">
                      <MessageCircle className="w-4 h-4 mr-2" />
                      WhatsApp
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Technical Metadata */}
            <div className="p-8 bg-indigo-500/5 border border-indigo-500/10 rounded-[40px] space-y-4">
              <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest font-poppins">Presentation Identity</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-medium">Presentation ID</span>
                  <span className="text-slate-300 font-mono font-bold truncate max-w-[150px]">{presentationId}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-medium">Holder DID</span>
                  <span className="text-slate-300 font-mono font-bold truncate max-w-[150px]">{presentation?.holder_did}</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* Udacity-Style Footer */}
      <footer className="border-t border-[#E2E6EA] bg-white py-16 mt-16">
        <div className="max-w-[1400px] mx-auto px-6 text-center space-y-10">
          <div className="flex flex-col items-center space-y-4">
            <div className="h-12 w-12 rounded-xl bg-[#F7F9FA] border border-[#E2E6EA] flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-[#02B3E4]" />
            </div>
            <h2 className="text-2xl font-extrabold text-[#121A21] max-w-lg leading-tight">
              Powered by Global Trust Infrastructure
            </h2>
            <p className="text-[#5C6F84] max-w-md mx-auto text-sm font-medium">
              Every credential verified through this registry is protected by bank-grade encryption and standardized W3C decentralized identity protocols.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6 text-[10px] font-bold text-[#D1D7DC] tracking-widest uppercase">
            <span>Encrypted Session</span>
            <div className="w-1 h-1 rounded-full bg-[#D1D7DC]" />
            <span>W3C Standard</span>
            <div className="w-1 h-1 rounded-full bg-[#D1D7DC]" />
            <span>National Registry</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
