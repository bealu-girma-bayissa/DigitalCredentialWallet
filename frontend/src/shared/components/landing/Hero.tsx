import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2 } from "lucide-react";

interface HeroProps {
  onApplyClick: () => void;
  onDownloadForm: () => void;
}

export function Hero({ onApplyClick, onDownloadForm }: HeroProps) {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-screen bg-gradient-to-br from-[#1B2A2F] via-[#243B3F] to-[#2C4A4E] text-white overflow-hidden flex flex-col"
    >
      {/* Background grid overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff04_1px,transparent_1px),linear-gradient(to_bottom,#ffffff04_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none opacity-30" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#D4A953]/5 via-transparent to-transparent pointer-events-none" />

      {/* Warm accent orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-96 h-96 bg-[#D4A953]/8 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-20 left-10 w-[500px] h-[500px] bg-[#02B3E4]/6 rounded-full blur-[150px] animate-pulse" style={{ animationDelay: "1s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-[#C4956A]/5 rounded-full blur-[180px]" />
      </div>

      {/* Right Logo with animated border ring - top left */}
      <div className="absolute top-20 sm:top-24 left-4 sm:left-6 lg:left-8 z-30">
        <div className="relative w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24">
          {/* Animated rotating border ring */}
          <div className="absolute inset-0 rounded-full border-2 border-transparent animate-spin-slow" 
               style={{ borderImage: "linear-gradient(135deg, #D4A953, #02B3E4, #D4A953) 1" }} 
          />
          {/* Pulsing ring */}
          <div className="absolute -inset-2 rounded-full border border-[#D4A953]/30 animate-ping-soft opacity-40" />
          {/* Outer glow */}
          <div className="absolute -inset-3 rounded-full bg-gradient-to-br from-[#D4A953]/10 to-[#02B3E4]/8 blur-sm animate-pulse" style={{ animationDuration: "2s" }} />
          {/* Logo */}
          <div className="relative w-full h-full rounded-full overflow-hidden border-2 border-[#D4A953]/30 bg-gradient-to-br from-[#1B2A2F] to-[#243B3F] p-1.5 shadow-2xl shadow-[#D4A953]/20 z-10">
            <img src="/rightlogo.png" alt="Ethiopia Digital Identity Logo" className="w-full h-full object-contain rounded-full animate-float" style={{ animationDuration: "3s" }} />
          </div>
          {/* Hello Register label */}
          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
            <span className="text-[8px] sm:text-[10px] font-bold text-[#D4A953] bg-[#1B2A2F]/80 backdrop-blur-sm px-2 py-0.5 rounded-full border border-[#D4A953]/20 animate-pulse" style={{ animationDuration: "2s" }}>
Ethiopia Digital Identity
            </span>
          </div>
        </div>
      </div>

      {/* Push below fixed header */}
      <div className="pt-16 sm:pt-20 flex flex-col flex-1">
        {/* Title section */}
        <div className={`px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-4 transition-all duration-1000 ${isVisible ? 'animate-slide-in-up' : 'opacity-0'}`}>
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 sm:px-5 py-1.5 sm:py-2 bg-[#1B2A2F]/70 text-[#D4A953] rounded-full border border-[#D4A953]/25 shadow-sm mb-4 backdrop-blur-md">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="text-[10px] sm:text-xs font-bold tracking-wide">National Digital Credentials Platform</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight">
              <span className="bg-gradient-to-r from-[#D4A953] via-[#E8C97A] to-[#D4A953] bg-clip-text text-transparent">
                Ethiopian Digital
              </span>
              <br />
              <span className="text-[#F0EDE5]">Credential Wallet System</span>
            </h1>
          </div>
        </div>

        {/* Image showcase */}
        <div className={`flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 pb-4 transition-all duration-1000 delay-200 ${isVisible ? 'animate-slide-in-up' : 'opacity-0'}`}>
          <div className="relative w-full max-w-6xl">
            {/* Central glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-[#D4A953]/5 rounded-full blur-[180px] animate-pulse pointer-events-none" style={{ animationDuration: "4s" }} />

            {/* Image grid: main large + 2 side cards */}
            <div className="relative flex items-center justify-center gap-4 sm:gap-6 lg:gap-8">
              {/* Left card */}
              <div className="hidden sm:block w-[160px] md:w-[200px] lg:w-[280px] shrink-0 mt-12 sm:mt-16">
                <div className="group relative rounded-2xl sm:rounded-3xl border-2 border-[#D4A953]/20 bg-gradient-to-b from-[#243B3F] to-[#1B2A2F] p-1.5 sm:p-2 shadow-2xl overflow-hidden hover:scale-105 hover:-rotate-2 transition-all duration-500">
                  <div className="rounded-xl sm:rounded-2xl overflow-hidden">
                    <img
                      src="/imagecopy3.png"
                      alt="Digital Documents"
                      className="w-full h-[180px] sm:h-[220px] lg:h-[300px] object-cover hover:scale-110 transition-transform duration-700"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1B2A2F]/60 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-2 left-2 right-2 flex justify-between items-center pointer-events-none">
                    <span className="text-[8px] sm:text-[10px] font-semibold bg-[#1B2A2F]/70 px-2 py-0.5 rounded-full border border-[#D4A953]/20 text-[#F0EDE5]">Documents</span>
                    <span className="text-[8px] sm:text-[10px] text-[#D4A953] font-bold">✓ Secured</span>
                  </div>
                </div>
              </div>

              {/* Center - main large display */}
              <div className="w-full max-w-[420px] sm:max-w-[500px] md:max-w-[580px] lg:max-w-[680px]">
                <div className="group relative rounded-3xl sm:rounded-[40px] border-[3px] border-[#D4A953]/20 bg-gradient-to-b from-[#243B3F] to-[#1B2A2F] p-2 sm:p-3 shadow-2xl shadow-[#D4A953]/10 hover:-translate-y-2 transition-all duration-500">
                  {/* Glow border */}
                  <div className="absolute -inset-0.5 bg-gradient-to-br from-[#D4A953] via-[#02B3E4] to-[#D4A953] rounded-[36px] sm:rounded-[44px] blur-sm opacity-15 group-hover:opacity-35 transition-opacity duration-500 pointer-events-none" />

                  <div className="rounded-2xl sm:rounded-[32px] overflow-hidden relative">
                    <img
                      src="/image.png"
                      alt="Digital Credential Platform"
                      className="w-full h-[280px] sm:h-[360px] md:h-[460px] lg:h-[540px] object-cover rounded-2xl sm:rounded-[32px] group-hover:scale-105 transition-transform duration-700"
                    />
                    {/* Gradient depth */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-[#D4A953]/8 via-transparent to-transparent pointer-events-none" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1B2A2F]/60 via-transparent to-transparent pointer-events-none" />
                    {/* Bottom badge */}
                    <div className="absolute bottom-3 sm:bottom-5 left-3 sm:left-5 right-3 sm:right-5 flex items-center justify-between pointer-events-none">
                      <span className="text-[10px] sm:text-sm font-semibold bg-[#1B2A2F]/70 backdrop-blur-md px-3 sm:px-5 py-1.5 sm:py-2.5 rounded-full border border-[#D4A953]/15 text-[#F0EDE5]">
                        Digital Credential Wallet
                      </span>
                      <span className="text-[9px] sm:text-xs text-[#D4A953] font-bold bg-[#1B2A2F]/70 backdrop-blur-md px-3 sm:px-5 py-1.5 sm:py-2.5 rounded-full border border-[#D4A953]/20">
                        Ethiopia
                      </span>
                    </div>
                  </div>
                </div>

                {/* Thumbnail strip */}
                <div className="flex items-center justify-center gap-3 sm:gap-4 mt-4 sm:mt-6">
                  {[
                    { src: "/image.png", label: "Platform" },
                    { src: "/imagecopy2.png", label: "Credentials" },
                    { src: "/imagecopy3.png", label: "Documents" },
                    { src: "/ethiologo.png", label: "Ethiopia" },
                  ].map((img, idx) => (
                    <div key={idx} className="group/thumb relative w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-xl sm:rounded-2xl overflow-hidden border-2 border-[#D4A953]/15 hover:border-[#D4A953]/60 transition-all duration-300 hover:scale-125 hover:-translate-y-2 shadow-lg cursor-pointer flex-shrink-0">
                      <img src={img.src} alt={img.label} className="w-full h-full object-cover rounded-xl sm:rounded-2xl transition-transform duration-300 group-hover/thumb:scale-110" />
                      <div className="absolute inset-0 bg-[#1B2A2F]/30 group-hover/thumb:bg-transparent transition-all duration-300" />
                      {idx === 0 && <div className="absolute -top-1 -right-1 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-[#D4A953] rounded-full border-2 border-[#1B2A2F] shadow-md shadow-[#D4A953]/50" />}
                    </div>
                  ))}
                </div>

                {/* CTA buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6 sm:mt-8">
                  <Button size="lg" className="bg-gradient-to-r from-[#D4A953] to-[#C49A45] hover:from-[#E8C97A] hover:to-[#D4A953] text-[#1B2A2F] h-10 sm:h-12 px-6 sm:px-10 text-xs sm:text-sm lg:text-base font-bold rounded-xl shadow-lg shadow-[#D4A953]/30 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 border border-[#D4A953]/50" onClick={onApplyClick}>
                    <span className="flex items-center gap-1.5 sm:gap-2">Get Started Now <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" /></span>
                  </Button>
                  <Button size="lg" variant="outline" className="border-2 border-[#D4A953]/50 text-[#D4A953] hover:bg-[#D4A953]/10 h-10 sm:h-12 px-6 sm:px-10 text-xs sm:text-sm lg:text-base font-bold rounded-xl transition-all duration-300 hover:-translate-y-1 bg-transparent" onClick={onDownloadForm}>
                    Learn More
                  </Button>
                </div>
              </div>

              {/* Right card */}
              <div className="hidden sm:block w-[130px] md:w-[170px] lg:w-[240px] shrink-0 mb-12 sm:mb-16">
                <div className="group relative rounded-2xl sm:rounded-3xl border-2 border-[#02B3E4]/15 bg-gradient-to-b from-[#243B3F] to-[#1B2A2F] p-1.5 sm:p-2 shadow-2xl overflow-hidden hover:scale-105 hover:rotate-2 transition-all duration-500">
                  <div className="rounded-xl sm:rounded-2xl overflow-hidden">
                    <img src="/imagecopy2.png" alt="Secure Credentials" className="w-full h-[160px] sm:h-[200px] lg:h-[260px] object-cover hover:scale-110 transition-transform duration-700" />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1B2A2F]/60 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-2 left-2 right-2 flex justify-between items-center pointer-events-none">
                    <span className="text-[8px] sm:text-[10px] font-semibold bg-[#1B2A2F]/70 px-2 py-0.5 rounded-full border border-[#02B3E4]/20 text-[#F0EDE5]">Credentials</span>
                    <span className="text-[8px] sm:text-[10px] text-[#02B3E4] font-bold">W3C ✓</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}