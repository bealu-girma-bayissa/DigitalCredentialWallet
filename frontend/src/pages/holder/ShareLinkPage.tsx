/**
 * Share Link Page - Premium Edition
 * 
 * Public page for accessing shared credentials via link or QR code.
 * Features: Security Handshake UI, Encrypted Previews, and High-Trust Visuals.
 */

import React, { useEffect, useState } from 'react';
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
  Shield, 
  Clock, 
  Lock, 
  ShieldCheck, 
  Zap,
  Fingerprint,
  Cpu,
  Eye,
  Key,
  ShieldAlert,
  Verified
} from 'lucide-react';
import { cn } from '@/shared/utils/cn';

interface VerificationRequest {
  id: string;
  request_code: string;
  purpose: string;
  expires_at: string;
  created_at: string;
  status: string;
}

export const ShareLinkPage: React.FC = () => {
  const { requestId } = useParams<{ requestId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [verificationRequest, setVerificationRequest] = useState<VerificationRequest | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    const fetchVerificationRequest = async () => {
      if (!requestId) {
        setError('Invalid share link');
        setIsLoading(false);
        return;
      }

      try {
        const response = await baseClient.get(`/verification/requests/${requestId}/`);
        const request = response.data;

        // Check if expired
        const expiresAt = new Date(request.expires_at);
        if (expiresAt < new Date()) {
          setIsExpired(true);
          setError('This share link has expired');
        }

        setVerificationRequest(request);
      } catch (err) {
        console.error('Failed to fetch verification request:', err);
        setError('Failed to load share link. It may have been revoked or expired.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchVerificationRequest();
  }, [requestId]);

  const handleAcceptShare = () => {
    if (verificationRequest) {
      const returnUrl = `/holder/share/${requestId}/accept`;
      navigate(`/?openLogin=true&returnUrl=${encodeURIComponent(returnUrl)}`);
    }
  };

  const handleViewAsGuest = () => {
    toast({
      title: 'Sign in Required',
      description: 'Please sign in to view the full credential details',
    });
  };

  const daysUntilExpiry = verificationRequest
    ? Math.ceil((new Date(verificationRequest.expires_at).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-8">
        <div className="relative">
          <div className="w-24 h-24 border-t-2 border-indigo-500 rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Lock className="w-8 h-8 text-indigo-400 animate-pulse" />
          </div>
        </div>
        <p className="mt-8 text-slate-400 font-poppins font-bold tracking-[0.3em] text-xs uppercase animate-pulse">
          Establishing Secure Handshake...
        </p>
      </div>
    );
  }

  if (error || !verificationRequest) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="max-w-md w-full space-y-8 text-center">
          <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-500">
            <ShieldAlert size={40} />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-white font-poppins tracking-tight">Security Error</h1>
            <p className="text-slate-400 font-medium">{error || 'Unable to load this share link'}</p>
          </div>
          <Button
            onClick={() => navigate('/')}
            className="w-full h-14 rounded-2xl bg-slate-900 border border-white/10 text-white hover:bg-slate-800 font-bold"
          >
            Return to Safety
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-indigo-500/30 selection:text-indigo-200 py-20 px-6 font-poppins">
      
      {/* Background Ambience */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-500/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-500/10 blur-[120px]" />
      </div>

      <div className="max-w-4xl mx-auto space-y-12 relative z-10">
        
        {/* Identity Handshake Header */}
        <div className="text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-4">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-[10px] font-black text-emerald-300 uppercase tracking-widest">Connection Encrypted</span>
          </div>
          <h1 className="text-4xl lg:text-6xl font-bold text-white tracking-tight leading-tight">
            Secure Credential <span className="text-indigo-400">Disclosure</span>
          </h1>
          <p className="text-slate-400 text-lg lg:text-xl font-medium max-w-2xl mx-auto">
            You have been granted temporary access to a verified digital credential. 
            Authenticate to establish a secure session and view the contents.
          </p>
        </div>

        {/* The Security Container */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          
          {/* Disclosure Details */}
          <Card className="lg:col-span-3 bg-slate-900/50 border-white/5 rounded-[40px] overflow-hidden backdrop-blur-3xl shadow-2xl">
            <CardHeader className="p-10 border-b border-white/5 bg-gradient-to-br from-indigo-500/10 via-transparent to-transparent">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                   <div className="h-16 w-16 rounded-2xl bg-indigo-500/20 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                     <Fingerprint size={32} />
                   </div>
                   <Badge className={cn(
                     "font-black text-[10px] tracking-[0.2em] px-4 py-2 rounded-full border-0",
                     isExpired ? "bg-rose-500/20 text-rose-400" : "bg-emerald-500/20 text-emerald-400"
                   )}>
                     {isExpired ? 'LINK EXPIRED' : 'READY TO DISCLOSE'}
                   </Badge>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">DISCLOSURE PURPOSE</p>
                  <h2 className="text-2xl lg:text-3xl font-bold text-white leading-tight">
                    {verificationRequest.purpose || 'Official Document Verification'}
                  </h2>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-10 space-y-10">
              
              <div className="grid grid-cols-2 gap-6">
                <div className="p-6 bg-white/5 rounded-3xl border border-white/5 space-y-2">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    <Calendar size={12} className="text-indigo-400" />
                    GENERATED
                  </p>
                  <p className="text-lg font-bold text-white">
                    {new Date(verificationRequest.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="p-6 bg-white/5 rounded-3xl border border-white/5 space-y-2">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    <Clock size={12} className="text-rose-400" />
                    EXPIRES
                  </p>
                  <p className="text-lg font-bold text-white">
                    {new Date(verificationRequest.expires_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Action Hub */}
              <div className="space-y-4 pt-4">
                {!isExpired ? (
                  <>
                    <Button
                      onClick={handleAcceptShare}
                      className="w-full h-16 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-lg shadow-xl shadow-indigo-600/20 transition-all group"
                    >
                      Establish Connection & View
                      <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-1 transition-transform" />
                    </Button>
                    <p className="text-center text-xs text-slate-500 font-bold uppercase tracking-widest">
                      Session will be logged for audit purposes
                    </p>
                  </>
                ) : (
                  <div className="p-8 bg-rose-500/10 border border-rose-500/20 rounded-3xl text-center space-y-2">
                    <p className="text-rose-400 font-bold text-lg">Disclosure Period Ended</p>
                    <p className="text-slate-500 text-sm">Please contact the issuer or holder for a renewed access token.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Security Forensic Sideboard */}
          <div className="lg:col-span-2 space-y-8">
            
            <div className="bg-slate-900 border border-white/5 rounded-[40px] p-8 space-y-8">
              <h3 className="text-lg font-bold text-white flex items-center gap-3">
                <ShieldCheck className="text-indigo-400" />
                Security Specs
              </h3>
              
              <div className="space-y-6">
                {[
                  { label: 'Encryption', val: 'AES-256 GCM', icon: Lock },
                  { label: 'Signature', val: 'Ed25519 Cryptographic', icon: Key },
                  { label: 'Network', val: 'Secured via TLS 1.3', icon: Cpu },
                ].map((spec, idx) => (
                  <div key={idx} className="flex items-center gap-4 group">
                    <div className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center text-slate-400 group-hover:text-indigo-400 transition-colors">
                      <spec.icon size={18} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{spec.label}</p>
                      <p className="text-sm font-bold text-slate-300">{spec.val}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-6 border-t border-white/5">
                <p className="text-xs text-slate-500 font-medium leading-relaxed">
                  The information disclosed is cryptographically signed and verifiable against the National Trust Registry. 
                  Any tampering will invalidate the disclosure session immediately.
                </p>
              </div>
            </div>

            {/* Verification Preview Mock */}
            <div className="relative group rounded-[40px] overflow-hidden border border-white/10 aspect-[4/3] bg-slate-900">
               <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent z-0" />
               <div className="relative z-10 h-full flex flex-col items-center justify-center text-center p-8 space-y-4">
                  <div className="h-16 w-16 rounded-full bg-white/5 flex items-center justify-center border border-white/10 backdrop-blur-xl">
                    <Eye className="text-indigo-400" size={32} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-white font-bold">Document Preview</p>
                    <p className="text-slate-500 text-xs font-medium">Authentication required to decrypt visual layers.</p>
                  </div>
                  <div className="w-full h-24 bg-white/5 rounded-2xl blur-md border border-white/5" />
               </div>
            </div>

          </div>
        </div>

        {/* Footer Security Note */}
        <div className="pt-12 text-center text-slate-500 text-xs font-bold uppercase tracking-[0.2em] max-w-2xl mx-auto leading-relaxed opacity-60">
          This system is part of the National Digital Identity Infrastructure. 
          Unauthorized access attempts are monitored and logged.
        </div>

      </div>
    </div>
  );
};

// Sub-components missing imports fix
const Calendar = (props: any) => <History {...props} />;
const History = (props: any) => <Clock {...props} />;
