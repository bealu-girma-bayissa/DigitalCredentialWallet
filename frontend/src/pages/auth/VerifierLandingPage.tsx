/**
 * Verifier Landing Page
 * 
 * Premium landing page for verifier registration and public verification
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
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
  Building2,
  Star,
  Users
} from 'lucide-react';

export const VerifierLandingPage: React.FC = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Eye,
      title: 'Instant Verification',
      description: 'Verify credentials in seconds with QR code scanning or manual entry',
      color: '#0056D2',
    },
    {
      icon: Globe,
      title: 'Nationwide Coverage',
      description: 'Access credentials from any issuer across the country',
      color: '#009A44',
    },
    {
      icon: Smartphone,
      title: 'Mobile Ready',
      description: 'Verify on any device - web, mobile, or desktop',
      color: '#D4A953',
    },
    {
      icon: Lock,
      title: 'Secure Verification',
      description: 'Cryptographically verified credentials with tamper detection',
      color: '#009A44',
    },
    {
      icon: Zap,
      title: 'Real-Time Results',
      description: 'Get instant verification results with detailed audit trails',
      color: '#0056D2',
    },
    {
      icon: BarChart3,
      title: 'Analytics & Reports',
      description: 'Track verification history and generate compliance reports',
      color: '#D4A953',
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
    { number: 1, title: 'Create Account', description: 'Register with your organization email' },
    { number: 2, title: 'Verify Contact', description: 'Verify email and phone number via OTP' },
    { number: 3, title: 'Organization Info', description: 'Provide organization details and documents' },
    { number: 4, title: 'Define Use Case', description: 'Specify your verification requirements' },
    { number: 5, title: 'Authorization', description: 'Confirm authorized representative status' },
    { number: 6, title: 'Submit Application', description: 'Submit for review and approval' },
  ];

  return (
    <div className="min-h-screen bg-[#F7F5F0]">
      {/* ===== NAVIGATION ===== */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-[#E2DDD4] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-3.5 flex items-center justify-between">
          <button onClick={() => navigate('/')} className="flex items-center gap-3 group cursor-pointer">
            <img src="/ethiologo.png" alt="Logo" className="h-10 w-10 rounded-xl object-contain shadow-sm" />
            <div>
              <h1 className="text-xl font-bold text-[#1A2820] leading-none">National Digital Wallet</h1>
              <p className="text-[10px] font-bold text-[#D4A953] uppercase tracking-widest">Ethiopia</p>
            </div>
          </button>
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost"
              onClick={() => navigate('/?openLogin=true')}
              className="text-[#4A5351] hover:text-[#D4A953] hover:bg-[#D4A953]/10"
            >
              Login
            </Button>
            <Button 
              onClick={() => navigate('/')}
              variant="outline"
              className="border-[#D4A953]/40 text-[#4A5351] hover:border-[#D4A953] hover:text-[#D4A953]"
            >
              Back
            </Button>
          </div>
        </div>
      </header>

      {/* ===== HERO ===== */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0A2E4A] via-[#0F3A5C] to-[#164870]" />
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(212,169,83,0.3) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(0,86,210,0.2) 0%, transparent 50%)'
        }} />
        <div className="relative max-w-7xl mx-auto px-4 lg:px-8 py-20 lg:py-28">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full border border-white/20">
                <Star size={14} className="text-[#D4A953]" />
                <span className="text-sm font-medium text-white/90">Trusted Verification Platform</span>
              </div>
              <div className="space-y-5">
                <h2 className="text-4xl lg:text-5xl xl:text-6xl font-bold text-white leading-tight">
                  Verify Credentials <span className="text-[#D4A953]">Instantly</span>
                </h2>
                <p className="text-lg text-[#B8CCDD] max-w-lg leading-relaxed">
                  Authenticate digital credentials from any issuer with confidence and security
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button 
                  onClick={() => navigate('/auth/verifier-register')}
                  className="bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold py-6 px-8 text-base gap-2 shadow-lg shadow-[#D4A953]/30 hover:shadow-xl transition-all"
                >
                  Register as Verifier <ArrowRight className="w-5 h-5" />
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => navigate('/?openLogin=true')}
                  className="border-white/30 text-white hover:bg-white/10 font-semibold py-6 px-8 text-base"
                >
                  Sign In
                </Button>
              </div>
              <div className="pt-4 border-t border-white/15">
                <p className="text-sm text-[#B8CCDD] mb-3 font-semibold">Quick Verify Without Registration:</p>
                <Button 
                  onClick={() => navigate('/verify/p/demo')}
                  variant="outline"
                  className="border-[#D4A953]/40 text-[#D4A953] hover:bg-[#D4A953]/10 gap-2"
                >
                  <QrCode className="w-4 h-4" />
                  Verify a Credential Now
                </Button>
              </div>
            </div>

            {/* Hero Card */}
            <div className="hidden lg:block">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/15 shadow-2xl">
                <div className="space-y-5">
                  {[
                    { icon: CheckCircle2, label: 'Instant Results', sub: 'Get verification results in seconds' },
                    { icon: Globe, label: 'Nationwide Access', sub: 'Verify credentials from any issuer' },
                    { icon: Lock, label: 'Secure & Compliant', sub: 'Cryptographically verified' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                      <div className="w-11 h-11 bg-[#D4A953]/20 rounded-xl flex items-center justify-center flex-shrink-0">
                        <item.icon className="w-5 h-5 text-[#D4A953]" />
                      </div>
                      <div>
                        <p className="font-semibold text-white text-sm">{item.label}</p>
                        <p className="text-xs text-[#B8CCDD]">{item.sub}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-6 pt-5 border-t border-white/10 flex items-center gap-3">
                  <div className="flex -space-x-2">
                    {[1,2,3,4].map(i => (
                      <div key={i} className="w-8 h-8 rounded-full bg-[#D4A953]/30 border-2 border-[#0F3A5C] flex items-center justify-center">
                        <Users size={12} className="text-[#D4A953]" />
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-[#B8CCDD]"><strong className="text-white">1000+</strong> verifications processed daily</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FEATURES ===== */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="text-center space-y-3 mb-14">
            <div className="inline-flex items-center gap-2 bg-[#0056D2]/10 px-4 py-2 rounded-full border border-[#0056D2]/20">
              <Eye size={14} className="text-[#0056D2]" />
              <span className="text-sm font-bold text-[#0056D2]">Platform Features</span>
            </div>
            <h3 className="text-3xl lg:text-4xl font-bold text-[#1A2820]">Why Choose Our Platform</h3>
            <p className="text-base text-[#4A5351] max-w-2xl mx-auto">
              Trusted by organizations to verify authentic digital credentials
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="group p-6 rounded-2xl border border-[#E2DDD4] bg-[#FAFAF7] hover:bg-white hover:shadow-lg hover:border-[#0056D2]/30 transition-all duration-300 cursor-default"
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-colors"
                    style={{ backgroundColor: `${feature.color}15` }}
                  >
                    <Icon className="w-6 h-6" style={{ color: feature.color }} />
                  </div>
                  <h4 className="font-bold text-[#1A2820] text-base mb-2">{feature.title}</h4>
                  <p className="text-sm text-[#4A5351] leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== USE CASES ===== */}
      <section className="py-20 bg-[#F7F5F0]">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="text-center space-y-3 mb-14">
            <h3 className="text-3xl lg:text-4xl font-bold text-[#1A2820]">Common Use Cases</h3>
            <p className="text-base text-[#4A5351] max-w-2xl mx-auto">
              Organizations across sectors are verifying credentials
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {useCases.map((useCase, index) => {
              const Icon = useCase.icon;
              return (
                <div key={index} className="p-5 rounded-2xl bg-white border border-[#E2DDD4] hover:shadow-md hover:border-[#0056D2]/30 transition-all group">
                  <div className="w-11 h-11 bg-[#0056D2]/10 rounded-xl flex items-center justify-center mb-3 group-hover:bg-[#0056D2]/15 transition-colors">
                    <Icon className="w-5 h-5 text-[#0056D2]" />
                  </div>
                  <h4 className="font-bold text-[#1A2820] text-sm mb-1.5">{useCase.title}</h4>
                  <p className="text-xs text-[#4A5351] leading-relaxed">{useCase.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== REGISTRATION PROCESS ===== */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="text-center space-y-3 mb-14">
            <h3 className="text-3xl lg:text-4xl font-bold text-[#1A2820]">Simple Registration Process</h3>
            <p className="text-base text-[#4A5351]">Get started in 6 easy steps</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {steps.map((step, index) => (
              <div key={index} className="relative group">
                <div className="p-5 rounded-2xl bg-[#FAFAF7] border border-[#E2DDD4] hover:bg-white hover:shadow-md hover:border-[#0056D2]/30 transition-all h-full">
                  <div className="w-9 h-9 rounded-full bg-[#0056D2] text-white flex items-center justify-center font-bold text-sm mb-3 shadow-sm shadow-[#0056D2]/30">
                    {step.number}
                  </div>
                  <h4 className="font-bold text-[#1A2820] text-sm mb-1">{step.title}</h4>
                  <p className="text-xs text-[#4A5351] leading-relaxed">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== REQUIREMENTS ===== */}
      <section className="py-20 bg-[#F7F5F0]">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="text-center space-y-3 mb-14">
            <h3 className="text-3xl lg:text-4xl font-bold text-[#1A2820]">Requirements</h3>
            <p className="text-base text-[#4A5351]">What you need to get started</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-[#E2DDD4] overflow-hidden shadow-sm">
              <div className="p-5 bg-gradient-to-r from-[#D4A953]/10 to-transparent border-b border-[#E2DDD4]">
                <h4 className="flex items-center gap-2 font-bold text-[#1A2820]">
                  <Landmark className="w-5 h-5 text-[#D4A953]" />
                  Organization Requirements
                </h4>
              </div>
              <div className="p-5 space-y-3">
                {['Registered organization', 'Legal authority to verify documents', 'Official domain email address', 'Valid business registration'].map((req, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <CheckCircle2 className="w-4 h-4 text-[#009A44] flex-shrink-0" />
                    <span className="text-sm text-[#4A5351]">{req}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-[#E2DDD4] overflow-hidden shadow-sm">
              <div className="p-5 bg-gradient-to-r from-[#0056D2]/8 to-transparent border-b border-[#E2DDD4]">
                <h4 className="flex items-center gap-2 font-bold text-[#1A2820]">
                  <Zap className="w-5 h-5 text-[#0056D2]" />
                  Technical Requirements
                </h4>
              </div>
              <div className="p-5 space-y-3">
                {['Secure API integration', 'QR code scanning capability', 'Credential verification system', 'Data security compliance'].map((req, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <CheckCircle2 className="w-4 h-4 text-[#009A44] flex-shrink-0" />
                    <span className="text-sm text-[#4A5351]">{req}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== HOW TO GET STARTED ===== */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="text-center space-y-3 mb-14">
            <h3 className="text-3xl lg:text-4xl font-bold text-[#1A2820]">How to Get Started</h3>
            <p className="text-base text-[#4A5351]">Choose your verification method</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-[#FAFAF7] rounded-2xl border-2 border-[#D4A953]/30 overflow-hidden hover:shadow-lg transition-all">
              <div className="p-5 bg-gradient-to-r from-[#D4A953]/10 to-transparent border-b border-[#D4A953]/20">
                <h4 className="flex items-center gap-2 font-bold text-[#1A2820]">
                  <Eye className="w-5 h-5 text-[#D4A953]" />
                  Quick Verify (No Registration)
                </h4>
              </div>
              <div className="p-5 space-y-2.5">
                {[
                  'Click "Verify a Credential Now" button',
                  'Or receive a shared link from holder',
                  'Click the verification link',
                  'Review credential details',
                  'Click "Verify Credential"',
                  'Get instant result',
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-sm text-[#4A5351]">
                    <span className="w-5 h-5 rounded-full bg-[#D4A953]/15 text-[#D4A953] flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">{i+1}</span>
                    {item}
                  </div>
                ))}
                <p className="text-xs text-[#009A44] font-medium pt-2 flex items-center gap-1">
                  <CheckCircle2 size={12} /> No login required
                </p>
              </div>
            </div>
            <div className="bg-[#FAFAF7] rounded-2xl border-2 border-[#0056D2]/30 overflow-hidden hover:shadow-lg transition-all">
              <div className="p-5 bg-gradient-to-r from-[#0056D2]/8 to-transparent border-b border-[#0056D2]/20">
                <h4 className="flex items-center gap-2 font-bold text-[#1A2820]">
                  <Building2 className="w-5 h-5 text-[#0056D2]" />
                  Full Registration
                </h4>
              </div>
              <div className="p-5 space-y-2.5">
                {[
                  'Click "Register Your Organization"',
                  'Follow 6-step registration',
                  'Create account with email',
                  'Verify OTP',
                  'Submit organization details',
                  'Submit application',
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-sm text-[#4A5351]">
                    <span className="w-5 h-5 rounded-full bg-[#0056D2]/15 text-[#0056D2] flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">{i+1}</span>
                    {item}
                  </div>
                ))}
                <p className="text-xs text-[#009A44] font-medium pt-2 flex items-center gap-1">
                  <CheckCircle2 size={12} /> Get API access & dashboard
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A2E4A] to-[#164870]" />
        <div className="relative max-w-4xl mx-auto px-4 lg:px-8 py-20 text-center space-y-7">
          <h3 className="text-3xl lg:text-4xl font-bold text-white">Ready to Get Started?</h3>
          <p className="text-lg text-[#B8CCDD] max-w-xl mx-auto">
            Join organizations verifying authentic digital credentials across Ethiopia
          </p>
          <Button 
            onClick={() => navigate('/auth/verifier-register')}
            className="bg-[#D4A953] text-[#1A2820] hover:bg-[#E8C97A] font-bold py-6 px-8 text-base gap-2 shadow-lg shadow-[#D4A953]/30"
          >
            Register Your Organization <ArrowRight className="w-5 h-5" />
          </Button>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="bg-[#1A2820] text-[#8A9590] py-12">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            {[
              { title: 'Product', links: ['Features', 'Pricing', 'Security'] },
              { title: 'Company', links: ['About', 'Blog', 'Contact'] },
              { title: 'Legal', links: ['Privacy', 'Terms', 'Compliance'] },
              { title: 'Support', links: ['Documentation', 'API Docs', 'Help Center'] },
            ].map((col, i) => (
              <div key={i}>
                <h4 className="font-bold text-[#D4A953] mb-4 text-sm uppercase tracking-wider">{col.title}</h4>
                <ul className="space-y-2.5 text-sm">
                  {col.links.map((link, j) => (
                    <li key={j}><a href="#" className="hover:text-white transition-colors">{link}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-[#2D3B35] pt-8 text-center text-sm">
            <p>&copy; 2024 National Digital Credential Wallet — Ethiopia. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
