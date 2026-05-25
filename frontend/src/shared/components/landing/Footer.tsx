import React from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Mail, Phone, MapPin, ArrowUpCircle } from "lucide-react";

export const SUPPORT_EMAIL = "support@digitalwallet.et";
export const SUPPORT_PHONE = "+251112345678";
export const SUPPORT_PHONE_DISPLAY = "+251 (0) 1 234 5678";

const links = {
  Platform: [
    { label: "How It Works", to: "/#process" },
    { label: "Features", to: "/#features" },
    { label: "For You", to: "/#role-selection" },
    { label: "Verify Credential", to: "/verify" },
  ],
  Support: [
    { label: "Help Center", to: "/support" },
    { label: "Contact Support", to: "/support" },
    { label: "Report Issue", to: `mailto:${SUPPORT_EMAIL}?subject=Issue%20Report` },
  ],
  Legal: [
    { label: "Privacy Policy", to: "/support", note: "coming" },
    { label: "Terms of Use", to: "/support", note: "coming" },
    { label: "Security Policy", to: "/support", note: "coming" },
  ],
};

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer id="contact" className="bg-[#131917] text-[#A1B0AA] border-t border-[#D4A953]/20">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#1B2A2F]/80 via-[#243B3F]/60 to-[#131917] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 border-b border-[#D4A953]/15 relative z-10">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-10">
            <div className="flex-1 text-center lg:text-left max-w-2xl">
              <h3 className="text-2xl sm:text-3xl font-bold text-[#F0EDE5] mb-4 leading-tight font-sans">
                Ready to secure your <span className="text-[#D4A953]">digital future</span>?
              </h3>
              <p className="text-[#A1B0AA] text-base sm:text-lg leading-relaxed font-sans">
                Create your digital wallet in minutes. Issuers and verifiers can register to join
                Ethiopia&apos;s national credential ecosystem.
              </p>
            </div>

            <div className="flex flex-col xs:flex-row gap-4 w-full lg:w-auto">
              <Link
                to="/#role-selection"
                className="inline-flex items-center justify-center gap-2 h-14 px-8 bg-[#D4A953] hover:bg-[#E8C97A] text-[#131917] font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-[#D4A953]/20 hover:-translate-y-0.5 font-sans"
              >
                Create Digital Wallet
              </Link>
              <Link
                to="/support"
                className="inline-flex items-center justify-center gap-2 h-14 px-8 bg-[#1C2522] hover:bg-[#243B3F] border border-[#D4A953]/30 hover:border-[#D4A953]/50 text-[#F0EDE5] font-semibold rounded-xl transition-all duration-300 font-sans"
              >
                Get Help
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 border-b border-[#D4A953]/15">
        <div className="md:col-span-2 space-y-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-[#D4A953] flex items-center justify-center rounded-xl shadow-lg shadow-[#D4A953]/20">
              <ShieldCheck className="w-6 h-6 text-[#131917]" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#F0EDE5] font-sans leading-none">Digital Wallet</h3>
              <p className="text-xs text-[#D4A953] font-semibold mt-1 uppercase tracking-wider">Ethiopia</p>
            </div>
          </div>

          <p className="text-sm leading-relaxed max-w-sm font-sans text-[#A1B0AA]">
            Ethiopia&apos;s digital credential platform — secure, accessible, and aligned with
            national identity and W3C verifiable credential standards.
          </p>
        </div>

        {Object.entries(links).map(([category, items]) => (
          <div key={category} className="space-y-4">
            <h4 className="text-xs font-bold text-[#F0EDE5] uppercase tracking-widest font-sans">
              {category}
            </h4>
            <ul className="space-y-3">
              {items.map((item) => (
                <li key={item.label}>
                  {"to" in item && item.to.startsWith("mailto:") ? (
                    <a href={item.to} className="text-sm hover:text-[#D4A953] transition-colors font-sans">
                      {item.label}
                    </a>
                  ) : "note" in item && item.note === "coming" ? (
                    <Link
                      to={item.to}
                      className="text-sm text-[#A1B0AA] hover:text-[#D4A953] transition-colors font-sans"
                      title="Policy documents — contact support for details"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <Link to={item.to} className="text-sm hover:text-[#D4A953] transition-colors font-sans">
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="bg-[#1C2522]/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full md:w-auto">
            <div className="flex items-center gap-3 text-sm">
              <MapPin className="w-4 h-4 text-[#D4A953] shrink-0" aria-hidden />
              <span>Addis Ababa, Ethiopia</span>
            </div>
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="flex items-center gap-3 text-sm hover:text-[#D4A953] transition-colors"
            >
              <Mail className="w-4 h-4 text-[#D4A953] shrink-0" aria-hidden />
              <span>{SUPPORT_EMAIL}</span>
            </a>
            <a
              href={`tel:${SUPPORT_PHONE}`}
              className="flex items-center gap-3 text-sm hover:text-[#D4A953] transition-colors"
            >
              <Phone className="w-4 h-4 text-[#D4A953] shrink-0" aria-hidden />
              <span>{SUPPORT_PHONE_DISPLAY}</span>
            </a>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="group flex items-center gap-2 text-sm font-semibold text-[#F0EDE5] hover:text-[#D4A953] transition-colors"
          >
            <span>Back to top</span>
            <ArrowUpCircle className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" aria-hidden />
          </button>
        </div>
      </div>

      <div className="border-t border-[#D4A953]/15 bg-[#0f1412]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-[11px] font-sans tracking-wide text-[#A1B0AA]">
            © {new Date().getFullYear()} Federal Democratic Republic of Ethiopia. All rights reserved.
          </p>
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-green-500/80" aria-hidden />
            <span className="text-[11px] font-semibold text-[#A1B0AA] uppercase tracking-widest">
              Platform operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
