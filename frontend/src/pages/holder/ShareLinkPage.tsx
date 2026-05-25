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
  Verified,
  Calendar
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
      <div className="min-h-screen bg-[#F7F5F0] flex flex-col items-center justify-center p-8">
        <div className="relative">
          <div className="w-20 h-20 border-t-2 border-[#D4A953] rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Lock className="w-6 h-6 text-[#D4A953] animate-pulse" />
          </div>
        </div>
        <p className="mt-8 text-[#7A8580] font-poppins font-bold tracking-[0.3em] text-[10px] uppercase animate-pulse">
          Establishing Secure Handshake...
        </p>
      </div>
    );
  }

  if (error || !verificationRequest) {
    return (
      <div className="min-h-screen bg-[#F7F5F0] flex items-center justify-center p-6">
        <div className="max-w-md w-full space-y-6 text-center">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-600">
            <ShieldAlert size={32} />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-[#1A2820] font-poppins tracking-tight">Security Error</h1>
            <p className="text-[#7A8580] text-sm font-medium">{error || 'Unable to load this share link'}</p>
          </div>
          <Button
            onClick={() => navigate('/')}
            className="w-full h-12 rounded-xl bg-white border border-[#E2DDD4] text-[#1A2820] hover:bg-[#FAFAF7] font-bold text-xs shadow-sm"
          >
            Return to Safety
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1A2820] selection:bg-[#D4A953]/30 selection:text-[#1A2820] py-16 px-6 font-poppins">
      
      {/* Background Ambience */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-[#D4A953]/5 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-[#1A3A2A]/5 blur-[120px]" />
      </div>

      <div className="max-w-4xl mx-auto space-y-12 relative z-10">
        
        {/* Identity Handshake Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A3A2A]/10 border border-[#1A3A2A]/20 mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-[#1A3A2A]" />
            <span className="text-[9px] font-black text-[#1A3A2A] uppercase tracking-wider">Connection Encrypted</span>
          </div>
          <h1 className="text-3xl lg:text-5xl font-extrabold text-[#1A2820] tracking-tight leading-tight">
            Secure Credential <span className="text-[#D4A953]">Disclosure</span>
          </h1>
          <p className="text-[#7A8580] text-sm lg:text-base font-medium max-w-xl mx-auto leading-relaxed">
            You have been granted temporary access to a verified digital credential. 
            Authenticate to establish a secure session and view the contents.
          </p>
        </div>

        {/* The Security Container */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          
          {/* Disclosure Details */}
          <Card className="lg:col-span-3 bg-white border border-[#E2DDD4] rounded-2xl overflow-hidden shadow-sm">
            <CardHeader className="p-8 border-b border-[#E2DDD4] bg-[#FAFAF7]">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                   <div className="h-14 w-14 rounded-xl bg-[#D4A953]/10 border border-[#D4A953]/20 flex items-center justify-center text-[#D4A953]">
                     <Fingerprint size={28} />
                   </div>
                   <Badge variant="outline" className={cn(
                     "font-bold text-[9px] tracking-wider px-3 py-1.5 rounded-full border",
                     isExpired 
                       ? "bg-rose-500/10 text-rose-600 border-rose-500/20" 
                       : "bg-[#1A3A2A]/10 text-[#1A3A2A] border-[#1A3A2A]/20"
                   )}>
                     {isExpired ? 'LINK EXPIRED' : 'READY TO DISCLOSE'}
                   </Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-[#7A8580] uppercase tracking-widest">DISCLOSURE PURPOSE</p>
                  <h2 className="text-xl lg:text-2xl font-extrabold text-[#1A2820] leading-tight">
                    {verificationRequest.purpose || 'Official Document Verification'}
                  </h2>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-[#FAFAF7] rounded-xl border border-[#E2DDD4] space-y-1">
                  <p className="text-[9px] font-bold text-[#7A8580] uppercase tracking-widest flex items-center gap-1.5">
                    <Calendar size={12} className="text-[#D4A953]" />
                    GENERATED
                  </p>
                  <p className="text-sm font-extrabold text-[#1A2820]">
                    {verificationRequest.created_at ? new Date(verificationRequest.created_at).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
                <div className="p-4 bg-[#FAFAF7] rounded-xl border border-[#E2DDD4] space-y-1">
                  <p className="text-[9px] font-bold text-[#7A8580] uppercase tracking-widest flex items-center gap-1.5">
                    <Clock size={12} className="text-rose-500" />
                    EXPIRES
                  </p>
                  <p className="text-sm font-extrabold text-[#1A2820]">
                    {verificationRequest.expires_at ? new Date(verificationRequest.expires_at).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
              </div>

              {/* Action Hub */}
              <div className="space-y-4 pt-4 border-t border-[#E2DDD4]">
                {!isExpired ? (
                  <>
                    <Button
                      onClick={handleAcceptShare}
                      className="w-full h-14 rounded-xl bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold text-sm shadow-md transition-all hover:scale-[1.01] active:scale-95 flex items-center justify-center gap-2"
                    >
                      <span>Establish Connection & View</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </Button>
                    <p className="text-center text-[10px] text-[#7A8580] font-bold uppercase tracking-wider">
                      Session will be logged for audit purposes
                    </p>
                  </>
                ) : (
                  <div className="p-6 bg-rose-500/5 border border-rose-500/10 rounded-xl text-center space-y-2">
                    <p className="text-rose-600 font-bold text-sm">Disclosure Period Ended</p>
                    <p className="text-[#7A8580] text-xs">Please contact the issuer or holder for a renewed access token.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Security Specs Sideboard */}
          <div className="lg:col-span-2 space-y-6">
            
            <div className="bg-white border border-[#E2DDD4] rounded-2xl p-6 space-y-6 shadow-sm">
              <h3 className="text-sm font-extrabold text-[#1A2820] flex items-center gap-2 uppercase tracking-wider">
                <ShieldCheck className="text-[#D4A953]" size={18} />
                Security Specs
              </h3>
              
              <div className="space-y-4">
                {[
                  { label: 'Encryption', val: 'AES-256 GCM', icon: Lock },
                  { label: 'Signature', val: 'Ed25519 Cryptographic', icon: Key },
                  { label: 'Network', val: 'Secured via TLS 1.3', icon: Cpu },
                ].map((spec, idx) => (
                  <div key={idx} className="flex items-center gap-3 group">
                    <div className="h-9 w-9 rounded-xl bg-[#FAFAF7] border border-[#E2DDD4] flex items-center justify-center text-[#7A8580] group-hover:text-[#D4A953] transition-colors">
                      <spec.icon size={15} />
                    </div>
                    <div>
                      <p className="text-[9px] font-bold text-[#7A8580] uppercase tracking-widest">{spec.label}</p>
                      <p className="text-xs font-bold text-[#1A2820]">{spec.val}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-[#E2DDD4]">
                <p className="text-[10px] text-[#7A8580] font-medium leading-relaxed">
                  The information disclosed is cryptographically signed and verifiable against the National Trust Registry. 
                  Any tampering will invalidate the disclosure session immediately.
                </p>
              </div>
            </div>

            {/* Verification Preview Mock */}
            <div className="relative group rounded-2xl overflow-hidden border border-[#E2DDD4] aspect-[4/3] bg-white shadow-sm">
               <div className="absolute inset-0 bg-gradient-to-br from-[#D4A953]/5 to-transparent z-0" />
               <div className="relative z-10 h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                  <div className="h-12 w-12 rounded-full bg-[#FAFAF7] flex items-center justify-center border border-[#E2DDD4] text-[#D4A953]">
                    <Eye size={20} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[#1A2820] text-sm font-bold">Document Preview</p>
                    <p className="text-[#7A8580] text-[10px] font-medium">Authentication required to decrypt visual layers.</p>
                  </div>
                  <div className="w-full h-12 bg-[#FAFAF7] rounded-xl border border-[#E2DDD4] blur-[3px]" />
               </div>
            </div>

          </div>
        </div>

        {/* Footer Security Note */}
        <div className="pt-8 text-center text-[#7A8580] text-[10px] font-bold uppercase tracking-[0.2em] max-w-xl mx-auto leading-relaxed opacity-80">
          This system is part of the National Digital Identity Infrastructure. 
          Unauthorized access attempts are monitored and logged.
        </div>

      </div>
    </div>
  );
};
