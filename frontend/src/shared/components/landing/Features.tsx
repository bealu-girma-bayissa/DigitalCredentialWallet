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
    <section id="features" className="relative py-12 xs:py-16 sm:py-20 md:py-24 lg:py-28 bg-white overflow-hidden">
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
            Why Choose Us
          </span>
          <h2 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mt-2 xs:mt-3 mb-2 xs:mb-3 sm:mb-4 leading-tight font-poppins">
            Secure, accessible, and{" "}
            <span className="text-[#2EC4B6]">future-ready</span>
          </h2>
          <p className="text-gray-600 text-xs xs:text-sm sm:text-base leading-relaxed px-1">
            Experience the same level of trust and convenience as government digital platforms, 
            with modern security standards that protect your digital identity.
          </p>
        </div>

        {/* Feature grid - Mobile-first: 1 col → 2 cols → 4 cols */}
        <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3 xs:gap-4 sm:gap-5 md:gap-6">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className="group bg-white/95 rounded-xl xs:rounded-2xl p-3 xs:p-4 sm:p-5 md:p-6 border border-gray-200 hover:border-[#2EC4B6]/30 hover:shadow-lg hover:shadow-[#2EC4B6]/5 transition-all duration-300 cursor-default backdrop-blur-sm"
            >
              <div className="h-9 w-9 xs:h-10 xs:w-10 sm:h-12 sm:w-12 rounded-lg xs:rounded-xl bg-[#2EC4B6]/10 flex items-center justify-center mb-3 xs:mb-4 group-hover:bg-[#2EC4B6] transition-colors duration-300">
                <feature.icon
                  className="w-4 h-4 xs:w-5 xs:h-5 sm:w-6 sm:h-6 text-[#2EC4B6] group-hover:text-white transition-colors duration-300"
                />
              </div>
              <h3 className="text-xs xs:text-sm sm:text-base font-bold text-gray-900 mb-1.5 xs:mb-2 leading-tight font-poppins">{feature.title}</h3>
              <p className="text-[10px] xs:text-xs sm:text-sm text-gray-600 leading-relaxed font-roboto">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
