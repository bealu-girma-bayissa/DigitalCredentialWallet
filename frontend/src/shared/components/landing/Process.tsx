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
    <section id="process" className="relative pt-12 xs:pt-16 sm:pt-20 md:pt-24 lg:pt-28 pb-8 sm:pb-12 lg:pb-16 bg-white overflow-hidden">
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
          <span className="text-[10px] xs:text-xs sm:text-sm font-bold text-[#02B3E4] uppercase tracking-widest inline-block font-poppins">
            Getting Started
          </span>
          <h2 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mt-2 xs:mt-3 mb-2 xs:mb-3 sm:mb-4 leading-tight font-poppins">
            Your digital wallet in <span className="text-[#02B3E4]">minutes</span>
          </h2>
          <p className="text-gray-600 text-xs xs:text-sm sm:text-base leading-relaxed">
            Simple, secure, and fast onboarding. Get started today and experience the future of digital identity management.
          </p>
        </div>

        {/* Steps - Mobile-first: 1 col → 2 cols → 4 cols */}
        <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-6 xs:gap-8 sm:gap-10 relative">
          {/* Connecting line (desktop only) */}
          <div className="hidden lg:block absolute top-1/2 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-transparent via-[#02B3E4]/30 to-transparent -translate-y-1/2 z-0" />

          {steps.map((step, idx) => (
            <div key={idx} className="relative group z-10">
              <div className="h-full bg-white/95 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-gray-100 hover:border-[#02B3E4]/30 hover:shadow-xl transition-all duration-300 flex flex-col items-center text-center">
                
                {/* Step number badge (overlapping top center) */}
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 h-7 w-7 rounded-full bg-[#02B3E4] text-white text-xs font-bold flex items-center justify-center shadow-md border-2 border-white">
                  {step.step}
                </div>

                {/* Step icon */}
                <div className="h-16 w-16 mt-2 mb-5 rounded-2xl bg-[#02B3E4]/10 flex items-center justify-center group-hover:bg-[#02B3E4] transition-colors duration-300">
                  <step.icon
                    className="w-8 h-8 text-[#02B3E4] group-hover:text-white transition-colors duration-300"
                  />
                </div>

                {/* Text content */}
                <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-3 font-poppins">{step.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed flex-grow mb-6">{step.description}</p>
                
                {/* Time badge */}
                <div className="mt-auto">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#02B3E4] bg-[#02B3E4]/10 px-3 py-1.5 rounded-full font-poppins transition-colors group-hover:bg-[#02B3E4]/20">
                    ⏱ {step.time}
                  </span>
                </div>
              </div>

              {/* Mobile arrow between steps */}
              {idx < steps.length - 1 && (
                <div className="lg:hidden absolute -bottom-6 xs:-bottom-8 left-1/2 -translate-x-1/2 text-[#02B3E4]/40 z-0">
                  <ArrowRight className="w-5 h-5 rotate-90" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Bottom callout - Modernized */}
        <div className="mt-12 sm:mt-16 md:mt-24 rounded-2xl bg-gradient-to-r from-[#02B3E4] to-[#0050FF] shadow-lg shadow-[#02B3E4]/20 text-white p-8 md:p-10 flex flex-col lg:flex-row items-center justify-between gap-8 relative overflow-hidden">
          {/* Decorative background elements */}
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none" />

          {/* Text Content */}
          <div className="max-w-xl space-y-3 text-center lg:text-left relative z-10 flex-1">
            <h4 className="text-2xl sm:text-3xl font-bold font-poppins">Need help with the process?</h4>
            <p className="text-white/90 text-sm sm:text-base leading-relaxed font-roboto max-w-md mx-auto lg:mx-0">
              Our dedicated support team is available around the clock to guide you through every step of getting your digital wallet ready.
            </p>
          </div>

          {/* Action Button */}
          <div className="relative z-10">
            <a href="#contact" className="inline-flex items-center gap-2 bg-white text-[#02B3E4] px-6 py-3.5 rounded-xl font-bold hover:bg-gray-50 transition-colors shadow-sm whitespace-nowrap">
              Contact Support
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          {/* Stats Container */}
          <div className="flex flex-row items-center justify-center lg:justify-end gap-6 sm:gap-10 shrink-0 relative z-10">
            <div className="text-center">
              <div className="text-3xl sm:text-4xl font-bold text-white tracking-tight">99.9%</div>
              <div className="text-xs sm:text-sm text-white/80 mt-1 font-medium">System Uptime</div>
            </div>
            <div className="w-px h-12 sm:h-16 bg-white/20" />
            <div className="text-center">
              <div className="text-3xl sm:text-4xl font-bold text-white tracking-tight">24/7</div>
              <div className="text-xs sm:text-sm text-white/80 mt-1 font-medium">Support Available</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
