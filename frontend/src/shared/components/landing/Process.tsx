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
          opacity: 0.12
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
          <div className="hidden lg:block absolute top-8 md:top-10 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent" />

          {steps.map((step, idx) => (
            <div key={idx} className="relative group">
              {/* Step icon - Responsive sizing */}
              <div className="relative mb-4 xs:mb-5 sm:mb-6">
                <div className="h-14 w-14 xs:h-16 xs:w-16 sm:h-18 sm:w-18 md:h-20 md:w-20 rounded-xl xs:rounded-2xl bg-white/95 border border-gray-300 flex items-center justify-center group-hover:bg-[#2EC4B6] group-hover:border-[#2EC4B6] transition-all duration-300 shadow-sm group-hover:shadow-md group-hover:shadow-[#2EC4B6]/20 backdrop-blur-sm">
                  <step.icon
                    className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 text-[#2EC4B6] group-hover:text-white transition-colors duration-300"
                  />
                </div>
                <span className="absolute -top-1.5 xs:-top-2 -right-1.5 xs:-right-2 h-5 w-5 xs:h-6 xs:w-6 rounded-full bg-[#2EC4B6] text-white text-[9px] xs:text-[10px] font-bold flex items-center justify-center">
                  {step.step}
                </span>
              </div>

              <div className="space-y-1.5 xs:space-y-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm xs:text-base font-bold text-gray-900 leading-tight">{step.title}</h3>
                </div>
                <p className="text-xs xs:text-sm text-gray-600 leading-relaxed">{step.description}</p>
                <div className="pt-1.5 xs:pt-2">
                  <span className="inline-flex items-center gap-1 text-[10px] xs:text-xs font-semibold text-[#2EC4B6] bg-[#2EC4B6]/10 px-2 xs:px-3 py-1 rounded-full font-poppins">
                    ⏱ {step.time}
                  </span>
                </div>
              </div>

              {/* Mobile arrow between steps */}
              {idx < steps.length - 1 && (
                <div className="lg:hidden flex justify-start mt-4 xs:mt-6 text-[#2EC4B6]">
                  <ArrowRight className="w-4 h-4 xs:w-5 xs:h-5 rotate-90" />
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
