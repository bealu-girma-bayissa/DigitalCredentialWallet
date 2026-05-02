import React from "react";
import { TrendingUp, Award, Users2, ShieldCheck } from "lucide-react";

const stats = [
  {
    icon: TrendingUp,
   
    label: "System Reliability",
    description: "High-availability infrastructure designed to keep your credentials accessible.",
  },
  {
    icon: Award,

    label: "Support Available",
    description: "Continuous support for users and partner organizations.",
  },
];

const roles = [
  {
    role: "Citizens & Residents",
    color: "bg-[#2EC4B6]",
    description:
      "Students, graduates, professionals, and everyday Ethiopians who need to store, share, and verify their digital credentials securely.",
    examples: ["University students", "Job applicants", "License holders", "Government services"],
  },
  {
    role: "Issuing Institutions",
    color: "bg-blue-600",
    description:
      "Universities, government agencies, professional bodies, and employers who issue official credentials and certificates.",
    examples: ["Universities", "Government agencies", "Professional bodies", "Employers"],
  },
  {
    role: "Verifying Organizations",
    color: "bg-purple-600",
    description:
      "Employers, immigration authorities, licensing boards, and service providers who need to verify credential authenticity.",
    examples: ["Employers", "Immigration services", "Licensing boards", "Service providers"],
  },
];

export function Stats() {
  return (
    <section id="stats" className="relative py-12 xs:py-16 sm:py-20 md:py-24 lg:py-28 bg-white overflow-hidden">
      {/* Background Image - Subtle but visible */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{
          backgroundImage: 'url(/image1.png)',
          opacity: 0.12
        }}
      />

      <div className="relative max-w-7xl mx-auto px-2 xs:px-3 sm:px-4 md:px-6 lg:px-8 z-10">
        {/* Header - Mobile-first responsive */}
        <div className="text-center max-w-2xl mx-auto mb-8 xs:mb-10 sm:mb-12 md:mb-16">
          <span className="text-[10px] xs:text-xs sm:text-sm font-bold text-[#2EC4B6] uppercase tracking-widest inline-block font-poppins">
            Trusted Nationwide
          </span>
          <h2 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mt-2 xs:mt-3 mb-2 xs:mb-3 sm:mb-4 leading-tight font-poppins">
            Building digital trust <span className="text-[#2EC4B6]">from day one</span>
          </h2>
          <p className="text-gray-600 text-xs xs:text-sm sm:text-base leading-relaxed px-1">
            Our platform is trusted by citizens and organizations across Ethiopia. 
            We are focused on secure, usable digital credentials for everyone.
          </p>
        </div>

        {/* Stats grid - Mobile-first: 1 col → 2 cols → 4 cols */}
        <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3 xs:gap-4 sm:gap-5 md:gap-6 mb-10 xs:mb-12 sm:mb-16 md:mb-20">
          {stats.map((stat, idx) => (
            <div
              key={idx}
              className="rounded-xl xs:rounded-2xl bg-[#2EC4B6] text-white p-4 xs:p-5 sm:p-6 md:p-8 flex flex-col gap-3 xs:gap-4 hover:scale-[1.02] transition-transform duration-300"
            >
              <div className="h-8 w-8 xs:h-9 xs:w-9 sm:h-10 sm:w-10 rounded-lg xs:rounded-xl bg-white/15 flex items-center justify-center">
                <stat.icon className="w-4 h-4 xs:w-5 xs:h-5 text-white" />
              </div>
              <div>
                <div className="text-2xl xs:text-3xl sm:text-4xl font-bold text-white">{stat.value}</div>
                <div className="text-xs xs:text-sm font-semibold text-white/90 mt-1">{stat.label}</div>
                <p className="text-[10px] xs:text-xs text-white/70 mt-1.5 xs:mt-2 leading-relaxed">{stat.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Roles section - Mobile-first responsive */}
        <div className="rounded-xl xs:rounded-2xl border border-gray-200 overflow-hidden bg-white/95 backdrop-blur-sm">
          <div className="bg-gray-50 px-4 xs:px-5 sm:px-6 md:px-8 py-3 xs:py-4 sm:py-5 border-b border-gray-200">
            <h3 className="text-xs xs:text-sm sm:text-base font-bold text-gray-900">Who uses the platform?</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x lg:divide-x divide-gray-200">
            {roles.map((item, idx) => (
              <div key={idx} className="p-4 xs:p-5 sm:p-6 md:p-8 space-y-3 xs:space-y-4">
                <div className="flex items-center gap-2 xs:gap-2.5 sm:gap-3">
                  <span className={`h-2.5 w-2.5 xs:h-3 xs:w-3 rounded-full ${item.color} flex-shrink-0`} />
                  <h4 className="text-xs xs:text-sm font-bold text-gray-900 leading-tight">{item.role}</h4>
                </div>
                <p className="text-[10px] xs:text-xs sm:text-sm text-gray-600 leading-relaxed">{item.description}</p>
                <ul className="space-y-1">
                  {item.examples.map((ex) => (
                    <li key={ex} className="text-[10px] xs:text-xs text-gray-500 flex items-center gap-1.5 xs:gap-2">
                      <span className="w-1 h-1 rounded-full bg-gray-300 flex-shrink-0" />
                      <span>{ex}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
