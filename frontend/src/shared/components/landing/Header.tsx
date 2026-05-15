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
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-white shadow-md border-b border-gray-100"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 sm:h-12 sm:w-12 bg-[#0056D2] flex items-center justify-center rounded-xl shadow-md">
            <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-white" aria-hidden="true" />
          </div>
          <div>
            <h1 className={`text-base sm:text-lg font-bold leading-none tracking-tight transition-colors font-sans ${
              scrolled ? "text-[#333333]" : "text-white"
            }`}>
              National Digital Wallet
            </h1>
            <p className="text-xs font-semibold text-white/80 mt-0.5">
              Ethiopia
            </p>
          </div>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-8" role="navigation" aria-label="Main navigation">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className={`text-sm font-medium transition-colors font-sans ${
                scrolled 
                  ? "text-[#666666] hover:text-[#0056D2]" 
                  : "text-white/80 hover:text-white"
              }`}
              aria-label={`Navigate to ${link.label}`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Language Toggle & CTA Buttons */}
        <div className="hidden lg:flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className={`h-10 px-3 text-sm font-medium rounded-lg transition-all ${
              scrolled
                ? "text-[#666666] hover:bg-gray-100"
                : "text-white/80 hover:bg-white/10"
            }`}
            onClick={handleLanguageToggle}
            title={`Switch to ${language === "EN" ? "Amharic" : "English"}`}
            aria-label={`Switch language to ${language === "EN" ? "Amharic" : "English"}`}
          >
            <Globe className="w-4 h-4 mr-1.5" aria-hidden="true" />
            {language}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className={`h-10 px-4 text-sm font-medium rounded-lg transition-all ${
              scrolled
                ? "text-[#666666] hover:bg-gray-100"
                : "text-white/80 hover:bg-white/10"
            }`}
            onClick={onLoginClick}
            aria-label="Sign in to your account"
          >
            Sign In
          </Button>
          <Button
            size="sm"
            className="h-10 px-6 text-sm font-bold rounded-lg bg-[#0056D2] hover:bg-[#0044A8] text-white shadow-md transition-all hover:shadow-lg font-sans"
            onClick={onRegisterClick}
            aria-label="Get started with registration"
          >
            Get Started <ChevronRight className="w-4 h-4 ml-1" aria-hidden="true" />
          </Button>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="lg:hidden p-2 rounded-lg text-[#333333]"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-6 h-6" aria-hidden="true" /> : <Menu className="w-6 h-6 text-white" aria-hidden="true" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-gray-200 shadow-lg px-4 py-4 space-y-3">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="block py-2 text-sm font-medium text-[#666666] hover:text-[#0056D2] transition-colors font-sans"
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <div className="pt-3 border-t border-gray-200 flex flex-col gap-2">
            <Button
              variant="outline"
              className="w-full rounded-lg border-[#0056D2] text-[#0056D2] hover:bg-blue-50 h-10 text-sm"
              onClick={handleLanguageToggle}
            >
              <Globe className="w-4 h-4 mr-2" />
              {language === "EN" ? "Amharic" : "English"}
            </Button>
            <Button variant="outline" className="w-full rounded-lg border-[#0056D2] text-[#0056D2] hover:bg-blue-50 h-10 text-sm" onClick={onLoginClick}>
              Sign In
            </Button>
            <Button
              className="w-full rounded-lg bg-[#0056D2] hover:bg-[#0044A8] text-white h-10 text-sm font-semibold font-sans"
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