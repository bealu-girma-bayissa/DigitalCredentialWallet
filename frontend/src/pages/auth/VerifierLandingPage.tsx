/**
 * Verifier Landing Page
 * 
 * Professional landing page for verifier registration and public verification
 * Inspired by DigiLocker's structure and design patterns
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Landmark, 
  CheckCircle2, 
  ArrowRight, 
  Shield, 
  Zap, 
  Globe,
  Lock,
  BarChart3,
  Eye,
  FileText,
  Smartphone,
  TrendingUp,
  Award,
  QrCode,
  Building2
} from 'lucide-react';

export const VerifierLandingPage: React.FC = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Eye,
      title: 'Instant Verification',
      description: 'Verify credentials in seconds with QR code scanning or manual entry'
    },
    {
      icon: Globe,
      title: 'Nationwide Coverage',
      description: 'Access credentials from any issuer across the country'
    },
    {
      icon: Smartphone,
      title: 'Mobile Ready',
      description: 'Verify on any device - web, mobile, or desktop'
    },
    {
      icon: Lock,
      title: 'Secure Verification',
      description: 'Cryptographically verified credentials with tamper detection'
    },
    {
      icon: Zap,
      title: 'Real-Time Results',
      description: 'Get instant verification results with detailed audit trails'
    },
    {
      icon: BarChart3,
      title: 'Analytics & Reports',
      description: 'Track verification history and generate compliance reports'
    }
  ];

  const useCases = [
    {
      icon: Award,
      title: 'Employment Verification',
      description: 'Verify job applicant credentials and qualifications'
    },
    {
      icon: FileText,
      title: 'License Verification',
      description: 'Confirm professional licenses and certifications'
    },
    {
      icon: Landmark,
      title: 'Government Services',
      description: 'Verify documents for official government processes'
    },
    {
      icon: TrendingUp,
      title: 'Background Checks',
      description: 'Conduct thorough credential verification for hiring'
    }
  ];

  const steps = [
    {
      number: 1,
      title: 'Create Account',
      description: 'Register with your organization email'
    },
    {
      number: 2,
      title: 'Verify Contact',
      description: 'Verify email and phone number via OTP'
    },
    {
      number: 3,
      title: 'Organization Info',
      description: 'Provide organization details and documents'
    },
    {
      number: 4,
      title: 'Define Use Case',
      description: 'Specify your verification requirements'
    },
    {
      number: 5,
      title: 'Authorization',
      description: 'Confirm authorized representative status'
    },
    {
      number: 6,
      title: 'Submit Application',
      description: 'Submit for review and approval'
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation Header */}
      <div className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-purple-600 rounded-lg flex items-center justify-center">
              <Landmark className="w-6 h-6 text-gray-900" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Digital Credential Wallet</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost"
              onClick={() => navigate('/?openLogin=true')}
              className="text-gray-700 hover:text-purple-600"
            >
              Login
            </Button>
            <Button 
              onClick={() => navigate('/')}
              variant="outline"
              className="border-gray-300"
            >
              Back
            </Button>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="bg-gradient-to-br from-purple-50/50 via-white to-blue-50/30">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-20 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h2 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                  Verify Credentials Instantly
                </h2>
                <p className="text-xl text-gray-600">
                  Authenticate digital credentials from any issuer with confidence and security
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={() => navigate('/auth/verifier-register')}
                  className="bg-purple-600 hover:bg-purple-700 text-gray-900 font-semibold py-6 px-8 text-lg gap-2"
                >
                  Register as Verifier <ArrowRight className="w-5 h-5" />
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => navigate('/?openLogin=true')}
                  className="border-purple-600 text-purple-600 hover:bg-purple-50 font-semibold py-6 px-8 text-lg"
                >
                  Sign In
                </Button>
              </div>
              <div className="pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600 mb-3 font-semibold">Quick Verify Without Registration:</p>
                <Button 
                  onClick={() => navigate('/verify/p/demo')}
                  variant="outline"
                  className="border-purple-300 text-purple-600 hover:bg-purple-50 gap-2"
                >
                  <QrCode className="w-4 h-4" />
                  Verify a Credential Now
                </Button>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl p-12 border border-purple-200">
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-purple-200 rounded-lg flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Instant Results</p>
                      <p className="text-sm text-gray-600">Get verification results in seconds</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-purple-200 rounded-lg flex items-center justify-center">
                      <Globe className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Nationwide Access</p>
                      <p className="text-sm text-gray-600">Verify credentials from any issuer</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-purple-200 rounded-lg flex items-center justify-center">
                      <Lock className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Secure & Compliant</p>
                      <p className="text-sm text-gray-600">Cryptographically verified</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Key Features */}
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-20">
        <div className="text-center space-y-4 mb-16">
          <h3 className="text-4xl font-bold text-gray-900">Why Choose Us</h3>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Trusted by organizations to verify authentic digital credentials
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div key={index} className="group">
                <Card className="h-full border-0 shadow-md hover:shadow-lg transition-all hover:border-l-4 hover:border-l-purple-600">
                  <CardContent className="pt-8">
                    <div className="space-y-4">
                      <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center group-hover:bg-purple-200 transition-colors">
                        <Icon className="w-7 h-7 text-purple-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 text-lg">{feature.title}</h4>
                        <p className="text-gray-600 text-sm mt-2">{feature.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>
      </div>

      {/* Use Cases */}
      <div className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h3 className="text-4xl font-bold text-gray-900">Common Use Cases</h3>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Organizations across sectors are verifying credentials
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {useCases.map((useCase, index) => {
              const Icon = useCase.icon;
              return (
                <Card key={index} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="pt-6">
                    <div className="space-y-3">
                      <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                        <Icon className="w-6 h-6 text-purple-600" />
                      </div>
                      <h4 className="font-semibold text-gray-900">{useCase.title}</h4>
                      <p className="text-sm text-gray-600">{useCase.description}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>

      {/* Registration Process */}
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-20">
        <div className="text-center space-y-4 mb-16">
          <h3 className="text-4xl font-bold text-gray-900">Simple Registration Process</h3>
          <p className="text-lg text-gray-600">Get started in 6 easy steps</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              <Card className="border-t-4 border-t-purple-600 h-full">
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-full bg-purple-600 text-gray-900 flex items-center justify-center font-bold text-sm">
                      {step.number}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 text-sm">{step.title}</h4>
                      <p className="text-xs text-gray-600 mt-1">{step.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-1/2 -right-2 w-4 h-0.5 bg-purple-300 -translate-y-1/2" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Requirements Section */}
      <div className="bg-blue-50 py-20">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h3 className="text-4xl font-bold text-gray-900">Requirements</h3>
            <p className="text-lg text-gray-600">What you need to get started</p>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            <Card className="border-0 shadow-md">
              <CardHeader className="bg-gradient-to-r from-purple-100 to-transparent">
                <CardTitle className="flex items-center gap-2">
                  <Landmark className="w-5 h-5 text-purple-600" />
                  Organization Requirements
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-3">
                {[
                  'Registered organization',
                  'Legal authority to verify documents',
                  'Official domain email address',
                  'Valid business registration'
                ].map((req, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                    <span className="text-gray-700">{req}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card className="border-0 shadow-md">
              <CardHeader className="bg-gradient-to-r from-purple-100 to-transparent">
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-purple-600" />
                  Technical Requirements
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-3">
                {[
                  'Secure API integration',
                  'QR code scanning capability',
                  'Credential verification system',
                  'Data security compliance'
                ].map((req, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                    <span className="text-gray-700">{req}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* How to Use Section */}
      <div className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h3 className="text-4xl font-bold text-gray-900">How to Get Started</h3>
            <p className="text-lg text-gray-600">Choose your verification method</p>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            <Card className="border-0 shadow-md border-l-4 border-l-purple-600">
              <CardHeader className="bg-gradient-to-r from-purple-100 to-transparent">
                <CardTitle className="flex items-center gap-2">
                  <Eye className="w-5 h-5 text-purple-600" />
                  Quick Verify (No Registration)
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-3">
                <ol className="space-y-2 text-sm text-gray-700">
                  <li>1. Click "Verify a Credential Now" button</li>
                  <li>2. Or receive a shared link from holder</li>
                  <li>3. Click the verification link</li>
                  <li>4. Review credential details</li>
                  <li>5. Click "Verify Credential"</li>
                  <li>6. Get instant result</li>
                  <li className="text-xs text-gray-500 pt-2">✓ No login required</li>
                </ol>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-md border-l-4 border-l-purple-600">
              <CardHeader className="bg-gradient-to-r from-purple-100 to-transparent">
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-purple-600" />
                  Full Registration
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-3">
                <ol className="space-y-2 text-sm text-gray-700">
                  <li>1. Click "Register Your Organization"</li>
                  <li>2. Follow 6-step registration</li>
                  <li>3. Create account with email</li>
                  <li>4. Verify OTP</li>
                  <li>5. Submit organization details</li>
                  <li>6. Submit application</li>
                  <li className="text-xs text-gray-500 pt-2">✓ Get API access & dashboard</li>
                </ol>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <div className="bg-gradient-to-r from-purple-600 to-purple-700 py-20">
        <div className="max-w-4xl mx-auto px-4 lg:px-8 text-center space-y-8">
          <div className="space-y-4">
            <h3 className="text-4xl font-bold text-gray-900">Ready to Get Started?</h3>
            <p className="text-lg text-gray-900/90">
              Join organizations verifying authentic digital credentials
            </p>
          </div>
          <Button 
            onClick={() => navigate('/auth/verifier-register')}
            className="bg-white text-purple-600 hover:bg-gray-100 font-semibold py-6 px-8 text-lg gap-2"
          >
            Register Your Organization <ArrowRight className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-gray-900 transition">Features</a></li>
                <li><a href="#" className="hover:text-gray-900 transition">Pricing</a></li>
                <li><a href="#" className="hover:text-gray-900 transition">Security</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-gray-900 transition">About</a></li>
                <li><a href="#" className="hover:text-gray-900 transition">Blog</a></li>
                <li><a href="#" className="hover:text-gray-900 transition">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-gray-900 transition">Privacy</a></li>
                <li><a href="#" className="hover:text-gray-900 transition">Terms</a></li>
                <li><a href="#" className="hover:text-gray-900 transition">Compliance</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Support</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-gray-900 transition">Documentation</a></li>
                <li><a href="#" className="hover:text-gray-900 transition">API Docs</a></li>
                <li><a href="#" className="hover:text-gray-900 transition">Help Center</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm">
            <p>&copy; 2024 Digital Credential Wallet. All rights reserved.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
