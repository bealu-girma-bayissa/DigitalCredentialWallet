import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, ShieldCheck, Globe, Zap, Lock, Smartphone, CheckCircle2, Building2 } from "lucide-react";

interface HeroProps {
  onApplyClick: () => void;
  onDownloadForm: () => void;
}

export function Hero({ onApplyClick, onDownloadForm }: HeroProps) {
  return (
    <section className="relative min-h-screen bg-gradient-to-br from-gray-50 via-white to-[#02B3E4]/5 text-gray-900 flex items-center overflow-hidden">
      {/* Background Image - Subtle and elegant */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{
          backgroundImage: 'url(/image1.png)',
          opacity: 0.03
        }}
      />

      {/* Modern gradient mesh overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#02B3E4]/10 via-transparent to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-blue-500/5 via-transparent to-transparent pointer-events-none" />

      {/* Enhanced Animated accent elements - Modern glassmorphism style */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Floating orbs with glassmorphism effect */}
        <div className="absolute top-20 right-10 w-96 h-96 bg-gradient-to-br from-[#02B3E4]/20 to-[#0050FF]/10 rounded-full blur-3xl" style={{
          animation: 'float 8s ease-in-out infinite'
        }} />
        
        <div className="absolute bottom-20 left-10 w-[500px] h-[500px] bg-gradient-to-tr from-blue-500/15 to-purple-500/10 rounded-full blur-3xl" style={{ 
          animation: 'float 10s ease-in-out infinite 2s'
        }} />

        <div className="absolute top-1/3 left-1/3 w-80 h-80 bg-gradient-to-br from-cyan-400/10 to-[#02B3E4]/5 rounded-full blur-3xl" style={{
          animation: 'float 12s ease-in-out infinite 1s'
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
        <div className="text-center mb-12 xs:mb-14 sm:mb-16 md:mb-20 max-w-4xl mx-auto animate-slide-in-down" style={{ animationDelay: '0.1s' }}>
          <div className="inline-flex items-center gap-2 xs:gap-2.5 px-4 xs:px-5 sm:px-6 py-2 xs:py-2.5 bg-white/80 backdrop-blur-md text-[#02B3E4] rounded-full border-2 border-[#02B3E4]/30 shadow-lg shadow-[#02B3E4]/10 w-fit mx-auto mb-6 xs:mb-8 hover:bg-white hover:border-[#02B3E4]/50 hover:shadow-xl hover:shadow-[#02B3E4]/20 transition-all duration-300 cursor-default group">
            <div className="relative">
              <ShieldCheck className="w-4 h-4 xs:w-5 xs:h-5 sm:w-5 sm:h-5 animate-shimmer" />
              <div className="absolute inset-0 bg-[#02B3E4]/20 rounded-full blur-md group-hover:blur-lg transition-all" />
            </div>
            <span className="text-xs xs:text-sm sm:text-base font-bold tracking-wide">
              🇪🇹 Ethiopia's Digital Credentials Ecosystem
            </span>
          </div>

          <h1 className="text-3xl xs:text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-[1.1] font-poppins text-gray-900 mb-6 xs:mb-7 sm:mb-8 animate-slide-in-up tracking-tight" style={{ animationDelay: '0.2s' }}>
            <span className="bg-gradient-to-r from-[#02B3E4] via-[#0050FF] to-[#0038B3] bg-clip-text text-transparent animate-shimmer drop-shadow-sm">
              Digital Credentials
            </span>
            <br />
            <span className="text-gray-900">for Everyone</span>
          </h1>
          <p className="text-sm xs:text-base sm:text-lg md:text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto font-roboto animate-slide-in-up font-medium" style={{ animationDelay: '0.3s' }}>
            A complete ecosystem connecting <span className="text-[#02B3E4] font-semibold">Issuers</span>, <span className="text-[#02B3E4] font-semibold">Wallet Holders</span>, and <span className="text-[#02B3E4] font-semibold">Verifiers</span> with cryptographic security and blockchain verification.
          </p>
        </div>

        {/* Ecosystem Flow Diagram */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 xs:gap-6 sm:gap-8 md:gap-8 lg:gap-12 xl:gap-16 mb-8 xs:mb-10 sm:mb-12 md:mb-16 items-center">
          {/* Left: Issuers */}
          <div className="space-y-3 xs:space-y-4 animate-slide-in-up" style={{ animationDelay: '0.4s' }}>
            <div className="bg-white/95 backdrop-blur-xl rounded-2xl xs:rounded-3xl p-5 xs:p-6 sm:p-7 border-2 border-blue-100 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-3 hover:border-blue-300 group cursor-pointer relative overflow-hidden">
              {/* Gradient overlay on hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl" />
              
              <div className="relative z-10">
                <div className="flex items-center gap-3 xs:gap-4 mb-4 xs:mb-5">
                  <div className="h-12 w-12 xs:h-14 xs:w-14 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/30 group-hover:shadow-xl group-hover:shadow-blue-500/50 transition-all duration-500 group-hover:scale-110 transform">
                    <Building2 className="w-6 h-6 xs:w-7 xs:h-7 text-white" />
                  </div>
                  <h3 className="text-base xs:text-lg font-extrabold text-gray-900 font-poppins">Issuers</h3>
                </div>
                <ul className="space-y-2 xs:space-y-2.5">
                  <li className="flex items-center gap-2.5 text-xs xs:text-sm sm:text-base text-gray-700 group-hover:text-gray-900 transition-colors">
                    <span className="w-2 h-2 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 flex-shrink-0 group-hover:scale-150 transform transition-transform shadow-sm" />
                    <span className="font-medium">Universities</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-xs xs:text-sm sm:text-base text-gray-700 group-hover:text-gray-900 transition-colors">
                    <span className="w-2 h-2 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 flex-shrink-0 group-hover:scale-150 transform transition-transform shadow-sm" />
                    <span className="font-medium">Government</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-xs xs:text-sm sm:text-base text-gray-700 group-hover:text-gray-900 transition-colors">
                    <span className="w-2 h-2 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 flex-shrink-0 group-hover:scale-150 transform transition-transform shadow-sm" />
                    <span className="font-medium">Health Institutions</span>
                  </li>
                </ul>
                <div className="mt-4 xs:mt-5 pt-4 xs:pt-5 border-t border-blue-100">
                  <p className="text-xs xs:text-sm font-bold text-blue-600 flex items-center gap-2">
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse shadow-sm shadow-blue-500/50" />
                    Issue Credentials
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Center: Wallet */}
          <div className="relative animate-scale-in" style={{ animationDelay: '0.5s' }}>

            {/* Center: Digital Wallet */}
            <div className="bg-gradient-to-br from-white/95 via-[#02B3E4]/5 to-white/95 backdrop-blur-xl rounded-3xl xs:rounded-[2rem] p-6 xs:p-7 sm:p-9 border-2 border-[#02B3E4]/40 shadow-2xl relative z-10 hover:shadow-[0_20px_60px_rgba(46,196,182,0.25)] transition-all duration-500 hover:border-[#02B3E4]/70 hover:scale-105 group cursor-pointer overflow-hidden">
              {/* Animated gradient background */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#02B3E4]/10 via-transparent to-[#0050FF]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <div className="relative z-10">
                <div className="flex items-center justify-center mb-5 xs:mb-6 sm:mb-7">
                  <div className="relative">
                    <div className="h-16 w-16 xs:h-20 xs:w-20 sm:h-24 sm:w-24 rounded-2xl bg-gradient-to-br from-[#02B3E4] via-[#0050FF] to-[#0038B3] flex items-center justify-center shadow-2xl shadow-[#02B3E4]/40 group-hover:shadow-[0_0_40px_rgba(46,196,182,0.6)] transition-all duration-500 group-hover:scale-110 transform">
                      <Smartphone className="w-8 h-8 xs:w-10 xs:h-10 sm:w-12 sm:h-12 text-white drop-shadow-lg" />
                    </div>
                    {/* Pulse ring effect */}
                    <div className="absolute inset-0 rounded-2xl bg-[#02B3E4]/30 animate-ping opacity-75" />
                  </div>
                </div>
                <h3 className="text-lg xs:text-xl sm:text-2xl font-extrabold text-gray-900 text-center font-poppins mb-3 xs:mb-4 tracking-tight">Your Digital Wallet</h3>
                <p className="text-xs xs:text-sm sm:text-base text-gray-600 text-center mb-5 xs:mb-6 font-roboto font-medium">
                  Secure • Encrypted • Always Available
                </p>
                <div className="space-y-2.5 xs:space-y-3">
                  <div className="flex items-center gap-3 text-xs xs:text-sm sm:text-base text-gray-700 bg-white/70 backdrop-blur-sm px-3 xs:px-4 py-2.5 xs:py-3 rounded-xl hover:bg-white transition-all duration-300 group-hover:translate-x-2 transform shadow-sm hover:shadow-md border border-gray-100">
                    <CheckCircle2 className="w-4 h-4 xs:w-5 xs:h-5 text-[#02B3E4] flex-shrink-0" />
                    <span className="font-semibold">National ID</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs xs:text-sm sm:text-base text-gray-700 bg-white/70 backdrop-blur-sm px-3 xs:px-4 py-2.5 xs:py-3 rounded-xl hover:bg-white transition-all duration-300 group-hover:translate-x-2 transform shadow-sm hover:shadow-md border border-gray-100">
                    <CheckCircle2 className="w-4 h-4 xs:w-5 xs:h-5 text-[#02B3E4] flex-shrink-0" />
                    <span className="font-semibold">Diploma</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs xs:text-sm sm:text-base text-gray-700 bg-white/70 backdrop-blur-sm px-3 xs:px-4 py-2.5 xs:py-3 rounded-xl hover:bg-white transition-all duration-300 group-hover:translate-x-2 transform shadow-sm hover:shadow-md border border-gray-100">
                    <CheckCircle2 className="w-4 h-4 xs:w-5 xs:h-5 text-[#02B3E4] flex-shrink-0" />
                    <span className="font-semibold">License</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile flow indicators */}
            <div className="md:hidden flex justify-center gap-2 mt-4 xs:mt-5 sm:mt-6">
              <ArrowRight className="w-4 h-4 xs:w-5 xs:h-5 text-[#02B3E4] rotate-90 animate-bounce" />
            </div>
          </div>

          {/* Right: Verifiers */}
          <div className="space-y-3 xs:space-y-4 animate-slide-in-up" style={{ animationDelay: '0.6s' }}>
            <div className="bg-white/95 backdrop-blur-xl rounded-2xl xs:rounded-3xl p-5 xs:p-6 sm:p-7 border-2 border-green-100 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-3 hover:border-green-300 group cursor-pointer relative overflow-hidden">
              {/* Gradient overlay on hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-green-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl" />
              
              <div className="relative z-10">
                <div className="flex items-center gap-3 xs:gap-4 mb-4 xs:mb-5">
                  <div className="h-12 w-12 xs:h-14 xs:w-14 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-green-500/30 group-hover:shadow-xl group-hover:shadow-green-500/50 transition-all duration-500 group-hover:scale-110 transform">
                    <CheckCircle2 className="w-6 h-6 xs:w-7 xs:h-7 text-white" />
                  </div>
                  <h3 className="text-base xs:text-lg font-extrabold text-gray-900 font-poppins">Verifiers</h3>
                </div>
                <ul className="space-y-2 xs:space-y-2.5">
                  <li className="flex items-center gap-2.5 text-xs xs:text-sm sm:text-base text-gray-700 group-hover:text-gray-900 transition-colors">
                    <span className="w-2 h-2 rounded-full bg-gradient-to-r from-green-500 to-green-600 flex-shrink-0 group-hover:scale-150 transform transition-transform shadow-sm" />
                    <span className="font-medium">Employers</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-xs xs:text-sm sm:text-base text-gray-700 group-hover:text-gray-900 transition-colors">
                    <span className="w-2 h-2 rounded-full bg-gradient-to-r from-green-500 to-green-600 flex-shrink-0 group-hover:scale-150 transform transition-transform shadow-sm" />
                    <span className="font-medium">Banks</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-xs xs:text-sm sm:text-base text-gray-700 group-hover:text-gray-900 transition-colors">
                    <span className="w-2 h-2 rounded-full bg-gradient-to-r from-green-500 to-green-600 flex-shrink-0 group-hover:scale-150 transform transition-transform shadow-sm" />
                    <span className="font-medium">Immigration</span>
                  </li>
                </ul>
                <div className="mt-4 xs:mt-5 pt-4 xs:pt-5 border-t border-green-100">
                  <p className="text-xs xs:text-sm font-bold text-green-600 flex items-center gap-2">
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse shadow-sm shadow-green-500/50" />
                    Verify Instantly
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 xs:gap-5 sm:gap-6 justify-center mb-10 xs:mb-12 sm:mb-14 animate-slide-in-up" style={{ animationDelay: '0.7s' }}>
          <Button
            size="lg"
            className="bg-gradient-to-r from-[#02B3E4] via-[#0050FF] to-[#0038B3] hover:from-[#0050FF] hover:via-[#0038B3] hover:to-[#0D9A8C] text-white h-12 xs:h-13 sm:h-14 px-8 xs:px-10 sm:px-12 text-sm xs:text-base sm:text-lg font-bold rounded-xl xs:rounded-2xl shadow-2xl shadow-[#02B3E4]/50 transition-all duration-300 hover:shadow-[#02B3E4]/70 hover:-translate-y-2 hover:scale-105 group font-poppins relative overflow-hidden"
            onClick={onApplyClick}
          >
            <span className="relative z-10 flex items-center gap-2">
              Get Started Now
              <ArrowRight className="w-5 h-5 xs:w-5.5 xs:h-5.5 sm:w-6 sm:h-6 group-hover:translate-x-2 transition-transform" />
            </span>
            {/* Shine effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="border-2 border-gray-300 text-gray-900 hover:bg-gray-50 hover:border-gray-400 h-12 xs:h-13 sm:h-14 px-8 xs:px-10 sm:px-12 text-sm xs:text-base sm:text-lg font-bold rounded-xl xs:rounded-2xl transition-all duration-300 font-poppins hover:scale-105 transform shadow-lg hover:shadow-xl"
            onClick={onDownloadForm}
          >
            Learn More
          </Button>
        </div>

        {/* Trust Indicators */}
        <div className="grid grid-cols-1 xs:grid-cols-3 gap-3 xs:gap-4 sm:gap-5 animate-slide-in-up" style={{ animationDelay: '0.8s' }}>
          {[
            { icon: ShieldCheck, label: "Government Certified", color: "blue" },
            { icon: Lock, label: "End-to-End Encrypted", color: "teal" },
            { icon: Smartphone, label: "Mobile Ready", color: "green" }
          ].map((item, idx) => (
            <div key={idx} className="flex items-center gap-3 xs:gap-3.5 sm:gap-4 p-3.5 xs:p-4 sm:p-5 bg-white/90 backdrop-blur-md rounded-xl xs:rounded-2xl border-2 border-gray-100 hover:border-[#02B3E4]/40 hover:shadow-xl hover:shadow-[#02B3E4]/10 transition-all duration-300 hover:bg-white hover:-translate-y-1 group cursor-pointer" style={{ animationDelay: `${0.8 + idx * 0.1}s` }}>
              <div className="h-10 w-10 xs:h-11 xs:w-11 sm:h-12 sm:w-12 rounded-xl bg-[#02B3E4]/10 flex items-center justify-center flex-shrink-0 group-hover:bg-[#02B3E4] transition-all duration-300 group-hover:scale-110 transform shadow-sm">
                <item.icon className="w-5 h-5 xs:w-5.5 xs:h-5.5 sm:w-6 sm:h-6 text-[#02B3E4] group-hover:text-white transition-colors duration-300" />
              </div>
              <span className="text-xs xs:text-sm sm:text-base font-bold text-gray-800 font-poppins group-hover:text-gray-900">{item.label}</span>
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
              <div className="text-xl xs:text-2xl sm:text-3xl md:text-4xl font-bold text-[#02B3E4] mb-1 xs:mb-1.5 sm:mb-2 font-poppins group-hover:text-[#0050FF] transition-colors">{stat.value}</div>
              <div className="text-[10px] xs:text-xs sm:text-sm text-gray-600 font-roboto group-hover:text-gray-900 transition-colors">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
