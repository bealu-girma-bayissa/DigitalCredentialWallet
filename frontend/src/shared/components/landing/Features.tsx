import React from "react";
import { ShieldCheck, Mail, Phone, MapPin } from "lucide-react";

const links = {
  Platform: [
    { label: "How It Works", href: "#process" },
    { label: "Features", href: "#features" },
    { label: "For You", href: "#role-selection" },
    { label: "API Documentation", href: "#" },
  ],
  Support: [
    { label: "Help Center", href: "#" },
    { label: "Contact Support", href: "#contact" },
    { label: "System Status", href: "#" },
    { label: "Report Issue", href: "#" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "#" },
    { label: "Terms of Use", href: "#" },
    { label: "Data Protection", href: "#" },
    { label: "Security Policy", href: "#" },
  ],
};

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="contact" className="bg-[#222222] text-[#AAAAAA]">
      {/* CTA Banner */}
      <div className="relative overflow-hidden border-b border-gray-700/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-10">
            <div className="flex-1 text-center lg:text-left max-w-2xl">
              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-4 leading-tight">
                Ready to secure your <span className="text-[#0056D2]">digital future</span>?
              </h3>
              <p className="text-[#AAAAAA] text-base sm:text-lg leading-relaxed">
                Join millions of Ethiopians who trust our platform for their most important documents. 
                Create your digital wallet today — it's free and takes just minutes.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
              <a
                href="#role-selection"
                className="inline-flex items-center justify-center gap-2 h-14 px-8 bg-[#0056D2] hover:bg-[#0044A8] text-white font-semibold rounded-xl transition-all duration-300 shadow-md hover:shadow-lg"
              >
                Create Digital Wallet
              </a>
              <a
                href="#contact"
                className="inline-flex items-center justify-center gap-2 h-14 px-8 bg-white/5 hover:bg-white/10 border border-gray-600 hover:border-gray-500 text-white font-semibold rounded-xl transition-all duration-300"
              >
                Get Help
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main footer section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 border-b border-gray-700/50">
        {/* Brand Section */}
        <div className="md:col-span-2 space-y-8">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-[#0056D2] flex items-center justify-center rounded-xl shadow-md">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white leading-none">National Digital Wallet</h3>
              <p className="text-xs text-[#0056D2] font-semibold mt-1 uppercase tracking-wider">Ethiopia</p>
            </div>
          </div>
          
          <p className="text-sm leading-relaxed max-w-sm">
            Ethiopia's national digital credential platform — secure, accessible, and trusted by millions. 
            Built with the same standards as the Ethiopian National ID System.
          </p>
        </div>

        {/* Links Sections */}
        {Object.entries(links).map(([category, items]) => (
          <div key={category} className="space-y-6">
            <h4 className="text-xs font-bold text-white uppercase tracking-widest">
              {category}
            </h4>
            <ul className="space-y-4">
              {items.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="text-sm hover:text-[#0056D2] transition-all duration-200"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Contact & Info Bar */}
      <div className="bg-black/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full md:w-auto">
            <div className="flex items-center gap-3 text-sm">
              <MapPin className="w-4 h-4 text-[#0056D2]" />
              <span>Addis Ababa, Ethiopia</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Mail className="w-4 h-4 text-[#0056D2]" />
              <span>support@wallet.gov.et</span>
            </div>
