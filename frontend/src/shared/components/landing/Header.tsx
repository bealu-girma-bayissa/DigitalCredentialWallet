import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, ChevronRight, Globe } from "lucide-react";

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
    onLanguageChange?.(newLanguage);
    window.dispatchEvent(
      new CustomEvent("languageChanged", { detail: { language: newLanguage } })
    );
    localStorage.setItem("language", newLanguage);
  };

  const navLinks = [
    { label: "How It Works", to: "/#process" },
    { label: "Features", to: "/#features" },
    { label: "Verify", to: "/verify" },
    { label: "For You", to: "/#role-selection" },
    { label: "Contact", to: "/support" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-[#131917]/90 backdrop-blur-md border-b border-[#D4A953]/15 shadow-lg shadow-black/20"
          : "bg-[#131917]/40 backdrop-blur-sm border-b border-[#D4A953]/10"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3" aria-label="National Digital Wallet home">
          <div className="relative h-12 w-12 sm:h-14 sm:w-14 rounded-full overflow-hidden">
<<<<<<< HEAD
            <div className="absolute inset-0 bg-gradient-to-r from-[#D4A953] via-[#C49A45] to-[#D4A953] animate-spin" style={{ animationDuration: "8s" }} />
            <img src="/ethiologo.png" alt="" className="relative h-10 w-10 sm:h-12 sm:w-12 object-contain m-1 rounded-full bg-white/10" aria-hidden />
=======
            <div className="absolute inset-0 bg-gradient-to-r from-[#02B3E4] via-[#0050FF] to-[#02B3E4]" />
            <img src="/ethiologo.png" alt="Ethiopia Logo" className="relative h-10 w-10 sm:h-12 sm:w-12 object-contain m-1 rounded-full bg-white/10" />
>>>>>>> newportal
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold leading-none tracking-tight text-[#F0EDE5] font-sans">
              National Digital Wallet
            </h1>
            <p className="text-xs font-semibold text-[#D4A953] mt-0.5 tracking-wider uppercase">
              Ethiopia
            </p>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-8" role="navigation" aria-label="Main navigation">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="text-sm font-medium text-[#A1B0AA] hover:text-[#D4A953] transition-all duration-300 font-sans"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="h-10 px-3 text-sm font-medium rounded-lg text-[#A1B0AA] hover:text-[#F0EDE5] hover:bg-[#D4A953]/10 transition-all"
            onClick={handleLanguageToggle}
            title={`Switch to ${language === "EN" ? "Amharic" : "English"}`}
            aria-label={`Switch language to ${language === "EN" ? "Amharic" : "English"}`}
          >
            <Globe className="w-4 h-4 mr-1.5 text-[#D4A953]" aria-hidden />
            {language}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-10 px-4 text-sm font-medium rounded-lg text-[#A1B0AA] hover:text-[#F0EDE5] hover:bg-[#D4A953]/10 transition-all"
            onClick={onLoginClick}
            aria-label="Sign in to your account"
          >
            Sign In
          </Button>
          <Button
            size="sm"
            className="h-10 px-6 text-sm font-bold rounded-lg bg-gradient-to-r from-[#D4A953] to-[#C49A45] hover:from-[#E8C97A] hover:to-[#D4A953] text-[#131917] shadow-md shadow-[#D4A953]/20 transition-all duration-300 font-sans border border-[#D4A953]/30"
            onClick={onRegisterClick}
            aria-label="Get started with registration"
          >
            Get Started <ChevronRight className="w-4 h-4 ml-1" aria-hidden />
          </Button>
        </div>

        <button
          type="button"
          className="lg:hidden p-2 rounded-lg text-[#F0EDE5] hover:bg-[#D4A953]/10 transition-colors"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-6 h-6" aria-hidden /> : <Menu className="w-6 h-6" aria-hidden />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-[#131917]/95 backdrop-blur-lg border-t border-[#D4A953]/15 shadow-2xl px-4 py-4 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="block py-2 text-sm font-medium text-[#A1B0AA] hover:text-[#D4A953] transition-colors font-sans"
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-[#D4A953]/15 flex flex-col gap-2">
            <Button
              variant="outline"
              className="w-full rounded-lg border-[#D4A953]/30 text-[#D4A953] bg-transparent hover:bg-[#D4A953]/10 h-10 text-sm"
              onClick={handleLanguageToggle}
            >
              <Globe className="w-4 h-4 mr-2 text-[#D4A953]" aria-hidden />
              {language === "EN" ? "Amharic" : "English"}
            </Button>
            <Button
              variant="outline"
              className="w-full rounded-lg border-[#D4A953]/30 text-[#D4A953] bg-transparent hover:bg-[#D4A953]/10 h-10 text-sm"
              onClick={onLoginClick}
            >
              Sign In
            </Button>
            <Button
              className="w-full rounded-lg bg-gradient-to-r from-[#D4A953] to-[#C49A45] hover:from-[#E8C97A] hover:to-[#D4A953] text-[#131917] h-10 text-sm font-semibold font-sans border border-[#D4A953]/20"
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
