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
      "Accepted by government agencies, universities, employers, and immigration authorities across Ethiopia.",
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
      "You control what you share. Selective disclosure lets you prove qualifications without revealing unnecessary information.",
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
    <section id="features" className="relative py-16 sm:py-20 md:py-24 lg:py-28 bg-gradient-to-br from-[#1B2A2F] via-[#243B3F] to-[#2C4A4E] border-t border-[#D4A953]/20 overflow-hidden">
      {/* Decorative warm glows */}
      <div className="absolute top-1/2 left-0 w-72 h-72 bg-[#D4A953]/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-1/3 right-0 w-96 h-96 bg-[#D4A953]/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <span className="text-xs sm:text-sm font-bold text-[#D4A953] uppercase tracking-widest inline-block mb-4 font-sans">
            Why Choose Us
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#F0EDE5] mb-5 leading-tight tracking-tight font-sans">
            Secure, accessible, and{" "}
            <span className="bg-gradient-to-r from-[#D4A953] to-[#E8C97A] bg-clip-text text-transparent">
              future-ready
            </span>
          </h2>
          <p className="text-[#A1B0AA] text-sm sm:text-base leading-relaxed font-medium max-w-2xl mx-auto font-sans">
            Experience the same level of trust and convenience as government digital platforms, 
            with modern security standards that protect your digital identity.
          </p>
        </div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 md:gap-6">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className="group bg-[#1C2522] rounded-2xl p-5 sm:p-6 md:p-7 border border-[#D4A953]/20 hover:border-[#D4A953]/50 hover:shadow-[0_8px_30px_rgb(212,169,83,0.1)] transition-all duration-300 hover:-translate-y-1 shadow-sm"
            >
              <div className="h-12 w-12 rounded-xl bg-[#131917] border border-[#D4A953]/30 flex items-center justify-center mb-4 group-hover:bg-[#D4A953] transition-all duration-300">
                <feature.icon className="w-6 h-6 text-[#D4A953] group-hover:text-[#131917] transition-colors duration-300" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[#F0EDE5] mb-3 leading-tight font-sans">{feature.title}</h3>
              <p className="text-xs sm:text-sm text-[#A1B0AA] leading-relaxed font-sans">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}