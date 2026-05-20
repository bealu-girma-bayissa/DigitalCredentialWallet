/**
 * Issuer Landing Page
 * 
 * Professional landing page for issuer registration
 * Inspired by DigiLocker's structure and design patterns
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Building2, 
  CheckCircle2, 
  ArrowRight, 
  Shield, 
  Zap, 
  Globe,
  Lock,
  BarChart3,
  Users,
  FileText,
  Smartphone,
  TrendingUp,
  Award
} from 'lucide-react';

export const IssuerLandingPage: React.FC = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Shield,
      title: 'Secure & Verified',
      description: 'Issue digitally signed credentials with cryptographic verification'
    },
    {
      icon: Globe,
      title: 'Nationwide Access',
      description: 'Credentials accessible to citizens across the country'
    },
    {
      icon: Smartphone,
      title: 'Mobile Ready',
      description: 'Citizens can access credentials on mobile and web'
    },
    {
      icon: Lock,
      title: 'Data Privacy',
      description: 'Comply with data protection and security standards'
    },
    {
      icon: Zap,
      title: 'Easy Integration',
      description: 'Simple API for seamless system integration'
    },
    {
      icon: BarChart3,
      title: 'Analytics & Reports',
      description: 'Track issuance metrics and verify usage patterns'
    }
  ];

  const useCases = [
    {
      icon: Award,
      title: 'Educational Certificates',
      description: 'Issue degrees, diplomas, and academic certificates'
    },
    {
      icon: FileText,
      title: 'Professional Licenses',
      description: 'Distribute professional certifications and licenses'
    },
    {
      icon: Building2,
      title: 'Government Documents',
      description: 'Issue official government-issued credentials'
    },
    {
      icon: TrendingUp,
      title: 'Employment Records',
      description: 'Provide verified employment and experience certificates'
    }
  ];

  const steps = [
    {
      number: 1,
      title: 'Create Account',
      description: 'Register with your official organization email'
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
      description: 'Specify what credentials you will issue'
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
    {
      number: 7,
      title: 'Go Live',
      description: 'Receive API credentials and start issuing'
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation Header */}
      <div className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-[#009A44] rounded-lg flex items-center justify-center">
              <Building2 className="w-6 h-6 text-gray-900" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Digital Credential Wallet</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost"
              onClick={() => navigate('/?openLogin=true')}
              className="text-gray-700 hover:text-[#009A44]"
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
      <div className="bg-gradient-to-br from-[#009A44]/5 via-white to-blue-50/30">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-20 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h2 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                  Issue Verified Digital Credentials
                </h2>
                <p className="text-xl text-gray-600">
                  Enable citizens to securely store and share verified documents issued by your organization
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={() => navigate('/auth/issuer-register')}
                  className="bg-[#009A44] hover:bg-[#007A35] text-gray-900 font-semibold py-6 px-8 text-lg gap-2"
                >
                  Register as Issuer <ArrowRight className="w-5 h-5" />
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => navigate('/?openLogin=true')}
                  className="border-[#009A44] text-[#009A44] hover:bg-[#009A44]/5 font-semibold py-6 px-8 text-lg"
                >
                  Sign In
                </Button>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="bg-gradient-to-br from-[#009A44]/10 to-blue-100/30 rounded-2xl p-12 border border-[#009A44]/20">
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-[#009A44]/20 rounded-lg flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6 text-[#009A44]" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Secure Issuance</p>
                      <p className="text-sm text-gray-600">Cryptographically signed</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-[#009A44]/20 rounded-lg flex items-center justify-center">
                      <Globe className="w-6 h-6 text-[#009A44]" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Nationwide Reach</p>
                      <p className="text-sm text-gray-600">Citizens across the country</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-[#009A44]/20 rounded-lg flex items-center justify-center">
                      <Lock className="w-6 h-6 text-[#009A44]" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Privacy Protected</p>
                      <p className="text-sm text-gray-600">Data security compliant</p>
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
            Trusted by organizations to issue and manage verified digital credentials
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div key={index} className="group">
                <Card className="h-full border-0 shadow-md hover:shadow-lg transition-all hover:border-l-4 hover:border-l-[#009A44]">
                  <CardContent className="pt-8">
                    <div className="space-y-4">
                      <div className="w-14 h-14 bg-[#009A44]/10 rounded-xl flex items-center justify-center group-hover:bg-[#009A44]/20 transition-colors">
                        <Icon className="w-7 h-7 text-[#009A44]" />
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
              Organizations across sectors are issuing verified credentials
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {useCases.map((useCase, index) => {
              const Icon = useCase.icon;
              return (
                <Card key={index} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="pt-6">
                    <div className="space-y-3">
                      <div className="w-12 h-12 bg-[#009A44]/10 rounded-lg flex items-center justify-center">
                        <Icon className="w-6 h-6 text-[#009A44]" />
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
          <p className="text-lg text-gray-600">Get started in 7 easy steps</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              <Card className="border-t-4 border-t-[#009A44] h-full">
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-full bg-[#009A44] text-gray-900 flex items-center justify-center font-bold text-sm">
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
                <div className="hidden lg:block absolute top-1/2 -right-2 w-4 h-0.5 bg-[#009A44]/30 -translate-y-1/2" />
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
              <CardHeader className="bg-gradient-to-r from-[#009A44]/10 to-transparent">
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-[#009A44]" />
                  Organization Requirements
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-3">
                {[
                  'Registered organization',
                  'Legal authority to issue documents',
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
              <CardHeader className="bg-gradient-to-r from-[#009A44]/10 to-transparent">
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-[#009A44]" />
                  Technical Requirements
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-3">
                {[
                  'Digital signature capability',
                  'Secure API integration',
                  'Document generation system',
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
            <p className="text-lg text-gray-600">Three simple ways to begin your journey</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-0 shadow-md">
              <CardHeader className="bg-gradient-to-r from-[#009A44]/10 to-transparent">
                <CardTitle className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#009A44] text-gray-900 flex items-center justify-center text-sm font-bold">1</div>
                  From Home Page
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-3">
                <ol className="space-y-2 text-sm text-gray-700">
                  <li>1. Visit the home page</li>
                  <li>2. Click "For Institutions" card</li>
                  <li>3. Click "Register Institution" button</li>
                  <li>4. You'll be redirected here</li>
                  <li>5. Click "Register Your Organization"</li>
                </ol>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-md">
              <CardHeader className="bg-gradient-to-r from-[#009A44]/10 to-transparent">
                <CardTitle className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#009A44] text-gray-900 flex items-center justify-center text-sm font-bold">2</div>
                  Direct URL
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-3">
                <ol className="space-y-2 text-sm text-gray-700">
                  <li>1. Go to registration page directly</li>
                  <li>2. URL: /auth/issuer-register</li>
                  <li>3. Start filling the form</li>
                  <li>4. Follow the 7 steps</li>
                  <li>5. Submit application</li>
                </ol>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-md">
              <CardHeader className="bg-gradient-to-r from-[#009A44]/10 to-transparent">
                <CardTitle className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#009A44] text-gray-900 flex items-center justify-center text-sm font-bold">3</div>
                  From This Page
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-3">
                <ol className="space-y-2 text-sm text-gray-700">
                  <li>1. You're on the issuer landing page</li>
                  <li>2. Scroll down to see all features</li>
                  <li>3. Review the 7-step process</li>
                  <li>4. Click "Register Your Organization"</li>
                  <li>5. Begin registration</li>
                </ol>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <div className="bg-gradient-to-r from-[#009A44] to-[#007A35] py-20">
        <div className="max-w-4xl mx-auto px-4 lg:px-8 text-center space-y-8">
          <div className="space-y-4">
            <h3 className="text-4xl font-bold text-gray-900">Ready to Get Started?</h3>
            <p className="text-lg text-gray-900/90">
              Join organizations issuing verified digital credentials to citizens
            </p>
          </div>
          <Button 
            onClick={() => navigate('/auth/issuer-register')}
            className="bg-white text-[#009A44] hover:bg-gray-100 font-semibold py-6 px-8 text-lg gap-2"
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
