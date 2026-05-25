import React from "react";
import { Link } from "react-router-dom";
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
    <section id="process" className="relative pt-12 xs:pt-16 sm:pt-20 md:pt-24 lg:pt-28 pb-8 sm:pb-12 lg:pb-16 bg-[#161E1C] border-t border-[#D4A953]/20 overflow-hidden">
      {/* Decorative background glows */}
      <div className="absolute top-1/4 right-0 w-80 h-80 bg-[#D4A953]/10 rounded-full blur-[110px] pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-96 h-96 bg-[#D4A953]/5 rounded-full blur-[130px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-2 xs:px-3 sm:px-4 md:px-6 lg:px-8 z-10">
        {/* Section header */}
        <div className="max-w-2xl mb-8 xs:mb-10 sm:mb-12 md:mb-16">
          <span className="text-[10px] xs:text-xs sm:text-sm font-bold text-[#D4A953] uppercase tracking-widest inline-block font-sans">
            Getting Started
          </span>
          <h2 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-bold text-[#F0EDE5] mt-2 xs:mt-3 mb-2 xs:mb-3 sm:mb-4 leading-tight font-sans">
            Your digital wallet in <span className="bg-gradient-to-r from-[#D4A953] to-[#E8C97A] bg-clip-text text-transparent">minutes</span>
          </h2>
          <p className="text-[#A1B0AA] text-xs xs:text-sm sm:text-base leading-relaxed font-sans">
            Simple, secure, and fast onboarding. Get started today and experience the future of digital identity management.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-6 xs:gap-8 sm:gap-10 relative">
          <div className="hidden lg:block absolute top-1/2 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-transparent via-[#D4A953]/30 to-transparent -translate-y-1/2 z-0" />

          {steps.map((step, idx) => (
            <div key={idx} className="relative group z-10">
              <div className="h-full bg-[#1C2522] rounded-2xl p-6 border border-[#D4A953]/20 hover:border-[#D4A953]/50 hover:shadow-[0_8px_30px_rgb(212,169,83,0.1)] transition-all duration-300 flex flex-col items-center text-center shadow-sm">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 h-7 w-7 rounded-full bg-[#D4A953] text-[#131917] text-xs font-bold flex items-center justify-center shadow-md border-2 border-[#1C2522]">
                  {step.step}
                </div>
                <div className="h-16 w-16 mt-2 mb-5 rounded-2xl bg-[#131917] border border-[#D4A953]/30 flex items-center justify-center group-hover:bg-[#D4A953] transition-colors duration-300">
                  <step.icon className="w-8 h-8 text-[#D4A953] group-hover:text-[#131917] transition-colors duration-300" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#F0EDE5] mb-3 font-sans">{step.title}</h3>
                <p className="text-sm text-[#A1B0AA] leading-relaxed flex-grow mb-6 font-sans">{step.description}</p>
                <div className="mt-auto">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A1B0AA] bg-[#131917] border border-[#D4A953]/20 px-3 py-1.5 rounded-full font-sans transition-colors group-hover:bg-[#D4A953]/10">
                    ⏱ {step.time}
                  </span>
                </div>
              </div>

              {idx < steps.length - 1 && (
                <div className="lg:hidden absolute -bottom-6 xs:-bottom-8 left-1/2 -translate-x-1/2 text-[#D4A953]/30 z-0">
                  <ArrowRight className="w-5 h-5 rotate-90" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Bottom callout */}
        <div className="mt-12 sm:mt-16 md:mt-24 rounded-2xl bg-[#131917] border border-[#D4A953]/30 shadow-lg text-[#F0EDE5] p-8 md:p-10 flex flex-col lg:flex-row items-center justify-between gap-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-[#D4A953]/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-32 h-32 bg-[#D4A953]/10 rounded-full blur-xl pointer-events-none" />

          <div className="max-w-xl space-y-3 text-center lg:text-left relative z-10 flex-1">
            <h4 className="text-2xl sm:text-3xl font-bold font-sans">Need help with the process?</h4>
            <p className="text-[#A1B0AA] text-sm sm:text-base leading-relaxed font-sans max-w-md mx-auto lg:mx-0">
              Our dedicated support team is available around the clock to guide you through every step of getting your digital wallet ready.
            </p>
          </div>

          <div className="relative z-10">
            <Link
              to="/support"
              className="inline-flex items-center gap-2 bg-[#D4A953] hover:bg-[#E8C97A] text-[#131917] px-6 py-3.5 rounded-xl font-bold transition-all shadow-[0_4px_14px_0_rgb(212,169,83,0.39)] whitespace-nowrap font-sans"
            >
              Contact Support
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="flex flex-row items-center justify-center lg:justify-end gap-6 sm:gap-10 shrink-0 relative z-10">
            <div className="text-center">
              <div className="text-3xl sm:text-4xl font-bold text-[#F0EDE5] tracking-tight">99.9%</div>
              <div className="text-xs sm:text-sm text-[#A1B0AA] mt-1 font-medium font-sans">System Uptime</div>
            </div>
            <div className="w-px h-12 sm:h-16 bg-[#D4A953]/20" />
            <div className="text-center">
              <div className="text-3xl sm:text-4xl font-bold text-[#F0EDE5] tracking-tight">24/7</div>
              <div className="text-xs sm:text-sm text-[#A1B0AA] mt-1 font-medium font-sans">Support Available</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}