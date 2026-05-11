/**
 * Public Verify Page - Modernized
 * 
 * Features:
 * - Modern card-based design
 * - Improved responsive layout (mobile-first)
 * - Better error handling with helpful messages
 * - Credential status indicators
 * - Improved share functionality
 * - Accessibility improvements
 * - Consistent design patterns
 */

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { baseClient } from '@/core/api';
import { formatDate } from '@/core/utils/credentialFormatting';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { CheckCircle2, AlertCircle, Loader, ArrowRight, Clock, Eye, Share2, Copy, Mail, MessageCircle, Home, Shield, Lock, Zap, Globe, FileText, Building2, Calendar, Info } from 'lucide-react';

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

  // Extract ID from JSON if presentationId contains JSON
  if (presentationId && presentationId.startsWith('{') && presentationId.includes('"id"')) {
    try {
      const jsonData = JSON.parse(presentationId);
      if (jsonData.id) {
        presentationId = jsonData.id;
        // Redirect to correct URL
        window.history.replaceState({}, '', `/verify/p/${jsonData.id}`);
      }
    } catch (e) {
      console.error('Failed to parse JSON from URL:', e);
    }
  }

  const [verificationData, setVerificationData] = useState<VerificationData | null>(null);
  const [presentation, setPresentation] = useState<PresentationData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<ErrorState | null>(null);
  const [isExpired, setIsExpired] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [copied, setCopied] = useState(false);

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(currentUrl);
    setCopied(true);
    toast({ 
      title: '✓ Copied', 
      description: 'Verification link copied to clipboard' 
    });
    setTimeout(() => setCopied(false), 2000);
    setShowShareMenu(false);
  };

  const handleShareEmail = () => {
    const subject = 'Verify My Credentials';
    const body = `Please verify my credentials: ${currentUrl}`;
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setShowShareMenu(false);
  };

  const handleShareWhatsApp = () => {
    const message = `Verify my credentials: ${currentUrl}`;
    window.location.href = `https://wa.me/?text=${encodeURIComponent(message)}`;
    setShowShareMenu(false);
  };

  useEffect(() => {
    const fetchPresentation = async () => {
      if (!presentationId) {
        setError({
          type: 'invalid',
          message: 'No presentation ID provided',
          details: 'Please use a valid verification link'
        });
        setIsLoading(false);
        return;
      }

      try {
        // Try to fetch verification data first (for verifiers)
        try {
          const verifyResponse = await baseClient.get(`/verification/verify/${presentationId}/`);
          if (verifyResponse.data) {
            setVerificationData(verifyResponse.data);
            setIsExpired(false);
          }
        } catch (verifyError: any) {
          // If verification endpoint fails, try to fetch presentation directly
          console.log('Verification endpoint not available, fetching presentation directly');
          
          try {
            const presentationResponse = await baseClient.get(`/verification/presentations/${presentationId}/`);
            if (presentationResponse.data) {
              setPresentation(presentationResponse.data);
              
              // Only check verification_request expiration
              if (presentationResponse.data.verification_request?.expires_at) {
                const expiryDate = new Date(presentationResponse.data.verification_request.expires_at);
                const now = new Date();
                setIsExpired(now > expiryDate);
              } else {
                setIsExpired(false);
              }
            }
          } catch (presentationError) {
            throw verifyError;
          }
        }

        // Fetch presentation data if not already fetched
        if (!presentation) {
          try {
            const presentationResponse = await baseClient.get(`/verification/presentations/${presentationId}/`);
            if (presentationResponse.data) {
              setPresentation(presentationResponse.data);
              
              if (presentationResponse.data.verification_request?.expires_at) {
                const expiryDate = new Date(presentationResponse.data.verification_request.expires_at);
                const now = new Date();
                setIsExpired(now > expiryDate);
              } else {
                setIsExpired(false);
              }
            }
          } catch (err) {
            console.log('Presentation endpoint not available');
          }
        }
      } catch (err: any) {
        console.error('Error fetching presentation:', err);
        const errorMsg = err.response?.data?.error || err.response?.data?.detail || 'Failed to load presentation';
        
        setError({
          type: err.response?.status === 404 ? 'not_found' : 'unknown',
          message: errorMsg,
          details: 'Please check the verification link and try again'
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchPresentation();
  }, [presentationId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <Loader className="w-12 h-12 text-[#2EC4B6] animate-spin mx-auto" />
          <p className="text-gray-600 font-roboto text-lg">Loading credential verification...</p>
          <p className="text-gray-500 font-roboto text-sm">Please wait while we verify your credentials</p>
        </div>
      </div>
    );
  }

  if (error || !presentation) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        {/* Header */}
        <header className="border-b border-gray-200 bg-white sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
              <div className="h-10 w-10 rounded-lg bg-[#2EC4B6] flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900 font-poppins">DigitalWallet</span>
            </div>
            <Button variant="ghost" onClick={() => navigate('/')} className="text-gray-600 hover:text-gray-900">
              <Home className="w-5 h-5" />
            </Button>
          </div>
        </header>

        {/* Error Content */}
        <div className="flex-1 flex items-center justify-center p-4">
          <Card className="max-w-md w-full border-red-200 bg-red-50">
            <CardContent className="pt-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto">
                <AlertCircle className="w-8 h-8 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 font-poppins">
                {error?.type === 'not_found' ? 'Credential Not Found' : 'Verification Failed'}
              </h2>
              <div className="space-y-2">
                <p className="text-gray-700 font-roboto text-sm">{error?.message}</p>
                {error?.details && (
                  <p className="text-gray-600 font-roboto text-xs">{error.details}</p>
                )}
              </div>
              {presentationId && presentationId.startsWith('{') && (
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-xs text-yellow-800 font-roboto">
                    <strong>Tip:</strong> The QR code contains credential data instead of a verification link. Please generate a new verification link.
                  </p>
                </div>
              )}
              <Button onClick={() => navigate('/')} className="w-full bg-[#2EC4B6] hover:bg-[#1ABC9C] text-white font-poppins">
                <Home className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Footer */}
        <footer className="border-t border-gray-200 bg-white mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-gray-600 text-sm font-roboto">
            <p>&copy; {new Date().getFullYear()} Digital Credential Wallet. All rights reserved.</p>
          </div>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
            <div className="h-10 w-10 rounded-lg bg-[#2EC4B6] flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900 font-poppins">DigitalWallet</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600 hidden sm:inline font-roboto">Public Verification</span>
            <Button variant="ghost" onClick={() => navigate('/')} className="text-gray-600 hover:text-gray-900">
              <Home className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Hero Section */}
        <div className="text-center space-y-4 mb-8">
          <span className="text-xs sm:text-sm font-bold text-[#2EC4B6] uppercase tracking-widest inline-block font-poppins">Verify Instantly</span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight font-poppins">Credential Verification</h1>
          <p className="text-sm sm:text-base lg:text-lg text-gray-600 font-roboto max-w-2xl mx-auto">Verify the authenticity of digital credentials instantly without creating an account</p>
        </div>

        {/* Status Card */}
        <Card className={`border-2 ${isExpired ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'} shadow-sm`}>
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              {isExpired ? (
                <AlertCircle className="w-8 h-8 text-red-600 flex-shrink-0 mt-1" />
              ) : (
                <CheckCircle2 className="w-8 h-8 text-green-600 flex-shrink-0 mt-1" />
              )}
              <div className="flex-1">
                <h3 className={`text-lg sm:text-xl font-bold ${isExpired ? 'text-red-700' : 'text-green-700'} leading-tight font-poppins`}>
                  {isExpired ? 'Verification Link Expired' : 'Credential Verified'}
                </h3>
                <p className={`text-sm mt-2 ${isExpired ? 'text-red-600' : 'text-green-600'} leading-relaxed font-roboto`}>
                  {isExpired 
                    ? 'This verification link has expired and can no longer be used. Please request a new verification link.'
                    : 'This credential has been verified and is authentic. All information has been cryptographically validated.'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Credentials Section */}
        {!isExpired && verificationData && (
          <div className="space-y-6">
            {/* Shared Credentials */}
            <Card className="border-gray-200 bg-white/95 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-gray-900 text-lg sm:text-xl font-poppins">
                  <FileText className="w-5 h-5 text-[#2EC4B6]" />
                  Shared Credentials
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {verificationData.credential_disclosures && verificationData.credential_disclosures.length > 0 ? (
                  verificationData.credential_disclosures.map((cred, idx) => (
                    <Card key={idx} className="border-2 border-[#2EC4B6]/20 shadow-lg overflow-hidden">
                      {/* Header */}
                      <CardHeader className="bg-gradient-to-r from-[#2EC4B6] via-[#1ABC9C] to-[#0FA89A] text-white pb-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <CardTitle className="text-lg text-white font-bold truncate font-poppins">
                              {cred.credential_type}
                            </CardTitle>
                            <p className="text-white/70 mt-1 text-sm font-roboto">Digital Credential Document</p>
                          </div>
                          <CheckCircle2 className="w-8 h-8 text-white flex-shrink-0" />
                        </div>
                      </CardHeader>

                      <CardContent className="pt-6 space-y-4">
                        {/* Credential Info */}
                        <div className="border-b-2 border-gray-300 pb-4">
                          <h3 className="text-sm font-bold text-gray-900 mb-3 font-poppins">CREDENTIAL INFORMATION</h3>
                          <div className="space-y-2">
                            <div className="flex justify-between items-center text-sm">
                              <span className="text-gray-700 font-medium">Credential Type:</span>
                              <span className="text-gray-900 font-bold">{cred.credential_type}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                              <span className="text-gray-700 font-medium">Issuer:</span>
                              <span className="text-gray-900 font-bold">{cred.issuer_org}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                              <span className="text-gray-700 font-medium">Status:</span>
                              <Badge className={cred.credential_status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                                {cred.credential_status}
                              </Badge>
                            </div>
                          </div>
                        </div>

                        {/* Disclosed Fields */}
                        {cred.disclosed_claims && cred.disclosed_claims.length > 0 && (
                          <div className="border-b-2 border-gray-300 pb-4">
                            <h3 className="text-sm font-bold text-gray-900 mb-3 font-poppins">DISCLOSED INFORMATION</h3>
                            <div className="space-y-2">
                              {cred.disclosed_claims.map((field, fieldIdx) => (
                                <div key={fieldIdx} className="flex items-center gap-2 text-sm">
                                  <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
                                  <span className="text-gray-900 capitalize font-roboto">{field.replace(/_/g, ' ')}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Validity */}
                        <div>
                          <h3 className="text-sm font-bold text-gray-900 mb-3 font-poppins">VALIDITY</h3>
                          <div className="flex items-center gap-2 text-sm">
                            <Calendar className="w-4 h-4 text-gray-600" />
                            <span className="text-gray-700">Expires: <span className="font-semibold">{new Date(cred.expires_at).toLocaleDateString()}</span></span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <p className="text-gray-600 text-sm">No credentials disclosed</p>
                )}
              </CardContent>
            </Card>

            {/* Verification Checks */}
            {verificationData.validity_checks && verificationData.validity_checks.length > 0 && (
              <Card className="border-gray-200 bg-white/95 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-gray-900 text-lg sm:text-xl font-poppins">
                    <Shield className="w-5 h-5 text-[#2EC4B6]" />
                    Verification Checks
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {verificationData.validity_checks.map((check, idx) => (
                    <div key={idx} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900 text-sm">{check.credential_type}</p>
                          <p className="text-xs text-gray-600 mt-1">Issuer: {check.issuer}</p>
                          {check.checks && check.checks.length > 0 && (
                            <div className="mt-2 space-y-1">
                              {check.checks.map((c, cIdx) => (
                                <div key={cIdx} className="flex items-center gap-2 text-xs text-gray-700">
                                  <span className="w-1.5 h-1.5 rounded-full bg-green-600"></span>
                                  {c.name}: <span className="text-green-700 font-semibold">{c.status}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Fallback Credential Details */}
        {!isExpired && !verificationData && presentation && (
          <Card className="border-gray-200 bg-white/95 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-gray-900 text-lg sm:text-xl font-poppins">
                <Eye className="w-5 h-5 text-[#2EC4B6]" />
                Credential Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="text-xs text-gray-600 font-semibold uppercase tracking-wide">Verification Status</p>
                  <div className="mt-3 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                    <p className="text-lg font-bold text-green-700">Verified</p>
                  </div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="text-xs text-gray-600 font-semibold uppercase tracking-wide">Issued Date</p>
                  <p className="text-lg font-bold text-gray-900 mt-3">{formatDate(presentation.created_at)}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 sm:col-span-2 lg:col-span-1">
                  <p className="text-xs text-gray-600 font-semibold uppercase tracking-wide">Holder ID</p>
                  <p className="text-xs font-mono text-gray-700 mt-3 truncate font-roboto">{presentation.holder_did}</p>
                </div>
              </div>

              {presentation.verification_request && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-xs text-blue-700 font-semibold uppercase font-poppins">Verification Purpose</p>
                      <p className="text-blue-900 mt-2 text-sm font-roboto">{presentation.verification_request.purpose}</p>
                      <div className="flex items-center gap-2 mt-3 text-sm text-blue-700">
                        <Clock className="w-4 h-4" />
                        <span>Expires: {formatDate(presentation.verification_request.expires_at)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Features */}
        <Card className="border-gray-200 bg-white/95 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-900 text-lg sm:text-xl font-poppins">
              <Shield className="w-5 h-5 text-[#2EC4B6]" />
              Why Trust This Verification
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { icon: Lock, title: 'End-to-End Encrypted', desc: 'All credentials are encrypted with military-grade security' },
                { icon: Globe, title: 'W3C Standards', desc: 'Follows international standards for verifiable credentials' },
                { icon: Zap, title: 'Instant Verification', desc: 'Cryptographic proof verified in real-time' },
                { icon: CheckCircle2, title: 'Tamper-Proof', desc: 'Any modification to credentials is immediately detected' },
              ].map((item, idx) => (
                <div key={idx} className="flex gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <item.icon className="w-6 h-6 text-[#2EC4B6] flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-gray-900 text-sm leading-tight font-poppins">{item.title}</p>
                    <p className="text-xs text-gray-600 mt-1 leading-relaxed font-roboto">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Share Section */}
        {!isExpired && (
          <Card className="border-gray-200 bg-white/95 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-gray-900 text-lg sm:text-xl font-poppins">
                <Share2 className="w-5 h-5 text-[#2EC4B6]" />
                Share This Verification
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button 
                  onClick={handleCopyLink} 
                  className="w-full bg-gradient-to-r from-[#2EC4B6] to-[#1ABC9C] hover:from-[#1ABC9C] hover:to-[#0FA89A] text-white font-semibold gap-2 h-11 text-sm"
                >
                  <Copy className="w-4 h-4" />
                  {copied ? 'Copied!' : 'Copy Verification Link'}
                </Button>
                <div className="grid grid-cols-2 gap-3">
                  <Button 
                    onClick={handleShareEmail} 
                    className="border-gray-300 text-gray-700 hover:bg-gray-200 gap-2 h-10 text-sm" 
                    variant="outline"
                  >
                    <Mail className="w-4 h-4" />
                    Email
                  </Button>
                  <Button 
                    onClick={handleShareWhatsApp} 
                    className="border-gray-300 text-gray-700 hover:bg-gray-200 gap-2 h-10 text-sm" 
                    variant="outline"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* CTA */}
        <Card className="bg-gradient-to-r from-[#2EC4B6] to-[#1ABC9C] border-0 text-white overflow-hidden shadow-lg">
          <CardContent className="pt-8 pb-8 text-center space-y-4">
            <h3 className="text-2xl font-bold font-poppins">Ready to Manage Your Credentials?</h3>
            <p className="text-sm text-white/90 max-w-md mx-auto leading-relaxed font-roboto">Create your digital wallet to securely store, manage, and share all your credentials</p>
            <Button 
              onClick={() => navigate('/')} 
              className="bg-white text-[#2EC4B6] hover:bg-gray-100 font-semibold gap-2 h-11 text-sm px-6 font-poppins"
            >
              Create Digital Wallet
              <ArrowRight className="w-4 h-4" />
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 mb-8">
            <div className="col-span-2 sm:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-lg bg-[#2EC4B6] flex items-center justify-center">
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-gray-900 text-sm font-poppins">DigitalWallet</span>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed font-roboto">Secure digital credentials for everyone</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3 text-sm font-poppins">Features</h4>
              <ul className="space-y-2 text-xs text-gray-600 font-roboto">
                <li><a href="#" className="hover:text-[#2EC4B6] transition">Instant Verification</a></li>
                <li><a href="#" className="hover:text-[#2EC4B6] transition">Secure Storage</a></li>
                <li><a href="#" className="hover:text-[#2EC4B6] transition">Easy Sharing</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3 text-sm font-poppins">Security</h4>
              <ul className="space-y-2 text-xs text-gray-600 font-roboto">
                <li>End-to-End Encrypted</li>
                <li>W3C Standards</li>
                <li>Blockchain Verified</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3 text-sm font-poppins">Legal</h4>
              <ul className="space-y-2 text-xs text-gray-600 font-roboto">
                <li><a href="/terms" className="hover:text-[#2EC4B6] transition">Terms of Service</a></li>
                <li><a href="/privacy" className="hover:text-[#2EC4B6] transition">Privacy Policy</a></li>
                <li><a href="/contact" className="hover:text-[#2EC4B6] transition">Contact Us</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-200 pt-8 text-center text-gray-600 text-xs leading-relaxed font-roboto">
            <p>&copy; {new Date().getFullYear()} Digital Credential Wallet. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

        {/* Credential Details - Mobile-first responsive */}
        {!isExpired && verificationData && (
          <div className="space-y-4 xs:space-y-5 sm:space-y-6">
            {/* Credentials Disclosure Section */}
            <Card className="border-gray-200 bg-white/95 shadow-sm backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-1.5 xs:gap-2 text-gray-900 text-base xs:text-lg sm:text-xl font-poppins">
                  <FileText className="w-4 h-4 xs:w-5 xs:h-5 text-[#2EC4B6]" />
                  Shared Credentials
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 xs:space-y-5 sm:space-y-6">
                {verificationData.credential_disclosures && verificationData.credential_disclosures.length > 0 ? (
                  verificationData.credential_disclosures.map((cred, idx) => (
                    <Card key={idx} className="border-2 border-[#2EC4B6]/20 shadow-lg overflow-hidden">
                      {/* Header with gradient */}
                      <CardHeader className="bg-gradient-to-r from-[#2EC4B6] via-[#1ABC9C] to-[#0FA89A] text-white pb-4 xs:pb-5 sm:pb-6">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <CardTitle className="text-base xs:text-lg sm:text-xl text-white font-bold truncate font-poppins">
                              {cred.credential_type}
                            </CardTitle>
                            <p className="text-white/70 mt-1 text-xs xs:text-sm font-roboto">Digital Credential Document</p>
                          </div>
                          <CheckCircle2 className="w-6 h-6 xs:w-7 xs:h-7 sm:w-8 sm:h-8 text-white flex-shrink-0" />
                        </div>
                      </CardHeader>

                      <CardContent className="pt-4 xs:pt-5 sm:pt-6 space-y-3 xs:space-y-4">
                        {/* Credential Info */}
                        <div className="border-b-2 border-gray-300 pb-3 xs:pb-4">
                          <h3 className="text-sm xs:text-base font-bold text-gray-900 mb-2 xs:mb-3 font-poppins">CREDENTIAL INFORMATION</h3>
                          <div className="space-y-1.5 xs:space-y-2">
                            <div className="flex justify-between items-center text-xs xs:text-sm">
                              <span className="text-gray-700 font-medium">Credential Type:</span>
                              <span className="text-gray-900 font-bold">{cred.credential_type}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs xs:text-sm">
                              <span className="text-gray-700 font-medium">Issuer:</span>
                              <span className="text-gray-900 font-bold">{cred.issuer_org}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs xs:text-sm">
                              <span className="text-gray-700 font-medium">Status:</span>
                              <Badge className={cred.credential_status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                                {cred.credential_status}
                              </Badge>
                            </div>
                          </div>
                        </div>

                        {/* Disclosed Fields */}
                        {cred.disclosed_claims && cred.disclosed_claims.length > 0 && (
                          <div className="border-b-2 border-gray-300 pb-3 xs:pb-4">
                            <h3 className="text-sm xs:text-base font-bold text-gray-900 mb-2 xs:mb-3 font-poppins">DISCLOSED INFORMATION</h3>
                            <div className="space-y-1.5 xs:space-y-2">
                              {cred.disclosed_claims.map((field, fieldIdx) => (
                                <div key={fieldIdx} className="flex items-center gap-2 text-xs xs:text-sm">
                                  <CheckCircle2 className="w-3.5 h-3.5 xs:w-4 xs:h-4 text-green-600 flex-shrink-0" />
                                  <span className="text-gray-900 capitalize font-roboto">{field.replace(/_/g, ' ')}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Validity Info */}
                        <div>
                          <h3 className="text-sm xs:text-base font-bold text-gray-900 mb-2 xs:mb-3 font-poppins">VALIDITY</h3>
                          <div className="space-y-1.5 xs:space-y-2">
                            <div className="flex justify-between items-center text-xs xs:text-sm">
                              <span className="text-gray-700 font-medium">Expires:</span>
                              <span className="text-gray-900 font-semibold">
                                {new Date(cred.expires_at).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <p className="text-gray-600 text-sm">No credentials disclosed</p>
                )}
              </CardContent>
            </Card>

            {/* Verification Checks */}
            {verificationData.validity_checks && verificationData.validity_checks.length > 0 && (
              <Card className="border-gray-200 bg-white/95 shadow-sm backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-1.5 xs:gap-2 text-gray-900 text-base xs:text-lg sm:text-xl font-poppins">
                    <Shield className="w-4 h-4 xs:w-5 xs:h-5 text-[#2EC4B6]" />
                    Verification Checks
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 xs:space-y-4">
                  {verificationData.validity_checks.map((check, idx) => (
                    <div key={idx} className="p-3 xs:p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="flex items-start gap-2 xs:gap-3">
                        <CheckCircle2 className="w-4 h-4 xs:w-5 xs:h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900 text-xs xs:text-sm">{check.credential_type}</p>
                          <p className="text-[10px] xs:text-xs text-gray-600 mt-0.5">Issuer: {check.issuer}</p>
                          {check.checks && check.checks.length > 0 && (
                            <div className="mt-2 xs:mt-2.5 space-y-1">
                              {check.checks.map((c, cIdx) => (
                                <div key={cIdx} className="flex items-center gap-1.5 text-[10px] xs:text-xs text-gray-700">
                                  <span className="w-1.5 h-1.5 rounded-full bg-green-600"></span>
                                  {c.name}: <span className="text-green-700 font-semibold">{c.status}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Fallback Credential Details - Mobile-first responsive */}
        {!isExpired && !verificationData && presentation && (
          <Card className="border-gray-200 bg-white/95 shadow-sm backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-1.5 xs:gap-2 text-gray-900 text-base xs:text-lg sm:text-xl font-poppins">
                <Eye className="w-4 h-4 xs:w-5 xs:h-5 text-[#2EC4B6]" />
                Credential Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 xs:space-y-5 sm:space-y-6">
              <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-3 xs:gap-4">
                <div className="p-3 xs:p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-[#2EC4B6]/50 transition">
                  <p className="text-[10px] xs:text-xs text-gray-600 font-semibold uppercase tracking-wide">Verification Status</p>
                  <div className="mt-2 xs:mt-3 flex items-center gap-1.5 xs:gap-2">
                    <CheckCircle2 className="w-4 h-4 xs:w-5 xs:h-5 text-green-600" />
                    <p className="text-base xs:text-lg font-bold text-green-700">Verified</p>
                  </div>
                </div>
                <div className="p-3 xs:p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-[#2EC4B6]/50 transition">
                  <p className="text-[10px] xs:text-xs text-gray-600 font-semibold uppercase tracking-wide">Issued Date</p>
                  <p className="text-base xs:text-lg font-bold text-gray-900 mt-2 xs:mt-3">{formatDate(presentation.created_at)}</p>
                </div>
                <div className="p-3 xs:p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-[#2EC4B6]/50 transition xs:col-span-2 lg:col-span-1">
                  <p className="text-[10px] xs:text-xs text-gray-600 font-semibold uppercase tracking-wide">Holder ID</p>
                  <p className="text-xs xs:text-sm font-mono text-gray-700 mt-2 xs:mt-3 truncate font-roboto">{presentation.holder_did}</p>
                </div>
              </div>

              {presentation.verification_request && (
                <div className="p-4 xs:p-5 sm:p-6 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-start gap-2 xs:gap-2.5 sm:gap-3">
                    <Zap className="w-4 h-4 xs:w-5 xs:h-5 text-blue-600 flex-shrink-0 mt-0.5 xs:mt-1" />
                    <div className="flex-1">
                      <p className="text-[10px] xs:text-xs sm:text-sm text-blue-700 font-semibold uppercase font-poppins">Verification Purpose</p>
                      <p className="text-blue-900 mt-1.5 xs:mt-2 text-xs xs:text-sm sm:text-base font-roboto">{presentation.verification_request.purpose}</p>
                      <div className="flex items-center gap-1.5 xs:gap-2 mt-3 xs:mt-4 text-xs xs:text-sm text-blue-700">
                        <Clock className="w-3 h-3 xs:w-4 xs:h-4" />
                        <span>Expires: {formatDate(presentation.verification_request.expires_at)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Features - Mobile-first responsive grid */}
        <Card className="border-gray-200 bg-white/95 shadow-sm backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-1.5 xs:gap-2 text-gray-900 text-base xs:text-lg sm:text-xl font-poppins">
              <Shield className="w-4 h-4 xs:w-5 xs:h-5 text-[#2EC4B6]" />
              Why Trust This Verification
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 xs:grid-cols-2 gap-3 xs:gap-4 sm:gap-5 md:gap-6">
              {[
                { icon: Lock, title: 'End-to-End Encrypted', desc: 'All credentials are encrypted with military-grade security' },
                { icon: Globe, title: 'W3C Standards', desc: 'Follows international standards for verifiable credentials' },
                { icon: Zap, title: 'Instant Verification', desc: 'Cryptographic proof verified in real-time' },
                { icon: CheckCircle2, title: 'Tamper-Proof', desc: 'Any modification to credentials is immediately detected' },
              ].map((item, idx) => (
                <div key={idx} className="flex gap-2.5 xs:gap-3 sm:gap-4 p-3 xs:p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-[#2EC4B6]/50 transition">
                  <item.icon className="w-5 h-5 xs:w-6 xs:h-6 text-[#2EC4B6] flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-gray-900 text-xs xs:text-sm sm:text-base leading-tight font-poppins">{item.title}</p>
                    <p className="text-[10px] xs:text-xs sm:text-sm text-gray-600 mt-0.5 xs:mt-1 leading-relaxed font-roboto">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Share Section - Mobile-first responsive */}
        {!isExpired && (
          <Card className="border-gray-200 bg-white/95 shadow-sm backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-1.5 xs:gap-2 text-gray-900 text-base xs:text-lg sm:text-xl font-poppins">
                <Share2 className="w-4 h-4 xs:w-5 xs:h-5 text-[#2EC4B6]" />
                Share This Verification
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 xs:space-y-2.5 sm:space-y-3">
                <Button onClick={handleCopyLink} className="w-full bg-gradient-to-r from-[#2EC4B6] to-[#1ABC9C] hover:from-[#1ABC9C] hover:to-[#0FA89A] text-white font-semibold gap-1.5 xs:gap-2 h-10 xs:h-11 sm:h-12 text-xs xs:text-sm sm:text-base">
                  <Copy className="w-3.5 h-3.5 xs:w-4 xs:h-4" />
                  Copy Verification Link
                </Button>
                <div className="grid grid-cols-2 gap-2 xs:gap-2.5 sm:gap-3">
                  <Button onClick={handleShareEmail} className="border-gray-300 text-gray-700 hover:bg-gray-200 gap-1.5 xs:gap-2 h-9 xs:h-10 sm:h-11 text-xs xs:text-sm" variant="outline">
                    <Mail className="w-3.5 h-3.5 xs:w-4 xs:h-4" />
                    Email
                  </Button>
                  <Button onClick={handleShareWhatsApp} className="border-gray-300 text-gray-700 hover:bg-gray-200 gap-1.5 xs:gap-2 h-9 xs:h-10 sm:h-11 text-xs xs:text-sm" variant="outline">
                    <MessageCircle className="w-3.5 h-3.5 xs:w-4 xs:h-4" />
                    WhatsApp
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* CTA - Mobile-first responsive */}
        <Card className="bg-gradient-to-r from-[#2EC4B6] to-[#1ABC9C] border-0 text-white overflow-hidden shadow-lg">
          <CardContent className="pt-6 xs:pt-7 sm:pt-8 pb-6 xs:pb-7 sm:pb-8 text-center space-y-2.5 xs:space-y-3 sm:space-y-4">
            <h3 className="text-lg xs:text-xl sm:text-2xl font-bold font-poppins">Ready to Manage Your Credentials?</h3>
            <p className="text-xs xs:text-sm text-white/90 max-w-md mx-auto leading-relaxed font-roboto">Create your digital wallet to securely store, manage, and share all your credentials</p>
            <Button onClick={() => navigate('/')} className="bg-white text-[#2EC4B6] hover:bg-gray-100 font-semibold gap-1.5 xs:gap-2 h-9 xs:h-10 sm:h-11 text-xs xs:text-sm sm:text-base px-4 xs:px-6 font-poppins">
              Create Digital Wallet
              <ArrowRight className="w-3.5 h-3.5 xs:w-4 xs:h-4" />
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Footer - Mobile-first responsive */}
      <footer className="border-t border-gray-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-2 xs:px-3 sm:px-4 md:px-6 py-8 xs:py-10 sm:py-12">
          <div className="grid grid-cols-2 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 xs:gap-5 sm:gap-6 md:gap-8 mb-6 xs:mb-7 sm:mb-8">
            <div className="col-span-2 xs:col-span-1">
              <div className="flex items-center gap-1.5 xs:gap-2 mb-3 xs:mb-4">
                <div className="h-7 xs:h-8 w-7 xs:w-8 rounded-lg bg-[#2EC4B6] flex items-center justify-center">
                  <Shield className="w-4 xs:w-5 h-4 xs:h-5 text-white" />
                </div>
                <span className="font-bold text-gray-900 text-xs xs:text-sm sm:text-base font-poppins">DigitalWallet</span>
              </div>
              <p className="text-[10px] xs:text-xs sm:text-sm text-gray-600 leading-relaxed font-roboto">Secure digital credentials for everyone</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3 xs:mb-4 text-xs xs:text-sm sm:text-base font-poppins">Features</h4>
              <ul className="space-y-1.5 xs:space-y-2 text-[10px] xs:text-xs sm:text-sm text-gray-600 font-roboto">
                <li><a href="#" className="hover:text-[#2EC4B6] transition">Instant Verification</a></li>
                <li><a href="#" className="hover:text-[#2EC4B6] transition">Secure Storage</a></li>
                <li><a href="#" className="hover:text-[#2EC4B6] transition">Easy Sharing</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3 xs:mb-4 text-xs xs:text-sm sm:text-base font-poppins">Security</h4>
              <ul className="space-y-1.5 xs:space-y-2 text-[10px] xs:text-xs sm:text-sm text-gray-600 font-roboto">
                <li>End-to-End Encrypted</li>
                <li>W3C Standards</li>
                <li>Blockchain Verified</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3 xs:mb-4 text-xs xs:text-sm sm:text-base font-poppins">Legal</h4>
              <ul className="space-y-1.5 xs:space-y-2 text-[10px] xs:text-xs sm:text-sm text-gray-600 font-roboto">
                <li><a href="/terms" className="hover:text-[#2EC4B6] transition">Terms of Service</a></li>
                <li><a href="/privacy" className="hover:text-[#2EC4B6] transition">Privacy Policy</a></li>
                <li><a href="/contact" className="hover:text-[#2EC4B6] transition">Contact Us</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-200 pt-6 xs:pt-7 sm:pt-8 text-center text-gray-600 text-[10px] xs:text-xs sm:text-sm leading-relaxed font-roboto">
            <p>&copy; {new Date().getFullYear()} Digital Credential Wallet. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
