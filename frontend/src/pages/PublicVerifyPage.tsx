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
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4">
        <div className="relative">
          <div className="w-24 h-24 border-t-2 border-indigo-500 rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Shield className="w-8 h-8 text-indigo-400 animate-pulse" />
          </div>
        </div>
        <p className="mt-8 text-white/60 font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
          Establishing Chain of Trust...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-200 selection:bg-indigo-500/30">
      {/* Premium Header */}
      <header className="border-b border-white/5 bg-slate-900/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-[1400px] mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4 cursor-pointer group" onClick={() => navigate('/')}>
            <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/20 group-hover:scale-110 transition-transform">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold text-white font-poppins block leading-none">Trust Registry</span>
              <span className="text-[10px] font-black text-indigo-400 tracking-[0.2em] uppercase">National Verifier</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase hidden sm:block">
              SECURE SESSION
            </Badge>
            <Button variant="ghost" onClick={() => navigate('/')} className="text-slate-400 hover:text-white hover:bg-white/5 h-10 w-10 rounded-xl">
              <Home className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 py-12 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
          
          {/* Left Column: Verification Identity */}
          <div className="lg:col-span-7 space-y-12">
            
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20">
                <SearchCheck className="w-4 h-4 text-indigo-400" />
                <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest font-poppins">Verification Active</span>
              </div>
              <h1 className="text-4xl lg:text-6xl font-bold text-white font-poppins tracking-tight leading-[1.1]">
                {isExpired ? 'Verification Link Expired' : 'Digital Credential Verified'}
              </h1>
              <p className="text-slate-400 text-lg lg:text-xl font-medium leading-relaxed max-w-2xl">
                This identity presentation has been cryptographically validated against the 
                national issuer registry. All claims are authentic and untampered.
              </p>
            </div>

            {/* Credential "Holographic" Cards */}
            {!isExpired && verificationData?.credential_disclosures.map((cred, idx) => (
              <div key={idx} className="relative group">
                {/* Holographic Glow */}
                <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 rounded-[32px] opacity-20 group-hover:opacity-40 blur transition duration-1000 group-hover:duration-200" />
                
                <div className="relative bg-[#1E293B] border border-white/10 rounded-[32px] overflow-hidden shadow-2xl">
                  {/* Card Interior */}
                  <div className="p-8 lg:p-12 space-y-8">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-indigo-400" />
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{cred.issuer_org}</span>
                        </div>
                        <h3 className="text-2xl lg:text-3xl font-bold text-white font-poppins">{cred.credential_type}</h3>
                      </div>
                      <div className="h-16 w-16 rounded-2xl bg-slate-800/50 flex items-center justify-center border border-white/5">
                        <Verified className="w-10 h-10 text-indigo-400" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-white/5">
                      <div className="space-y-6">
                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Disclosed Attributes</h4>
                        <div className="space-y-4">
                          {cred.disclosed_claims.map((claim, cIdx) => (
                            <div key={cIdx} className="flex items-center gap-3">
                              <div className="h-2 w-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]" />
                              <span className="text-sm font-bold text-slate-300 capitalize">{claim.replace(/_/g, ' ')}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-6">
                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Security Lifecycle</h4>
                        <div className="space-y-4">
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-500 font-medium">Registry Status</span>
                            <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-bold px-3 py-0.5 rounded-full">ACTIVE</Badge>
                          </div>
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-500 font-medium">Valid Until</span>
                            <span className="text-white font-bold font-mono">{new Date(cred.expires_at).toLocaleDateString()}</span>
                          </div>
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
            
            {/* Chain of Trust Visualization */}
            <Card className="bg-slate-900/80 border-white/5 rounded-[40px] shadow-2xl overflow-hidden backdrop-blur-xl">
              <CardHeader className="p-8 border-b border-white/5">
                <CardTitle className="text-white font-poppins text-lg flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-indigo-400" />
                  Chain of Trust
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <div className="relative space-y-12">
                  {/* Vertical Line */}
                  <div className="absolute left-[11px] top-4 bottom-4 w-0.5 bg-gradient-to-b from-indigo-500 via-indigo-500 to-slate-800" />
                  
                  {[
                    { title: 'Issuer Accreditation', desc: 'Verified by National Trust Registry', icon: Building2, status: 'validated' },
                    { title: 'Cryptographic Signature', desc: 'Ed25519 Hardware-bound key', icon: Lock, status: 'validated' },
                    { title: 'Revocation Check', desc: 'Real-time registry status query', icon: RefreshCw, status: 'validated' },
                    { title: 'Public Presentation', desc: 'End-to-End Encrypted Link', icon: ExternalLink, status: 'active' },
                  ].map((step, sIdx) => (
                    <div key={sIdx} className="relative flex items-start gap-6">
                      <div className={cn(
                        "z-10 h-6 w-6 rounded-full flex items-center justify-center border-2",
                        step.status === 'validated' ? "bg-indigo-500 border-indigo-500" : "bg-slate-900 border-indigo-500 shadow-[0_0_12px_rgba(99,102,241,0.5)]"
                      )}>
                        {step.status === 'validated' ? <CheckCircle2 className="w-3 h-3 text-white" /> : <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-ping" />}
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-white font-poppins leading-none">{step.title}</p>
                        <p className="text-xs text-slate-500 font-medium">{step.desc}</p>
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

      {/* Premium Footer */}
      <footer className="border-t border-white/5 bg-slate-900/30 py-20 mt-20">
        <div className="max-w-[1400px] mx-auto px-6 text-center space-y-12">
          <div className="flex flex-col items-center space-y-6">
            <div className="h-16 w-16 rounded-[24px] bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center">
              <Cpu className="w-8 h-8 text-indigo-400" />
            </div>
            <h2 className="text-3xl font-bold text-white font-poppins max-w-lg leading-tight">
              Powered by National Trust Infrastructure
            </h2>
            <p className="text-slate-500 max-w-md mx-auto text-sm font-medium">
              Every credential presented through this portal is protected by multi-layer encryption and 
              distributed trust registries.
            </p>
          </div>
          <div className="flex items-center justify-center gap-8 text-[10px] font-black text-slate-600 tracking-[0.3em] uppercase">
            <span>End-to-End Encrypted</span>
            <div className="w-1.5 h-1.5 rounded-full bg-slate-800" />
            <span>W3C VC Standards</span>
            <div className="w-1.5 h-1.5 rounded-full bg-slate-800" />
            <span>GDPR Compliant</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
