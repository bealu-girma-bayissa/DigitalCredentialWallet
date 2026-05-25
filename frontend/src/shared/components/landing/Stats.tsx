import React from "react";
import { TrendingUp, Award, Users2, ShieldCheck } from "lucide-react";

const stats = [
  {
    icon: ShieldCheck,
    value: "100%",
    label: "Verifiable",
    description: "Every digital credential is cryptographically secured.",
  },
  {
    icon: Users2,
    value: "4 Roles",
    label: "Ecosystem",
    description: "Built for holders, issuers, verifiers, and platform administrators.",
  },
  {
    icon: TrendingUp,
    value: "99.9%",
    label: "System Reliability",
    description: "High-availability infrastructure to keep credentials accessible.",
  },
  {
    icon: Award,
    value: "24/7",
    label: "Support Available",
    description: "Continuous support for users and partner organizations.",
  },
];

const roles = [
  {
    role: "Citizens & Residents",
    color: "bg-[#161E1C]",
    description:
      "Students, graduates, professionals, and everyday Ethiopians who need to store, share, and verify their digital credentials securely.",
    examples: ["University students", "Job applicants", "License holders", "Government services"],
  },
  {
    role: "Issuing Institutions",
    color: "bg-[#4A5351]",
    description:
      "Universities, government agencies, professional bodies, and employers who issue official credentials and certificates.",
    examples: ["Universities", "Government agencies", "Professional bodies", "Employers"],
  },
  {
    role: "Verifying Organizations",
    color: "bg-[#6B7D75]",
    description:
      "Employers, immigration authorities, licensing boards, and service providers who need to verify credential authenticity.",
    examples: ["Employers", "Immigration services", "Licensing boards", "Service providers"],
  },
];

export function Stats() {
  return (
    <section id="stats" className="relative pt-8 sm:pt-12 lg:pt-16 pb-12 xs:pb-16 sm:pb-20 md:pb-24 lg:pb-28 bg-[#121816] border-t border-[#D4A953]/20 overflow-hidden">
      {/* Decorative warm glows */}
      <div className="absolute top-1/2 left-0 w-72 h-72 bg-[#D4A953]/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-1/3 right-0 w-96 h-96 bg-[#D4A953]/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-2 xs:px-3 sm:px-4 md:px-6 lg:px-8 z-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-8 xs:mb-10 sm:mb-12 md:mb-16">
          <span className="text-[10px] xs:text-xs sm:text-sm font-bold text-[#D4A953] uppercase tracking-widest inline-block font-sans">
            Trusted Nationwide
          </span>
          <h2 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-bold text-[#F0EDE5] mt-2 xs:mt-3 mb-2 xs:mb-3 sm:mb-4 leading-tight font-sans">
            Building digital trust <span className="bg-gradient-to-r from-[#D4A953] to-[#E8C97A] bg-clip-text text-transparent">from day one</span>
          </h2>
          <p className="text-[#A1B0AA] text-xs xs:text-sm sm:text-base leading-relaxed px-1 font-sans">
            Our platform is trusted by citizens and organizations across Ethiopia. 
            We are focused on secure, usable digital credentials for everyone.
          </p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4 xs:gap-5 sm:gap-6 md:gap-8 mb-10 xs:mb-12 sm:mb-16 md:mb-20">
          {stats.map((stat, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-[#1C2522] p-5 sm:p-6 flex flex-col items-center text-center gap-2.5 sm:gap-3 hover:shadow-[0_8px_30px_rgb(212,169,83,0.1)] hover:-translate-y-1 transition-all duration-300 border border-[#D4A953]/20 hover:border-[#D4A953]/50 shadow-sm group"
            >
              <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-[#121816] border border-[#D4A953]/30 flex items-center justify-center group-hover:bg-[#D4A953] transition-colors duration-300 mb-1">
                <stat.icon className="w-5 h-5 sm:w-6 sm:h-6 text-[#D4A953] group-hover:text-[#121816] transition-colors duration-300" />
              </div>
              <div>
                <div className="text-3xl sm:text-4xl font-extrabold text-[#F0EDE5] tracking-tight leading-none">{stat.value}</div>
                <div className="text-sm sm:text-base font-bold text-[#D4A953] mt-1 mb-1 font-sans">{stat.label}</div>
                <p className="text-xs sm:text-sm text-[#A1B0AA] leading-relaxed font-sans">{stat.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Roles section */}
        <div className="mt-12 sm:mt-16 border-t border-[#D4A953]/20 pt-12 sm:pt-16">
          <div className="text-center mb-10">
            <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-[#F0EDE5] font-sans">Who uses the platform?</h3>
            <p className="text-sm sm:text-base text-[#A1B0AA] mt-3 max-w-2xl mx-auto font-sans">
              Our ecosystem is built to support all stakeholders in the credentialing lifecycle.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {roles.map((item, idx) => (
              <div key={idx} className="bg-[#1C2522] rounded-2xl p-6 sm:p-8 border border-[#D4A953]/20 hover:border-[#D4A953]/50 hover:shadow-[0_8px_30px_rgb(212,169,83,0.1)] transition-all duration-300 shadow-sm group">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-10 w-10 rounded-xl flex items-center justify-center">
                    <span className={`h-3 w-3 rounded-full ${item.color} flex-shrink-0`} />
                  </div>
                  <h4 className="text-base sm:text-lg font-bold text-[#F0EDE5] font-sans leading-tight group-hover:text-[#D4A953] transition-colors">{item.role}</h4>
                </div>
                
                <p className="text-sm text-[#A1B0AA] leading-relaxed mb-6 h-auto md:h-20 lg:h-16 font-sans">
                  {item.description}
                </p>
                
                <div className="pt-5 border-t border-[#D4A953]/20">
                  <ul className="space-y-3">
                    {item.examples.map((ex) => (
                      <li key={ex} className="text-sm text-[#A1B0AA] flex items-start gap-2.5 font-sans">
                        <ShieldCheck className="w-4 h-4 text-[#D4A953] shrink-0 mt-0.5" />
                        <span className="font-medium group-hover:text-[#F0EDE5] transition-colors">{ex}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}