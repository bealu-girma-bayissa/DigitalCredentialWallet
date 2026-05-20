import React from "react";
import { ShieldCheck, Mail, Phone, MapPin, Twitter, Linkedin, Github, ArrowUpCircle } from "lucide-react";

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
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="contact" className="bg-[#0B1120] text-gray-400">
      {/* CTA Banner - Premium Gradient Overlay */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[#02B3E4]/10 via-transparent to-[#0050FF]/10 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 xs:py-16 sm:py-20 border-b border-gray-800">
          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-10">
            <div className="flex-1 text-center lg:text-left max-w-2xl">
              <h3 className="text-2xl xs:text-3xl sm:text-4xl font-bold text-white mb-4 leading-tight font-poppins">
                Ready to secure your <span className="text-[#02B3E4]">digital future</span>?
              </h3>
              <p className="text-gray-400 text-base sm:text-lg leading-relaxed font-roboto">
                Join millions of Ethiopians who trust our platform for their most important documents. 
                Create your digital wallet today — it's free and takes just minutes.
              </p>
            </div>
            
            <div className="flex flex-col xs:flex-row gap-4 w-full lg:w-auto">
              <a
                href="#role-selection"
                className="inline-flex items-center justify-center gap-2 h-14 px-8 bg-[#02B3E4] hover:bg-[#0050FF] text-white font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-[#02B3E4]/20 hover:shadow-[#02B3E4]/40 hover:-translate-y-1 font-poppins"
              >
                Create Digital Wallet
              </a>
              <a
                href="#contact"
                className="inline-flex items-center justify-center gap-2 h-14 px-8 bg-white/5 hover:bg-white/10 border border-gray-700 hover:border-gray-500 text-white font-semibold rounded-xl transition-all duration-300 font-poppins"
              >
                Get Help
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main footer section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 border-b border-gray-800">
        {/* Brand Section */}
        <div className="md:col-span-2 space-y-8">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-[#02B3E4] flex items-center justify-center rounded-xl shadow-lg shadow-[#02B3E4]/20">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white font-poppins leading-none">Digital Wallet</h3>
              <p className="text-xs text-[#02B3E4] font-semibold mt-1 uppercase tracking-wider">Ethiopia</p>
            </div>
          </div>
          
          <p className="text-sm leading-relaxed max-w-sm font-roboto">
            Ethiopia's official digital credential platform — secure, accessible, and trusted by millions. 
            Built with the same standards as the Ethiopian National ID System.
          </p>

          <div className="flex gap-4">
            {[
              { icon: Twitter, href: "#" },
              { icon: Linkedin, href: "#" },
              { icon: Github, href: "#" }
            ].map((social, i) => (
              <a key={i} href={social.href} className="p-2 rounded-lg bg-white/5 hover:bg-[#02B3E4]/20 hover:text-[#02B3E4] transition-all border border-gray-800 hover:border-[#02B3E4]/30">
                <social.icon className="w-5 h-5" />
              </a>
            ))}
          </div>
        </div>

        {/* Links Sections */}
        {Object.entries(links).map(([category, items]) => (
          <div key={category} className="space-y-6">
            <h4 className="text-xs font-bold text-white uppercase tracking-widest font-poppins">
              {category}
            </h4>
            <ul className="space-y-4">
              {items.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="text-sm hover:text-[#02B3E4] transition-all duration-200 font-roboto"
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full md:w-auto text-gray-400">
            <div className="flex items-center gap-3 text-sm">
              <MapPin className="w-4 h-4 text-[#02B3E4]" />
              <span>Addis Ababa, Ethiopia</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Mail className="w-4 h-4 text-[#02B3E4]" />
              <span>support@digitalwallet.et</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Phone className="w-4 h-4 text-[#02B3E4]" />
              <span>+251 (0) 1 234 5678</span>
            </div>
          </div>
          
          <button 
            onClick={scrollToTop}
            className="group flex items-center gap-2 text-sm font-semibold text-white hover:text-[#02B3E4] transition-colors"
          >
            <span>Back to top</span>
            <ArrowUpCircle className="w-5 h-5 group-hover:-translate-y-1 transition-transform" />
          </button>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-gray-800 bg-[#070B14]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-[11px] font-roboto tracking-wide">
            © {new Date().getFullYear()} FEDERAL DEMOCRATIC REPUBLIC OF ETHIOPIA. ALL RIGHTS RESERVED.
          </p>
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse" />
            <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-widest">Systems Operational</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
