import React from "react";
import { UserPlus, Building2, Upload, ShieldCheck, ArrowRight } from "lucide-react";

const steps = [
  {
    icon: UserPlus,
    step: "01",
    title: "Create Your Account",
    description:
      "Register with your National ID. The verification process is fast and secure, taking just a few minutes.",
    time: "2 minutes",
  },
  {
    icon: Building2,
    step: "02",
    title: "Link Your Documents",
    description:
      "Connect your existing certificates, licenses, and government documents from issuing institutions.",
    time: "5 minutes",
  },
  {
    icon: Upload,
    step: "03",
    title: "Verify & Store",
    description:
      "Our system verifies document authenticity. All credentials are encrypted and stored securely.",
    time: "10 minutes",
  },
  {
    icon: ShieldCheck,
    step: "04",
    title: "Start Using Instantly",
    description:
      "Share credentials with employers or prove qualifications. Your digital wallet is available 24/7.",
    time: "Immediate",
  },
];

export function Process() {
  return (
    <section id="process" className="relative py-12 xs:py-16 sm:py-20 md:py-24 lg:py-28 bg-white overflow-hidden">
      {/* Background Image - Subtle but visible */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{
          backgroundImage: 'url(/image1.png)',
          opacity: 0.04
        }}
      />

      <div className="relative max-w-7xl mx-auto px-2 xs:px-3 sm:px-4 md:px-6 lg:px-8 z-10">
        {/* Section header - Mobile-first responsive */}
        <div className="max-w-2xl mb-8 xs:mb-10 sm:mb-12 md:mb-16">
          <span className="text-[10px] xs:text-xs sm:text-sm font-bold text-[#2EC4B6] uppercase tracking-widest inline-block font-poppins">
            Getting Started
          </span>
          <h2 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mt-2 xs:mt-3 mb-2 xs:mb-3 sm:mb-4 leading-tight font-poppins">
            Your digital wallet in <span className="text-[#2EC4B6]">minutes</span>
          </h2>
          <p className="text-gray-600 text-xs xs:text-sm sm:text-base leading-relaxed">
            Simple, secure, and fast onboarding. Get started today and experience the future of digital identity management.
          </p>
        </div>

        {/* Steps - Mobile-first: 1 col → 2 cols → 4 cols */}
        <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-6 xs:gap-8 sm:gap-10 relative">
          {/* Connecting line (desktop only) */}
          <div className="hidden lg:block absolute top-1/2 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-transparent via-[#2EC4B6]/30 to-transparent -translate-y-1/2 z-0" />

          {steps.map((step, idx) => (
            <div key={idx} className="relative group z-10">
              <div className="h-full bg-white/95 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-gray-100 hover:border-[#2EC4B6]/30 hover:shadow-xl transition-all duration-300 flex flex-col items-center text-center">
                
                {/* Step number badge (overlapping top center) */}
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 h-7 w-7 rounded-full bg-[#2EC4B6] text-white text-xs font-bold flex items-center justify-center shadow-md border-2 border-white">
                  {step.step}
                </div>

                {/* Step icon */}
                <div className="h-16 w-16 mt-2 mb-5 rounded-2xl bg-[#2EC4B6]/10 flex items-center justify-center group-hover:bg-[#2EC4B6] transition-colors duration-300">
                  <step.icon
                    className="w-8 h-8 text-[#2EC4B6] group-hover:text-white transition-colors duration-300"
                  />
                </div>

                {/* Text content */}
                <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-3 font-poppins">{step.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed flex-grow mb-6">{step.description}</p>
                
                {/* Time badge */}
                <div className="mt-auto">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2EC4B6] bg-[#2EC4B6]/10 px-3 py-1.5 rounded-full font-poppins transition-colors group-hover:bg-[#2EC4B6]/20">
                    ⏱ {step.time}
                  </span>
                </div>
              </div>

              {/* Mobile arrow between steps */}
              {idx < steps.length - 1 && (
                <div className="lg:hidden absolute -bottom-6 xs:-bottom-8 left-1/2 -translate-x-1/2 text-[#2EC4B6]/40 z-0">
                  <ArrowRight className="w-5 h-5 rotate-90" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Bottom callout - Mobile-first responsive */}
        <div className="mt-10 xs:mt-12 sm:mt-16 md:mt-20 rounded-xl xs:rounded-2xl bg-[#2EC4B6] text-white p-4 xs:p-6 sm:p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-4 xs:gap-5 sm:gap-6 md:gap-8">
          <div className="max-w-xl space-y-2 xs:space-y-3 text-center md:text-left">
            <h4 className="text-base xs:text-lg sm:text-xl font-bold font-poppins">Need help with the process?</h4>
            <p className="text-white/80 text-xs xs:text-sm leading-relaxed font-roboto">
              Our dedicated support team is available to guide you through every step.
            </p>
          </div>
          <div className="flex flex-col xs:flex-row items-center gap-4 xs:gap-6 shrink-0">
            <div className="text-center">
              <div className="text-2xl xs:text-3xl sm:text-4xl font-bold text-white">99.9%</div>
              <div className="text-[10px] xs:text-xs text-white/70 mt-1 font-medium">System Uptime</div>
            </div>
            <div className="w-px h-10 xs:h-12 bg-white/20 hidden xs:block" />
            <div className="text-center">
              <div className="text-2xl xs:text-3xl sm:text-4xl font-bold text-white">24/7</div>
              <div className="text-[10px] xs:text-xs text-white/70 mt-1 font-medium">Support Available</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
