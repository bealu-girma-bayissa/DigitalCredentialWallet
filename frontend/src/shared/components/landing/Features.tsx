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
    <section id="features" className="relative py-16 sm:py-20 md:py-24 lg:py-28 bg-[#F8F9FA] overflow-hidden">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <span className="text-xs sm:text-sm font-bold text-[#0056D2] uppercase tracking-widest inline-block mb-4">
            Why Choose Us
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#333333] mb-5 leading-tight tracking-tight">
            Secure, accessible, and{" "}
            <span className="text-[#0056D2]">
              future-ready
            </span>
          </h2>
          <p className="text-[#666666] text-sm sm:text-base leading-relaxed font-medium max-w-2xl mx-auto">
            Experience the same level of trust and convenience as government digital platforms, 
            with modern security standards that protect your digital identity.
          </p>
        </div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 md:gap-6">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className="group bg-white rounded-2xl p-5 sm:p-6 md:p-7 border border-gray-200 hover:border-[#0056D2]/30 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
            >
              <div className="h-12 w-12 rounded-xl bg-[#F8F9FA] flex items-center justify-center mb-4 group-hover:bg-[#0056D2] transition-all duration-300">
                <feature.icon className="w-6 h-6 text-[#0056D2] group-hover:text-white transition-colors duration-300" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[#333333] mb-3 leading-tight">{feature.title}</h3>
              <p className="text-xs sm:text-sm text-[#666666] leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}