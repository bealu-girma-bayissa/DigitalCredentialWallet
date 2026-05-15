import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, ShieldCheck, Globe, Zap, Lock, Smartphone, CheckCircle2, Building2 } from "lucide-react";

interface HeroProps {
  onApplyClick: () => void;
  onDownloadForm: () => void;
}

export function Hero({ onApplyClick, onDownloadForm }: HeroProps) {
  return (
    <section className="relative min-h-screen bg-[#FFFFFF] text-[#333333] flex items-center overflow-hidden">
      {/* Background Image - Ethiopia theme */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{
          backgroundImage: 'url(/image1.png)',
          opacity: 0.08
        }}
      />

      {/* Gradient overlays for readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/70 to-white/85 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0056D2]/5 via-transparent to-transparent pointer-events-none" />

      {/* Decorative accent elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-96 h-96 bg-[#0056D2]/8 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-10 w-[500px] h-[500px] bg-[#0056D2]/8 rounded-full blur-3xl" />
        <div className="absolute top-1/3 left-1/4 w-64 h-64 bg-[#0056D2]/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 w-full">
        {/* Main Title Section */}
        <div className="text-center mb-12 sm:mb-16 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2.5 px-5 py-2.5 bg-white text-[#0056D2] rounded-full border border-[#0056D2]/20 shadow-sm w-fit mx-auto mb-6 sm:mb-8">
            <ShieldCheck className="w-5 h-5" />
            <span className="text-sm font-bold tracking-wide">
              Ethiopia's Digital Credentials Platform
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] text-[#333333] mb-6 sm:mb-8 tracking-tight">
            <span className="text-[#0056D2]">
              Digital Credentials
            </span>
            <br />
            <span>for All Ethiopians</span>
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-[#666666] leading-relaxed max-w-3xl mx-auto font-medium">
            A national platform connecting <span className="text-[#0056D2] font-semibold">Issuers</span>, <span className="text-[#0056D2] font-semibold">Citizens</span>, and <span className="text-[#0056D2] font-semibold">Verifiers</span> with secure, government-grade digital credentials trusted nationwide.
          </p>
        </div>

        {/* Ecosystem Flow Diagram - 3 Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 mb-8 sm:mb-12 items-center">
          {/* Left: Issuers */}
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-6 sm:p-7 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-12 w-12 rounded-xl bg-[#0056D2] flex items-center justify-center flex-shrink-0">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-[#333333]">Issuers</h3>
            </div>
            <ul className="space-y-2.5">
              {["Universities & Colleges", "Government Agencies", "Professional Bodies"].map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-sm text-[#666666]">
                  <span className="w-2 h-2 rounded-full bg-[#0056D2] flex-shrink-0" />
                  <span className="font-medium">{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs font-bold text-[#0056D2] flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-[#0056D2] animate-pulse" />
                Issue Verified Credentials
              </p>
            </div>
          </div>

          {/* Center: Wallet - highlighted card */}
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-6 sm:p-7 border-2 border-[#0056D2]/30 shadow-md relative z-10 hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
            <div className="text-center mb-5">
              <div className="h-16 w-16 rounded-2xl bg-[#0056D2] flex items-center justify-center mx-auto shadow-lg">
                <Smartphone className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-lg font-bold text-[#333333] mt-3">Your Digital Wallet</h3>
              <p className="text-sm text-[#666666] font-medium mt-1">Secure | Encrypted | Always Available</p>
            </div>
            <div className="space-y-2.5">
              {["National ID Card", "Diplomas & Certificates", "Professional Licenses"].map((item) => (
                <div key={item} className="flex items-center gap-3 text-sm text-[#666666] bg-gray-50 px-4 py-2.5 rounded-lg">
                  <CheckCircle2 className="w-4 h-4 text-[#0056D2] flex-shrink-0" />
                  <span className="font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Verifiers */}
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-6 sm:p-7 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-12 w-12 rounded-xl bg-[#0056D2] flex items-center justify-center flex-shrink-0">
                <CheckCircle2 className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-[#333333]">Verifiers</h3>
            </div>
            <ul className="space-y-2.5">
              {["Employers", "Banks & Financial", "Immigration Services"].map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-sm text-[#666666]">
                  <span className="w-2 h-2 rounded-full bg-[#0056D2] flex-shrink-0" />
                  <span className="font-medium">{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs font-bold text-[#0056D2] flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-[#0056D2] animate-pulse" />
                Verify Instantly
              </p>
            </div>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-10 sm:mb-14">
          <Button
            size="lg"
            className="bg-[#0056D2] hover:bg-[#0044A8] text-white h-14 px-10 sm:px-12 text-base sm:text-lg font-bold rounded-xl shadow-lg shadow-[#0056D2]/30 transition-all hover:shadow-xl hover:-translate-y-1"
            onClick={onApplyClick}
          >
            <span className="flex items-center gap-2">
              Get Started Now
              <ArrowRight className="w-5 h-5" />
            </span>
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="border-2 border-[#0056D2] text-[#0056D2] hover:bg-blue-50 h-14 px-10 sm:px-12 text-base sm:text-lg font-bold rounded-xl transition-all hover:-translate-y-1"
            onClick={onDownloadForm}
          >
            Learn More
          </Button>
        </div>

        {/* Trust Indicators */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {[
            { icon: ShieldCheck, label: "Government Certified" },
            { icon: Lock, label: "End-to-End Encrypted" },
            { icon: Smartphone, label: "Mobile Ready" }
          ].map((item, idx) => (
            <div key={idx} className="flex items-center gap-3 p-4 bg-white/90 backdrop-blur-sm rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-[#0056D2]/30 transition-all">
              <div className="h-10 w-10 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0">
                <item.icon className="w-5 h-5 text-[#0056D2]" />
              </div>
              <span className="text-sm font-bold text-[#333333]">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}