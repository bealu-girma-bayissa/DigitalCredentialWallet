/**
 * Share Link Page
 * 
 * Public page for accessing shared credentials via link or QR code
 * No authentication required
 */

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { baseClient } from '@/core/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { CheckCircle2, AlertCircle, Loader, ArrowRight, Shield, Clock } from 'lucide-react';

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
      // Redirect to login with return URL
      const returnUrl = `/holder/share/${requestId}/accept`;
      navigate(`/?openLogin=true&returnUrl=${encodeURIComponent(returnUrl)}`);
    }
  };

  const handleViewAsGuest = () => {
    // Show credential preview without accepting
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
      <div className="min-h-screen bg-gradient-to-br from-[#009A44]/5 to-transparent flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader className="w-12 h-12 text-[#009A44] animate-spin mx-auto" />
          <p className="text-gray-600">Loading share link...</p>
        </div>
      </div>
    );
  }

  if (error || !verificationRequest) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#009A44]/5 to-transparent flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-red-200 bg-red-50">
          <CardHeader>
            <div className="flex items-center gap-3">
              <AlertCircle className="w-6 h-6 text-red-600" />
              <CardTitle className="text-red-900">Share Link Error</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-red-800">{error || 'Unable to load this share link'}</p>
            <Button
              onClick={() => navigate('/')}
              className="w-full bg-red-600 hover:bg-red-700"
            >
              Return Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#009A44]/5 to-transparent py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <div className="bg-[#009A44]/10 p-4 rounded-full">
              <Shield className="w-8 h-8 text-[#009A44]" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Credential Share</h1>
          <p className="text-gray-600">
            Someone has shared a credential with you
          </p>
        </div>

        {/* Main Card */}
        <Card className="border-2 border-[#009A44]/20 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-[#009A44]/5 to-transparent pb-6">
            <div className="space-y-4">
              {/* Purpose */}
              <div>
                <p className="text-sm text-gray-600 mb-1">Purpose</p>
                <p className="text-xl font-semibold text-gray-900">
                  {verificationRequest.purpose || 'Credential Verification'}
                </p>
              </div>

              {/* Status */}
              <div className="flex items-center gap-2">
                {isExpired ? (
                  <>
                    <AlertCircle className="w-5 h-5 text-red-600" />
                    <Badge className="bg-red-100 text-red-800">Expired</Badge>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                    <Badge className="bg-green-100 text-green-800">Active</Badge>
                  </>
                )}
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 pt-6">
            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-600 mb-1 flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  Created
                </p>
                <p className="font-semibold text-gray-900">
                  {new Date(verificationRequest.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-600 mb-1 flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  Expires
                </p>
                <p className="font-semibold text-gray-900">
                  {new Date(verificationRequest.expires_at).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Expiry Warning */}
            {!isExpired && daysUntilExpiry <= 3 && (
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-800">
                  ⚠️ This share link expires in <strong>{daysUntilExpiry} day{daysUntilExpiry !== 1 ? 's' : ''}</strong>
                </p>
              </div>
            )}

            {/* Share Code */}
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-xs text-blue-600 mb-2">Share Code</p>
              <p className="font-mono font-bold text-blue-900 text-lg">
                {verificationRequest.request_code}
              </p>
            </div>

            {/* Security Info */}
            <div className="space-y-2 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm font-semibold text-gray-900 mb-3">Security Information</p>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>This link is secure and encrypted</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Only you can access this credential</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>The holder can revoke access at any time</span>
                </li>
              </ul>
            </div>

            {/* Actions */}
            <div className="space-y-3 pt-4 border-t">
              {!isExpired ? (
                <>
                  <Button
                    onClick={handleAcceptShare}
                    className="w-full bg-[#009A44] hover:bg-[#007A35] gap-2 py-6 text-base"
                  >
                    Sign In to View Credential
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={handleViewAsGuest}
                    variant="outline"
                    className="w-full"
                  >
                    Learn More
                  </Button>
                </>
              ) : (
                <>
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-center">
                    <p className="text-red-800 font-semibold mb-3">
                      This share link has expired
                    </p>
                    <p className="text-sm text-red-700 mb-4">
                      Please ask the holder to create a new share link
                    </p>
                  </div>
                  <Button
                    onClick={() => navigate('/')}
                    variant="outline"
                    className="w-full"
                  >
                    Return Home
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Footer Info */}
        <div className="text-center text-sm text-gray-600">
          <p>
            By accessing this credential, you agree to our{' '}
            <a href="/terms" className="text-[#009A44] hover:underline">
              Terms of Service
            </a>
            {' '}and{' '}
            <a href="/privacy" className="text-[#009A44] hover:underline">
              Privacy Policy
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};
