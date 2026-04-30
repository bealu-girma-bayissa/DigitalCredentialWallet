import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, ShieldCheck, Globe, Zap, Lock, Smartphone, CheckCircle2, Building2 } from "lucide-react";

interface HeroProps {
  onApplyClick: () => void;
  onDownloadForm: () => void;
}

export function Hero({ onApplyClick, onDownloadForm }: HeroProps) {
  return (
    <section className="relative min-h-screen bg-white text-gray-900 flex items-center overflow-hidden">
      {/* Background Image - More Visible */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{
          backgroundImage: 'url(/image1.png)',
          opacity: 0.6
        }}
      />

      {/* Overlay gradient for text readability - lighter */}
      <div className="absolute inset-0 bg-gradient-to-r from-white/70 via-white/50 to-white/40 pointer-events-none" />

      {/* Enhanced Animated accent elements with multiple layers */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Top right teal orb - floating animation */}
        <div className="absolute top-10 xs:top-16 sm:top-20 right-5 xs:right-8 sm:right-10 w-40 h-40 xs:w-56 xs:h-56 sm:w-72 sm:h-72 bg-[#2EC4B6]/8 rounded-full blur-3xl animate-pulse" style={{
          animation: 'float 6s ease-in-out infinite'
        }} />
        
        {/* Bottom left blue orb - floating animation with delay */}
        <div className="absolute bottom-10 xs:bottom-16 sm:bottom-20 left-5 xs:left-8 sm:left-10 w-56 h-56 xs:w-72 xs:h-72 sm:w-96 sm:h-96 bg-blue-500/5 rounded-full blur-3xl animate-pulse" style={{ 
          animationDelay: '1s',
          animation: 'float 8s ease-in-out infinite 2s'
        }} />

        {/* Additional accent orbs for depth */}
        <div className="absolute top-1/2 left-1/4 w-48 h-48 xs:w-64 xs:h-64 sm:w-80 sm:h-80 bg-[#1ABC9C]/4 rounded-full blur-3xl" style={{
          animation: 'float 10s ease-in-out infinite 1s'
        }} />
        
        <div className="absolute bottom-1/4 right-1/4 w-40 h-40 xs:w-56 xs:h-56 sm:w-72 sm:h-72 bg-cyan-400/3 rounded-full blur-3xl" style={{
          animation: 'float 7s ease-in-out infinite 3s'
        }} />
      </div>

      {/* Add animation keyframes */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          25% { transform: translateY(-20px) translateX(10px); }
          50% { transform: translateY(-40px) translateX(-10px); }
          75% { transform: translateY(-20px) translateX(10px); }
        }
        
        @keyframes slideInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes slideInDown {
          from { opacity: 0; transform: translateY(-30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        
        @keyframes shimmer {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
        
        .animate-slide-in-up {
          animation: slideInUp 0.6s ease-out forwards;
        }
        
        .animate-slide-in-down {
          animation: slideInDown 0.6s ease-out forwards;
        }
        
        .animate-scale-in {
          animation: scaleIn 0.5s ease-out forwards;
        }
        
        .animate-shimmer {
          animation: shimmer 3s ease-in-out infinite;
        }
      `}</style>

      <div className="relative z-10 max-w-7xl mx-auto px-2 xs:px-3 sm:px-4 md:px-6 py-12 xs:py-16 sm:py-20 w-full">
        {/* Main Title Section */}
        <div className="text-center mb-8 xs:mb-10 sm:mb-12 md:mb-16 max-w-3xl mx-auto animate-slide-in-down" style={{ animationDelay: '0.1s' }}>
          <div className="inline-flex items-center gap-1.5 xs:gap-2 px-2.5 xs:px-3 sm:px-4 py-1.5 xs:py-2 bg-[#2EC4B6]/25 text-[#2EC4B6] rounded-full border border-[#2EC4B6]/50 backdrop-blur-sm w-fit mx-auto mb-4 xs:mb-6 hover:bg-[#2EC4B6]/35 transition-all duration-300 cursor-default" style={{
            boxShadow: '0 0 20px rgba(46, 196, 182, 0.2)'
          }}>
            <ShieldCheck className="w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4 animate-shimmer" />
            <span className="text-[10px] xs:text-xs sm:text-sm font-semibold tracking-wide">
              Ethiopia's Digital Credentials Ecosystem
            </span>
          </div>

          <h1 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight font-poppins text-gray-900 mb-3 xs:mb-4 sm:mb-6 animate-slide-in-up" style={{ animationDelay: '0.2s' }}>
          {" "}
            <span className="bg-gradient-to-r from-[#2EC4B6] to-[#1ABC9C] bg-clip-text text-transparent animate-shimmer">
              Digital Credentials
            </span>
            {" "}for Everyone
          </h1>
          <p className="text-xs xs:text-sm sm:text-base md:text-lg text-gray-700 leading-relaxed max-w-2xl mx-auto font-roboto animate-slide-in-up" style={{ animationDelay: '0.3s' }}>
            A complete ecosystem connecting Issuers, Wallet Holders, and Verifiers with cryptographic security and blockchain verification.
          </p>
        </div>

        {/* Ecosystem Flow Diagram */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 xs:gap-6 sm:gap-8 md:gap-6 lg:gap-8 mb-8 xs:mb-10 sm:mb-12 md:mb-16 items-center">
          {/* Left: Issuers */}
          <div className="space-y-3 xs:space-y-4 animate-slide-in-up" style={{ animationDelay: '0.4s' }}>
            <div className="bg-white/90 backdrop-blur-sm rounded-xl xs:rounded-2xl p-4 xs:p-5 sm:p-6 border border-blue-200 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 hover:border-blue-300 group cursor-pointer">
              <div className="flex items-center gap-2 xs:gap-3 mb-3 xs:mb-4">
                <div className="h-10 w-10 xs:h-12 xs:w-12 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0 group-hover:bg-blue-200 transition-colors duration-300 group-hover:scale-110 transform">
                  <Building2 className="w-5 h-5 xs:w-6 xs:h-6 text-blue-600" />
                </div>
                <h3 className="text-sm xs:text-base font-bold text-gray-900 font-poppins">Issuers</h3>
              </div>
              <ul className="space-y-1.5 xs:space-y-2">
                <li className="flex items-center gap-2 text-[10px] xs:text-xs sm:text-sm text-gray-700 group-hover:text-gray-900 transition-colors">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0 group-hover:scale-125 transform transition-transform" />
                  <span>Universities</span>
                </li>
                <li className="flex items-center gap-2 text-[10px] xs:text-xs sm:text-sm text-gray-700 group-hover:text-gray-900 transition-colors">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0 group-hover:scale-125 transform transition-transform" />
                  <span>Government</span>
                </li>
                <li className="flex items-center gap-2 text-[10px] xs:text-xs sm:text-sm text-gray-700 group-hover:text-gray-900 transition-colors">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0 group-hover:scale-125 transform transition-transform" />
                  <span>Health Institutions</span>
                </li>
              </ul>
              <div className="mt-3 xs:mt-4 pt-3 xs:pt-4 border-t border-blue-100">
                <p className="text-[10px] xs:text-xs font-semibold text-blue-600 flex items-center gap-1">
                  <span className="inline-block w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                  Issue Credentials
                </p>
              </div>
            </div>
          </div>

          {/* Center: Wallet with Flow Lines */}
          <div className="relative animate-scale-in" style={{ animationDelay: '0.5s' }}>
            {/* Flow lines - visible on desktop */}
            <div className="hidden md:block absolute inset-y-0 -left-8 -right-8">
              <svg className="w-full h-full" viewBox="0 0 100 200" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="flowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#2EC4B6" stopOpacity="0.3" />
                    <stop offset="50%" stopColor="#2EC4B6" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#2EC4B6" stopOpacity="0.3" />
                  </linearGradient>
                </defs>
                {/* Left arrow */}
                <path d="M 0 100 Q 25 80 50 100" stroke="url(#flowGradient)" strokeWidth="2" fill="none" strokeDasharray="5,5" style={{
                  animation: 'dashflow 20s linear infinite'
                }} />
                {/* Right arrow */}
                <path d="M 50 100 Q 75 80 100 100" stroke="url(#flowGradient)" strokeWidth="2" fill="none" strokeDasharray="5,5" style={{
                  animation: 'dashflow 20s linear infinite'
                }} />
              </svg>
              <style>{`
                @keyframes dashflow {
                  to { stroke-dashoffset: -10; }
                }
              `}</style>
            </div>

            {/* Center: Digital Wallet */}
            <div className="bg-gradient-to-br from-[#2EC4B6]/20 to-[#1ABC9C]/10 backdrop-blur-sm rounded-2xl xs:rounded-3xl p-5 xs:p-6 sm:p-8 border-2 border-[#2EC4B6]/40 shadow-2xl relative z-10 hover:shadow-[0_0_40px_rgba(46,196,182,0.3)] transition-all duration-300 hover:border-[#2EC4B6]/60 group cursor-pointer">
              <div className="flex items-center justify-center mb-4 xs:mb-5 sm:mb-6">
                <div className="h-14 w-14 xs:h-16 xs:w-16 sm:h-20 sm:w-20 rounded-2xl bg-gradient-to-br from-[#2EC4B6] to-[#1ABC9C] flex items-center justify-center shadow-lg group-hover:shadow-[0_0_30px_rgba(46,196,182,0.4)] transition-all duration-300 group-hover:scale-110 transform">
                  <Smartphone className="w-7 h-7 xs:w-8 xs:h-8 sm:w-10 sm:h-10 text-white" />
                </div>
              </div>
              <h3 className="text-base xs:text-lg sm:text-xl font-bold text-gray-900 text-center font-poppins mb-2 xs:mb-3">Your Digital Wallet</h3>
              <p className="text-[10px] xs:text-xs sm:text-sm text-gray-700 text-center mb-4 xs:mb-5 font-roboto">
                Secure, Encrypted, Always Available
              </p>
              <div className="space-y-2 xs:space-y-2.5">
                <div className="flex items-center gap-2 text-[10px] xs:text-xs sm:text-sm text-gray-700 bg-white/50 px-2.5 xs:px-3 py-1.5 xs:py-2 rounded-lg hover:bg-white/80 transition-all duration-200 group-hover:translate-x-1 transform">
                  <CheckCircle2 className="w-3.5 h-3.5 xs:w-4 xs:h-4 text-[#2EC4B6] flex-shrink-0" />
                  <span>National ID</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] xs:text-xs sm:text-sm text-gray-700 bg-white/50 px-2.5 xs:px-3 py-1.5 xs:py-2 rounded-lg hover:bg-white/80 transition-all duration-200 group-hover:translate-x-1 transform">
                  <CheckCircle2 className="w-3.5 h-3.5 xs:w-4 xs:h-4 text-[#2EC4B6] flex-shrink-0" />
                  <span>Diploma</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] xs:text-xs sm:text-sm text-gray-700 bg-white/50 px-2.5 xs:px-3 py-1.5 xs:py-2 rounded-lg hover:bg-white/80 transition-all duration-200 group-hover:translate-x-1 transform">
                  <CheckCircle2 className="w-3.5 h-3.5 xs:w-4 xs:h-4 text-[#2EC4B6] flex-shrink-0" />
                  <span>License</span>
                </div>
              </div>
            </div>

            {/* Mobile flow indicators */}
            <div className="md:hidden flex justify-center gap-2 mt-4 xs:mt-5 sm:mt-6">
              <ArrowRight className="w-4 h-4 xs:w-5 xs:h-5 text-[#2EC4B6] rotate-90 animate-bounce" />
            </div>
          </div>

          {/* Right: Verifiers */}
          <div className="space-y-3 xs:space-y-4 animate-slide-in-up" style={{ animationDelay: '0.6s' }}>
            <div className="bg-white/90 backdrop-blur-sm rounded-xl xs:rounded-2xl p-4 xs:p-5 sm:p-6 border border-green-200 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 hover:border-green-300 group cursor-pointer">
              <div className="flex items-center gap-2 xs:gap-3 mb-3 xs:mb-4">
                <div className="h-10 w-10 xs:h-12 xs:w-12 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0 group-hover:bg-green-200 transition-colors duration-300 group-hover:scale-110 transform">
                  <CheckCircle2 className="w-5 h-5 xs:w-6 xs:h-6 text-green-600" />
                </div>
                <h3 className="text-sm xs:text-base font-bold text-gray-900 font-poppins">Verifiers</h3>
              </div>
              <ul className="space-y-1.5 xs:space-y-2">
                <li className="flex items-center gap-2 text-[10px] xs:text-xs sm:text-sm text-gray-700 group-hover:text-gray-900 transition-colors">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 flex-shrink-0 group-hover:scale-125 transform transition-transform" />
                  <span>Employers</span>
                </li>
                <li className="flex items-center gap-2 text-[10px] xs:text-xs sm:text-sm text-gray-700 group-hover:text-gray-900 transition-colors">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 flex-shrink-0 group-hover:scale-125 transform transition-transform" />
                  <span>Banks</span>
                </li>
                <li className="flex items-center gap-2 text-[10px] xs:text-xs sm:text-sm text-gray-700 group-hover:text-gray-900 transition-colors">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 flex-shrink-0 group-hover:scale-125 transform transition-transform" />
                  <span>Immigration</span>
                </li>
              </ul>
              <div className="mt-3 xs:mt-4 pt-3 xs:pt-4 border-t border-green-100">
                <p className="text-[10px] xs:text-xs font-semibold text-green-600 flex items-center gap-1">
                  <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  Verify Instantly
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 xs:gap-4 sm:gap-6 justify-center mb-8 xs:mb-10 sm:mb-12 animate-slide-in-up" style={{ animationDelay: '0.7s' }}>
          <Button
            size="lg"
            className="bg-[#2EC4B6] hover:bg-[#1ABC9C] text-white h-11 xs:h-12 sm:h-13 px-6 xs:px-8 sm:px-10 text-xs xs:text-sm sm:text-base font-semibold rounded-lg xs:rounded-xl shadow-2xl shadow-[#2EC4B6]/40 transition-all duration-300 hover:shadow-[#2EC4B6]/60 hover:-translate-y-1 group font-poppins hover:scale-105 transform"
            onClick={onApplyClick}
          >
            Get Started Now
            <ArrowRight className="w-4 h-4 xs:w-4.5 xs:h-4.5 sm:w-5 sm:h-5 ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
          <Button
            size="lg"
            className="border-2 border-gray-400 text-gray-900 hover:bg-gray-100 h-11 xs:h-12 sm:h-13 px-6 xs:px-8 sm:px-10 text-xs xs:text-sm sm:text-base font-semibold rounded-lg xs:rounded-xl transition-all duration-300 font-poppins hover:scale-105 transform hover:border-gray-600"
            onClick={onDownloadForm}
          >
            Learn More
          </Button>
        </div>

        {/* Trust Indicators */}
        <div className="grid grid-cols-1 xs:grid-cols-3 gap-2 xs:gap-3 sm:gap-4 animate-slide-in-up" style={{ animationDelay: '0.8s' }}>
          {[
            { icon: ShieldCheck, label: "Government Certified", color: "blue" },
            { icon: Lock, label: "End-to-End Encrypted", color: "teal" },
            { icon: Smartphone, label: "Mobile Ready", color: "green" }
          ].map((item, idx) => (
            <div key={idx} className="flex items-center gap-2 xs:gap-2.5 sm:gap-3 p-2.5 xs:p-3 sm:p-4 bg-white/85 rounded-lg xs:rounded-xl border border-gray-200 backdrop-blur-sm hover:shadow-md transition-all hover:border-[#2EC4B6]/50 hover:bg-white group cursor-pointer" style={{ animationDelay: `${0.8 + idx * 0.1}s` }}>
              <item.icon className="w-4 h-4 xs:w-5 xs:h-5 sm:w-5 sm:h-5 text-[#2EC4B6] flex-shrink-0 group-hover:scale-110 transform transition-transform" />
              <span className="text-[10px] xs:text-xs sm:text-sm font-semibold text-gray-700 font-poppins">{item.label}</span>
            </div>
          ))}
        </div>

        {/* Stats Section - Mobile-first responsive */}
        <div className="grid grid-cols-3 gap-2 xs:gap-3 sm:gap-4 mt-10 xs:mt-12 sm:mt-16 md:mt-20 pt-6 xs:pt-8 sm:pt-10 md:pt-12 border-t border-gray-200 animate-slide-in-up" style={{ animationDelay: '0.9s' }}>
          {[
            { value: '', label: "Credentials Issued" },
            { value: '', label: "Uptime" },
            { value:'', label: "Countries" }
          ].map((stat, idx) => (
            <div key={idx} className="text-center group cursor-pointer hover:scale-110 transform transition-transform duration-300" style={{ animationDelay: `${0.9 + idx * 0.1}s` }}>
              <div className="text-xl xs:text-2xl sm:text-3xl md:text-4xl font-bold text-[#2EC4B6] mb-1 xs:mb-1.5 sm:mb-2 font-poppins group-hover:text-[#1ABC9C] transition-colors">{stat.value}</div>
              <div className="text-[10px] xs:text-xs sm:text-sm text-gray-600 font-roboto group-hover:text-gray-900 transition-colors">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
