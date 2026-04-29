import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X, ShieldCheck, ChevronRight, Globe } from "lucide-react";

interface HeaderProps {
  onLoginClick: () => void;
  onRegisterClick: () => void;
  onLanguageChange?: (language: "EN" | "AM") => void;
}

type Language = "EN" | "AM";

export function Header({ onLoginClick, onRegisterClick, onLanguageChange }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [language, setLanguage] = useState<Language>("EN");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLanguageToggle = () => {
    const newLanguage = language === "EN" ? "AM" : "EN";
    setLanguage(newLanguage);
    
    if (onLanguageChange) {
      onLanguageChange(newLanguage);
    }
    
    window.dispatchEvent(
      new CustomEvent("languageChanged", { detail: { language: newLanguage } })
    );
    localStorage.setItem("language", newLanguage);
  };

  const navLinks = [
    { label: "How It Works", href: "#process" },
    { label: "Features", href: "#features" },
    { label: "Verify", href: "/verify" },
    { label: "For You", href: "#role-selection" },
    { label: "Contact", href: "#contact" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md shadow-md border-b border-gray-200"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-2 xs:px-3 sm:px-4 md:px-6 h-14 xs:h-16 sm:h-18 md:h-20 flex items-center justify-between">
        {/* Logo - Mobile-first responsive */}
        <div className="flex items-center gap-1.5 xs:gap-2 sm:gap-2.5">
          <div className="h-8 w-8 xs:h-9 xs:w-9 sm:h-10 sm:w-10 bg-[#2EC4B6] flex items-center justify-center rounded-lg shadow-md">
            <ShieldCheck className="w-4 h-4 xs:w-4.5 xs:h-4.5 sm:w-5 sm:h-5 text-white" aria-hidden="true" />
          </div>
          <div>
            <h1
              className={`text-xs xs:text-sm sm:text-base font-bold leading-none tracking-tight transition-colors duration-300 font-poppins ${
                scrolled ? "text-gray-900" : "text-gray-900 sm:text-white"
              }`}
            >
              Digital Wallet
            </h1>
            <p className="text-[9px] xs:text-[10px] sm:text-[11px] font-semibold text-[#2EC4B6] tracking-wide mt-0.5">
              Ethiopia
            </p>
          </div>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-4 xl:gap-8" role="navigation" aria-label="Main navigation">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className={`text-xs xl:text-sm font-medium transition-colors duration-200 font-roboto ${
                scrolled 
                  ? "text-gray-700 hover:text-[#2EC4B6]" 
                  : "text-white hover:text-white/90"
              }`}
              aria-label={`Navigate to ${link.label}`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Language Toggle & CTA Buttons - Responsive sizing */}
        <div className="hidden lg:flex items-center gap-1.5 xl:gap-2">
          <Button
            variant="ghost"
            size="sm"
            className={`h-8 xl:h-10 px-2 xl:px-3 text-xs xl:text-sm font-medium rounded-lg transition-all duration-200 ${
              scrolled
                ? "text-gray-700 hover:bg-gray-100"
                : "text-white hover:bg-white/20"
            }`}
            onClick={handleLanguageToggle}
            title={`Switch to ${language === "EN" ? "Amharic" : "English"}`}
            aria-label={`Switch language to ${language === "EN" ? "Amharic" : "English"}`}
          >
            <Globe className="w-3.5 h-3.5 xl:w-4 xl:h-4" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className={`h-8 xl:h-10 px-3 xl:px-5 text-xs xl:text-sm font-medium rounded-lg transition-all duration-200 ${
              scrolled
                ? "text-gray-700 hover:bg-gray-100"
                : "text-white hover:bg-white/20"
            }`}
            onClick={onLoginClick}
            aria-label="Sign in to your account"
          >
            Sign In
          </Button>
          <Button
            size="sm"
            className="h-8 xl:h-10 px-3 xl:px-5 text-xs xl:text-sm font-semibold rounded-lg bg-[#2EC4B6] hover:bg-[#1ABC9C] text-white shadow-md transition-all duration-200 hover:shadow-lg font-poppins"
            onClick={onRegisterClick}
            aria-label="Get started with registration"
          >
            Get Started <ChevronRight className="w-3 h-3 xl:w-3.5 xl:h-3.5 ml-1" aria-hidden="true" />
          </Button>
        </div>

        {/* Mobile Menu Toggle - Responsive sizing */}
        <button
          className="lg:hidden p-1.5 xs:p-2 rounded-lg text-gray-900"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-5 h-5 xs:w-6 xs:h-6" aria-hidden="true" /> : <Menu className="w-5 h-5 xs:w-6 xs:h-6" aria-hidden="true" />}
        </button>
      </div>

      {/* Mobile Menu - Enhanced responsive design */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-gray-200 shadow-lg px-2 xs:px-3 sm:px-4 py-3 xs:py-4 space-y-2 xs:space-y-3">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="block py-1.5 xs:py-2 text-xs xs:text-sm font-medium text-gray-700 hover:text-[#2EC4B6] transition-colors font-roboto"
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <div className="pt-2 xs:pt-3 border-t border-gray-200 flex flex-col gap-1.5 xs:gap-2">
            <Button
              variant="outline"
              className="w-full rounded-lg border-gray-300 text-gray-700 flex items-center justify-center gap-1.5 xs:gap-2 h-9 xs:h-10 text-xs xs:text-sm"
              onClick={handleLanguageToggle}
            >
              <Globe className="w-3.5 h-3.5 xs:w-4 xs:h-4" />
              {language === "EN" ? "Amharic" : "English"}
            </Button>
            <Button variant="outline" className="w-full rounded-lg border-gray-300 text-gray-700 h-9 xs:h-10 text-xs xs:text-sm" onClick={onLoginClick}>
              Sign In
            </Button>
            <Button
              className="w-full rounded-lg bg-[#2EC4B6] hover:bg-[#1ABC9C] text-white h-9 xs:h-10 text-xs xs:text-sm font-semibold font-poppins"
              onClick={onRegisterClick}
            >
              Get Started
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
