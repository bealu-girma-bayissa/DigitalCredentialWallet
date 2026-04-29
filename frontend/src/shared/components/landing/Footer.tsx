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
    { label: "Contact Support", href: "#" },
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
  return (
    <footer id="contact" className="bg-white text-gray-700">
      {/* CTA Banner - Enhanced mobile-first responsive */}
      <div className="border-b border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 md:px-8 py-10 xs:py-12 sm:py-14 md:py-16 lg:py-20">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 xs:gap-8 sm:gap-10">
            {/* Left Content - Better text wrapping */}
            <div className="flex-1 max-w-2xl">
              <h3 className="text-xl xs:text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-3 xs:mb-4 leading-tight font-poppins">
                Ready to secure your digital future?
              </h3>
              <p className="text-gray-300 text-sm xs:text-base sm:text-lg leading-relaxed font-roboto">
                Join millions of Ethiopians who trust our platform for their most important documents. 
                Create your digital wallet today — it's free and takes just minutes.
              </p>
            </div>
            
            {/* Right Buttons - Responsive layout */}
            <div className="flex flex-col xs:flex-row gap-3 xs:gap-4 w-full lg:w-auto lg:flex-shrink-0">
              <a
                href="#role-selection"
                className="inline-flex items-center justify-center gap-2 h-12 xs:h-13 sm:h-14 px-6 xs:px-8 bg-gradient-to-r from-[#2EC4B6] to-[#1ABC9C] hover:from-[#1ABC9C] hover:to-[#0FA89A] text-white text-sm xs:text-base font-semibold rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 font-poppins"
                aria-label="Create your digital wallet"
              >
                Create Digital Wallet
              </a>
              <a
                href="#contact"
                className="inline-flex items-center justify-center gap-2 h-12 xs:h-13 sm:h-14 px-6 xs:px-8 bg-gray-100 hover:bg-gray-200 border border-gray-300 hover:border-gray-400 text-gray-900 text-sm xs:text-base font-semibold rounded-xl transition-all duration-200 font-poppins"
                aria-label="Contact our support team"
              >
                Get Help
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main footer - Mobile-first responsive grid */}
      <div className="max-w-7xl mx-auto px-2 xs:px-3 sm:px-4 md:px-6 lg:px-8 py-8 xs:py-10 sm:py-12 md:py-16 grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-5 gap-6 xs:gap-8 sm:gap-10 md:gap-12 border-b border-gray-200">
        {/* Brand - Spans 2 columns on large screens */}
        <div className="xs:col-span-2 lg:col-span-2 space-y-4 xs:space-y-5 sm:space-y-6">
          <div className="flex items-center gap-2 xs:gap-2.5 sm:gap-3">
            <div className="h-8 w-8 xs:h-9 xs:w-9 sm:h-10 sm:w-10 bg-[#2EC4B6] flex items-center justify-center rounded-lg">
              <ShieldCheck className="w-4 h-4 xs:w-5 xs:h-5 text-white" />
            </div>
            <div>
              <h3 className="text-sm xs:text-base font-bold text-gray-900 leading-none font-poppins">Digital Wallet</h3>
              <p className="text-[10px] xs:text-xs text-[#2EC4B6] font-semibold mt-0.5">Ethiopia</p>
            </div>
          </div>
          <p className="text-xs xs:text-sm text-gray-700 leading-relaxed max-w-sm font-roboto">
            Ethiopia's official digital credential platform — secure, accessible, and trusted by millions. 
            Built with the same standards as the Ethiopian National ID System.
          </p>

          {/* Contact - Responsive spacing */}
          <div className="space-y-2 xs:space-y-2.5 sm:space-y-3">
            <div className="flex items-center gap-2 xs:gap-2.5 sm:gap-3 text-xs xs:text-sm text-gray-700">
              <MapPin className="w-3 h-3 xs:w-3.5 xs:h-3.5 text-[#2EC4B6] shrink-0" aria-hidden="true" />
              <span>Addis Ababa, Ethiopia</span>
            </div>
            <div className="flex items-center gap-2 xs:gap-2.5 sm:gap-3 text-xs xs:text-sm text-gray-700">
              <Mail className="w-3 h-3 xs:w-3.5 xs:h-3.5 text-[#2EC4B6] shrink-0" aria-hidden="true" />
              <span>support@digitalwallet.et</span>
            </div>
            <div className="flex items-center gap-2 xs:gap-2.5 sm:gap-3 text-xs xs:text-sm text-gray-700">
              <Phone className="w-3 h-3 xs:w-3.5 xs:h-3.5 text-[#2EC4B6] shrink-0" aria-hidden="true" />
              <span>+251 (0) 1 234 5678</span>
            </div>
            <div className="flex items-center gap-2 xs:gap-2.5 sm:gap-3 text-xs xs:text-sm text-gray-700">
              <ShieldCheck className="w-3 h-3 xs:w-3.5 xs:h-3.5 text-[#2EC4B6] shrink-0" aria-hidden="true" />
              <span>Government Certified Platform</span>
            </div>
          </div>
        </div>

        {/* Links - Responsive columns */}
        {Object.entries(links).map(([category, items]) => (
          <div key={category} className="space-y-3 xs:space-y-4 sm:space-y-5">
            <h4 className="text-[10px] xs:text-xs font-bold text-gray-900 uppercase tracking-widest font-poppins">
              {category}
            </h4>
            <ul className="space-y-2 xs:space-y-2.5 sm:space-y-3">
              {items.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="text-xs xs:text-sm text-gray-700 hover:text-[#2EC4B6] transition-colors duration-200 font-roboto"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Bottom bar - Mobile-first responsive */}
      <div className="border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-2 xs:px-3 sm:px-4 md:px-6 lg:px-8 py-3 xs:py-4 sm:py-5 md:py-6 flex flex-col sm:flex-row justify-between items-center gap-3 xs:gap-4">
          <p className="text-[10px] xs:text-xs text-gray-600 text-center sm:text-left font-roboto">
            © {new Date().getFullYear()} Federal Democratic Republic of Ethiopia. All rights reserved.
          </p>
          <div className="flex items-center gap-1.5 xs:gap-2">
            <span className="w-1.5 h-1.5 xs:w-2 xs:h-2 rounded-full bg-[#2EC4B6] animate-pulse" />
            <span className="text-[10px] xs:text-xs text-gray-600 font-roboto">All systems operational</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
