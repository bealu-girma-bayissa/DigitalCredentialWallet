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
    value: "50k+",
    label: "Active Citizens",
    description: "Trusted by thousands of residents across the nation.",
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
    color: "bg-[#02B3E4]",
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
    <section id="stats" className="relative pt-8 sm:pt-12 lg:pt-16 pb-12 xs:pb-16 sm:pb-20 md:pb-24 lg:pb-28 bg-white overflow-hidden">
      {/* Background Image - Subtle but visible */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{
          backgroundImage: 'url(/image1.png)',
          opacity: 0.04
        }}
      />

      <div className="relative max-w-7xl mx-auto px-2 xs:px-3 sm:px-4 md:px-6 lg:px-8 z-10">
        {/* Header - Mobile-first responsive */}
        <div className="text-center max-w-2xl mx-auto mb-8 xs:mb-10 sm:mb-12 md:mb-16">
          <span className="text-[10px] xs:text-xs sm:text-sm font-bold text-[#02B3E4] uppercase tracking-widest inline-block font-poppins">
            Trusted Nationwide
          </span>
          <h2 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mt-2 xs:mt-3 mb-2 xs:mb-3 sm:mb-4 leading-tight font-poppins">
            Building digital trust <span className="text-[#02B3E4]">from day one</span>
          </h2>
          <p className="text-gray-600 text-xs xs:text-sm sm:text-base leading-relaxed px-1">
            Our platform is trusted by citizens and organizations across Ethiopia. 
            We are focused on secure, usable digital credentials for everyone.
          </p>
        </div>

        {/* Stats grid - Mobile-first: 1 col → 2 cols → 4 cols */}
        <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4 xs:gap-5 sm:gap-6 md:gap-8 mb-10 xs:mb-12 sm:mb-16 md:mb-20">
          {stats.map((stat, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-white p-5 sm:p-6 flex flex-col items-center text-center gap-2.5 sm:gap-3 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-100 group"
            >
              <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-[#02B3E4]/10 flex items-center justify-center group-hover:bg-[#02B3E4] transition-colors duration-300 mb-1">
                <stat.icon className="w-5 h-5 sm:w-6 sm:h-6 text-[#02B3E4] group-hover:text-white transition-colors duration-300" />
              </div>
              <div>
                <div className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight leading-none">{stat.value}</div>
                <div className="text-sm sm:text-base font-bold text-[#02B3E4] mt-1 mb-1 font-poppins">{stat.label}</div>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{stat.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Roles section - Modernized */}
        <div className="mt-12 sm:mt-16 border-t border-gray-100 pt-12 sm:pt-16">
          <div className="text-center mb-10">
            <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 font-poppins">Who uses the platform?</h3>
            <p className="text-sm sm:text-base text-gray-500 mt-3 max-w-2xl mx-auto">
              Our ecosystem is built to support all stakeholders in the credentialing lifecycle.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {roles.map((item, idx) => (
              <div key={idx} className="bg-gray-50/50 rounded-2xl p-6 sm:p-8 border border-gray-100 hover:bg-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`h-10 w-10 rounded-xl ${item.color.replace('bg-', 'bg-opacity-10 text-').replace('-600', '-600 bg-')} flex items-center justify-center`}>
                    <span className={`h-3 w-3 rounded-full ${item.color} flex-shrink-0`} />
                  </div>
                  <h4 className="text-base sm:text-lg font-bold text-gray-900 font-poppins leading-tight group-hover:text-[#02B3E4] transition-colors">{item.role}</h4>
                </div>
                
                <p className="text-sm text-gray-600 leading-relaxed mb-6 h-auto md:h-20 lg:h-16">
                  {item.description}
                </p>
                
                <div className="pt-5 border-t border-gray-200/60">
                  <ul className="space-y-3">
                    {item.examples.map((ex) => (
                      <li key={ex} className="text-sm text-gray-700 flex items-start gap-2.5">
                        <ShieldCheck className="w-4 h-4 text-[#02B3E4] shrink-0 mt-0.5" />
                        <span className="font-medium">{ex}</span>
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
