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
          ? "bg-[#040712]/85 backdrop-blur-md border-b border-cyan-500/10 shadow-lg shadow-cyan-950/20"
          : "bg-transparent border-b border-white/5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="relative h-12 w-12 sm:h-14 sm:w-14 rounded-full overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-[#02B3E4] via-[#0050FF] to-[#02B3E4] animate-spin" />
            <img src="/ethiologo.png" alt="Ethiopia Logo" className="relative h-10 w-10 sm:h-12 sm:w-12 object-contain m-1 rounded-full bg-white/10" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold leading-none tracking-tight text-white font-sans">
              National Digital Wallet
            </h1>
            <p className="text-xs font-semibold text-[#02B3E4] mt-0.5 tracking-wider uppercase">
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
              className="text-sm font-medium text-slate-300 hover:text-[#02B3E4] hover:shadow-cyan-400/20 transition-all duration-300 font-sans"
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
            className="h-10 px-3 text-sm font-medium rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-all"
            onClick={handleLanguageToggle}
            title={`Switch to ${language === "EN" ? "Amharic" : "English"}`}
            aria-label={`Switch language to ${language === "EN" ? "Amharic" : "English"}`}
          >
            <Globe className="w-4 h-4 mr-1.5 text-[#02B3E4]" aria-hidden="true" />
            {language}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-10 px-4 text-sm font-medium rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-all"
            onClick={onLoginClick}
            aria-label="Sign in to your account"
          >
            Sign In
          </Button>
          <Button
            size="sm"
            className="h-10 px-6 text-sm font-bold rounded-lg bg-gradient-to-r from-[#02B3E4] to-[#0050FF] hover:from-[#0050FF] hover:to-[#02B3E4] text-white shadow-md shadow-blue-500/20 hover:shadow-lg transition-all duration-300 font-sans border border-cyan-500/30"
            onClick={onRegisterClick}
            aria-label="Get started with registration"
          >
            Get Started <ChevronRight className="w-4 h-4 ml-1" aria-hidden="true" />
          </Button>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="lg:hidden p-2 rounded-lg text-white hover:bg-white/5 transition-colors"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-6 h-6" aria-hidden="true" /> : <Menu className="w-6 h-6" aria-hidden="true" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#030712]/95 backdrop-blur-lg border-t border-white/5 shadow-2xl px-4 py-4 space-y-3">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="block py-2 text-sm font-medium text-slate-300 hover:text-[#02B3E4] transition-colors font-sans"
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <div className="pt-3 border-t border-white/5 flex flex-col gap-2">
            <Button
              variant="outline"
              className="w-full rounded-lg border-white/10 text-slate-300 bg-white/5 hover:bg-white/10 h-10 text-sm"
              onClick={handleLanguageToggle}
            >
              <Globe className="w-4 h-4 mr-2 text-[#02B3E4]" />
              {language === "EN" ? "Amharic" : "English"}
            </Button>
            <Button
              variant="outline"
              className="w-full rounded-lg border-white/10 text-slate-300 bg-white/5 hover:bg-white/10 h-10 text-sm"
              onClick={onLoginClick}
            >
              Sign In
            </Button>
            <Button
              className="w-full rounded-lg bg-gradient-to-r from-[#02B3E4] to-[#0050FF] hover:from-[#0050FF] hover:to-[#02B3E4] text-white h-10 text-sm font-semibold font-sans border border-cyan-500/20"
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