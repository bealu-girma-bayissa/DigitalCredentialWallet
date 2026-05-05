import React from "react";
import {
  ShieldCheck,
  ScanBarcode,
  FileStack,
  Building2,
  Globe,
  Lock,
  BarChart3,
  Key,
} from "lucide-react";

const features = [
  {
    icon: ShieldCheck,
    title: "Government-Backed Security",
    description:
      "End-to-end encryption with government-grade security standards. Your credentials are protected by advanced cryptographic methods.",
  },
  {
    icon: ScanBarcode,
    title: "QR Code Verification",
    description:
      "Verify credentials instantly with any smartphone camera. Fast and accessible verification for everyone.",
  },
  {
    icon: FileStack,
    title: "Unified Document Wallet",
    description:
      "Keep your degrees, licenses, certificates, and government IDs together in one secure digital wallet.",
  },
  {
    icon: Building2,
    title: "Nationwide Acceptance",
    description:
      "Accepted by all government agencies, universities, employers, and immigration authorities across Ethiopia.",
  },
  {
    icon: Globe,
    title: "International Standards",
    description:
      "Built on W3C Verifiable Credentials standards, ensuring your digital documents are recognized globally.",
  },
  {
    icon: Lock,
    title: "Privacy First Design",
    description:
      "You control what you share. Selective disclosure technology lets you prove qualifications without revealing unnecessary information.",
  },
  {
    icon: BarChart3,
    title: "Real-Time Tracking",
    description:
      "Monitor your credential status, view verification history, and receive instant notifications.",
  },
  {
    icon: Key,
    title: "Digital Signature",
    description:
      "Every credential is digitally signed to verify authenticity. Tamper-evident protections keep documents secure.",
  },
];

export function Features() {
  return (
    <section id="features" className="relative py-16 xs:py-20 sm:py-24 md:py-28 lg:py-32 bg-gradient-to-b from-white via-gray-50/50 to-white overflow-hidden">
      {/* Modern gradient mesh background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#2EC4B6]/5 via-transparent to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-blue-500/5 via-transparent to-transparent pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-2 xs:px-3 sm:px-4 md:px-6 lg:px-8 z-10">
        {/* Header - Mobile-first responsive */}
        <div className="text-center max-w-3xl mx-auto mb-12 xs:mb-14 sm:mb-16 md:mb-20">
          <span className="text-xs xs:text-sm sm:text-base font-extrabold text-[#2EC4B6] uppercase tracking-widest inline-block font-poppins mb-4">
            Why Choose Us
          </span>
          <h2 className="text-3xl xs:text-4xl sm:text-5xl md:text-6xl font-extrabold text-gray-900 mb-5 xs:mb-6 leading-tight font-poppins tracking-tight">
            Secure, accessible, and{" "}
            <span className="bg-gradient-to-r from-[#2EC4B6] via-[#1ABC9C] to-[#0FA89A] bg-clip-text text-transparent">
              future-ready
            </span>
          </h2>
          <p className="text-gray-600 text-sm xs:text-base sm:text-lg leading-relaxed px-1 font-medium max-w-2xl mx-auto">
            Experience the same level of trust and convenience as government digital platforms, 
            with modern security standards that protect your digital identity.
          </p>
        </div>

        {/* Feature grid - Mobile-first: 1 col → 2 cols → 4 cols */}
        <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4 xs:gap-5 sm:gap-6 md:gap-7">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className="group bg-white/80 backdrop-blur-sm rounded-2xl xs:rounded-3xl p-5 xs:p-6 sm:p-7 md:p-8 border-2 border-gray-100 hover:border-[#2EC4B6]/40 hover:shadow-2xl hover:shadow-[#2EC4B6]/10 transition-all duration-500 cursor-default hover:-translate-y-2 relative overflow-hidden"
            >
              {/* Gradient overlay on hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#2EC4B6]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl" />
              
              <div className="relative z-10">
                <div className="h-12 w-12 xs:h-14 xs:w-14 sm:h-16 sm:w-16 rounded-xl xs:rounded-2xl bg-gradient-to-br from-[#2EC4B6]/10 to-[#1ABC9C]/5 flex items-center justify-center mb-5 xs:mb-6 group-hover:from-[#2EC4B6] group-hover:to-[#1ABC9C] transition-all duration-500 shadow-sm group-hover:shadow-lg group-hover:shadow-[#2EC4B6]/30 group-hover:scale-110 transform">
                  <feature.icon
                    className="w-6 h-6 xs:w-7 xs:h-7 sm:w-8 sm:h-8 text-[#2EC4B6] group-hover:text-white transition-colors duration-500"
                  />
                </div>
                <h3 className="text-sm xs:text-base sm:text-lg font-extrabold text-gray-900 mb-3 xs:mb-4 leading-tight font-poppins group-hover:text-[#2EC4B6] transition-colors duration-300">{feature.title}</h3>
                <p className="text-xs xs:text-sm sm:text-base text-gray-600 leading-relaxed font-roboto group-hover:text-gray-700 transition-colors">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
