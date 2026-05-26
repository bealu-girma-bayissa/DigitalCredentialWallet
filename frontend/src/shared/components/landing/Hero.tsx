import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { usePrefersReducedMotion } from "./landingTheme";

interface HeroProps {
  onApplyClick: () => void;
  onLearnMoreClick: () => void;
}

const slides = [
  {
    image: "/image.png",
    title: "Digital Credential Wallet",
    subtitle: "Ethiopian National Trust Ecosystem",
    description: "Secure, verifiable digital credentials for citizens, issuers, and verifiers across the nation.",
    tags: ["W3C Compliant", "Blockchain Secured", "National Standard"],
  },
  {
    image: "/imagecopy2.png",
    title: "Seamless Verification",
    subtitle: "Instant Trust & Authentication",
    description: "Verify any credential in seconds with cryptographic proof. Zero-knowledge proofs protect your privacy.",
    tags: ["Zero-Knowledge", "Instant Verify", "Privacy First"],
  },
  {
    image: "/imagecopy3.png",
    title: "Enterprise-Grade Issuance",
    subtitle: "For Institutions & Organizations",
    description: "Issue verifiable credentials at scale. Manage templates, signatories, and trust anchors from one dashboard.",
    tags: ["Bulk Issuance", "Template System", "Audit Trail"],
  },
  {
    image: "/imagecopy3.png",
    title: "Built for Ethiopia",
    subtitle: "National Digital Identity Ecosystem",
    description: "A sovereign digital credential infrastructure powering the nation's transition to a trusted digital economy.",
    tags: ["Sovereign", "Interoperable", "Future-Ready"],
  },
];

export function Hero({ onApplyClick, onLearnMoreClick }: HeroProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const sectionRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      setIsAutoPlaying(false);
      return;
    }
    if (isAutoPlaying) {
      intervalRef.current = setInterval(() => {
        setCurrentSlide(prev => (prev + 1) % slides.length);
      }, 5000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isAutoPlaying, prefersReducedMotion]);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (isAutoPlaying) {
      intervalRef.current = setInterval(() => {
        setCurrentSlide(prev => (prev + 1) % slides.length);
      }, 5000);
    }
  };

  const nextSlide = () => goToSlide((currentSlide + 1) % slides.length);
  const prevSlide = () => goToSlide((currentSlide - 1 + slides.length) % slides.length);
  const toggleAutoPlay = () => setIsAutoPlaying(!isAutoPlaying);
  const prevIdx = (currentSlide - 1 + slides.length) % slides.length;
  const nextIdx = (currentSlide + 1) % slides.length;
  const slide = slides[currentSlide];

  return (
    <section
      ref={sectionRef}
      aria-label="Introduction"
      className="relative w-full min-h-[70vh] max-h-[920px] bg-gradient-to-br from-[#1B2A2F] via-[#243B3F] to-[#2C4A4E] text-white overflow-hidden flex flex-col"
    >
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff04_1px,transparent_1px),linear-gradient(to_bottom,#ffffff04_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none opacity-30" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#D4A953]/5 via-transparent to-transparent pointer-events-none" />

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute top-20 right-10 w-96 h-96 bg-[#D4A953]/8 rounded-full blur-[120px] ${prefersReducedMotion ? '' : 'animate-pulse'}`} />
        <div className={`absolute bottom-20 left-10 w-[500px] h-[500px] bg-[#D4A953]/6 rounded-full blur-[150px] ${prefersReducedMotion ? '' : 'animate-pulse'}`} style={{ animationDelay: "1s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-[#C4956A]/5 rounded-full blur-[180px]" />
      </div>

      <div className="pt-12 sm:pt-14 flex flex-col flex-1 relative z-10">
        {/* Title */}
        <div className={`px-4 sm:px-6 lg:px-8 pt-2 sm:pt-4 pb-1 sm:pb-2 transition-all duration-1000 ${isVisible ? 'animate-slide-in-up' : 'opacity-0'}`}>
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1 sm:py-1.5 bg-[#1B2A2F]/70 text-[#D4A953] rounded-full border border-[#D4A953]/25 shadow-sm mb-2 sm:mb-3 backdrop-blur-md">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="text-[10px] sm:text-xs font-bold tracking-wide">National Digital Credentials Platform</span>
            </div>
            <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold leading-[1.1] tracking-tight">
              <span className="bg-gradient-to-r from-[#D4A953] via-[#E8C97A] to-[#D4A953] bg-clip-text text-transparent">
                Ethiopian Digital
              </span>
              <span className="text-[#F0EDE5]"> Credential Wallet</span>
            </h1>
          </div>
        </div>

        {/* Carousel + Side Images */}
        <div className={`flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 pb-2 transition-all duration-1000 delay-200 ${isVisible ? 'animate-slide-in-up' : 'opacity-0'}`}>
          <div className="relative w-full max-w-6xl">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-[#D4A953]/5 rounded-full blur-[180px] animate-pulse pointer-events-none" style={{ animationDuration: "4s" }} />

            <div className="relative flex items-center justify-center gap-4 sm:gap-6 lg:gap-8">
              {/* LEFT SIDE — card shows previous slide */}
              <div className="hidden sm:block w-[120px] md:w-[160px] lg:w-[200px] shrink-0 mt-8 sm:mt-10">
                <div className="group relative rounded-2xl sm:rounded-3xl border-2 border-[#D4A953]/15 bg-gradient-to-b from-[#243B3F] to-[#1B2A2F] p-1.5 sm:p-2 shadow-2xl overflow-hidden hover:scale-105 hover:-rotate-2 transition-all duration-500">
                  <div className="rounded-xl sm:rounded-2xl overflow-hidden">
                    <img src={slides[prevIdx].image} alt={slides[prevIdx].title} className="w-full h-[140px] sm:h-[170px] lg:h-[220px] object-cover hover:scale-110 transition-transform duration-700" />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1B2A2F]/60 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-2 left-2 right-2 flex justify-between items-center pointer-events-none">
                    <span className="text-[8px] sm:text-[10px] font-semibold bg-[#1B2A2F]/70 px-2 py-0.5 rounded-full border border-[#D4A953]/20 text-[#F0EDE5]">{slides[prevIdx].tags[1] || 'Secure'}</span>
                    <span className="text-[8px] sm:text-[10px] text-[#D4A953] font-bold">✓</span>
                  </div>
                </div>
              </div>

              {/* CENTER — main carousel */}
              <div
                className="w-full max-w-[420px] sm:max-w-[500px] md:max-w-[580px] lg:max-w-[680px]"
                role="region"
                aria-roledescription="carousel"
                aria-label="Platform highlights"
              >
                <div className="group relative rounded-3xl sm:rounded-[40px] border-[3px] border-[#D4A953]/20 bg-gradient-to-b from-[#243B3F] to-[#1B2A2F] p-2 sm:p-3 shadow-2xl shadow-[#D4A953]/10 transition-all duration-500">
                  <div className="absolute -inset-0.5 bg-gradient-to-br from-[#D4A953] via-[#02B3E4] to-[#D4A953] rounded-[36px] sm:rounded-[44px] blur-sm opacity-15 group-hover:opacity-35 transition-opacity duration-500 pointer-events-none" />
<<<<<<< HEAD
                  <div className="rounded-2xl sm:rounded-[32px] overflow-hidden relative">
                    <img src={slide.image} alt="" aria-hidden="true" className="w-full h-[200px] sm:h-[260px] md:h-[320px] lg:h-[380px] object-cover rounded-2xl sm:rounded-[32px] transition-all duration-700" style={{ filter: "brightness(0.5)" }} />
=======
                  <div key={currentSlide} className="rounded-2xl sm:rounded-[32px] overflow-hidden relative animate-fade-in">
                    <img src={slide.image} alt={slide.title} className="w-full h-[240px] sm:h-[300px] md:h-[380px] lg:h-[460px] object-cover rounded-2xl sm:rounded-[32px]" style={{ filter: "brightness(0.55)" }} />
>>>>>>> newportal
                    <div className="absolute inset-0 bg-gradient-to-tr from-[#D4A953]/8 via-transparent to-transparent pointer-events-none" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1B2A2F]/80 via-[#1B2A2F]/30 to-transparent pointer-events-none" />
                    {/* Overlay text */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-6 sm:p-10 pointer-events-none">
                      <div className="max-w-lg text-center">
<<<<<<< HEAD
                        
                        <h2 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-extrabold text-white leading-tight mb-3 drop-shadow-lg">{slide.title}</h2>
                        <p className="text-[#D4A953] text-sm sm:text-base md:text-lg font-bold mb-2 tracking-wide">{slide.subtitle}</p>
                        <p className="text-[#F0EDE5]/80 text-xs sm:text-sm md:text-base max-w-md mx-auto leading-relaxed">{slide.description}</p>
                        <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
=======
                        <h2 className="animate-slide-in-up text-xl sm:text-2xl md:text-3xl lg:text-4xl font-extrabold text-white leading-tight mb-3 drop-shadow-lg">{slide.title}</h2>
                        <p className="animate-slide-in-up text-[#D4A953] text-sm sm:text-base md:text-lg font-bold mb-2 tracking-wide" style={{ animationDelay: "0.15s" }}>{slide.subtitle}</p>
                        <p className="animate-slide-in-up text-[#F0EDE5]/80 text-xs sm:text-sm md:text-base max-w-md mx-auto leading-relaxed" style={{ animationDelay: "0.3s" }}>{slide.description}</p>
                        <div className="animate-slide-in-up flex flex-wrap items-center justify-center gap-2 mt-4" style={{ animationDelay: "0.45s" }}>
>>>>>>> newportal
                          {slide.tags.map((tag, i) => (
                            <span key={i} className="text-[9px] sm:text-[10px] font-bold bg-[#1B2A2F]/70 backdrop-blur-md px-3 py-1 rounded-full border border-[#D4A953]/20 text-[#D4A953]">{tag}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex items-center justify-center gap-4 mt-4 sm:mt-6">
                  <button type="button" onClick={prevSlide} aria-label="Previous slide" className="h-10 w-10 rounded-full bg-[#1B2A2F]/80 border border-[#D4A953]/30 flex items-center justify-center text-[#D4A953] hover:bg-[#D4A953]/20 transition-all hover:scale-110 backdrop-blur-sm"><ChevronLeft size={18} aria-hidden /></button>
                  <div className="flex items-center gap-2" role="tablist" aria-label="Slide selection">
                    {slides.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        role="tab"
                        aria-selected={idx === currentSlide}
                        aria-label={`Go to slide ${idx + 1}: ${slides[idx].title}`}
                        onClick={() => goToSlide(idx)}
                        className={`h-2 rounded-full transition-all duration-500 ${idx === currentSlide ? "w-8 bg-[#D4A953] shadow-md shadow-[#D4A953]/50" : "w-2 bg-[#D4A953]/30 hover:bg-[#D4A953]/50"}`}
                      />
                    ))}
                  </div>
                  <button type="button" onClick={nextSlide} aria-label="Next slide" className="h-10 w-10 rounded-full bg-[#1B2A2F]/80 border border-[#D4A953]/30 flex items-center justify-center text-[#D4A953] hover:bg-[#D4A953]/20 transition-all hover:scale-110 backdrop-blur-sm"><ChevronRight size={18} aria-hidden /></button>
                  {!prefersReducedMotion && (
                    <button type="button" onClick={toggleAutoPlay} aria-label={isAutoPlaying ? "Pause slideshow" : "Play slideshow"} className="h-8 w-8 rounded-full bg-[#1B2A2F]/60 border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-all text-xs">{isAutoPlaying ? <Pause size={12} aria-hidden /> : <Play size={12} aria-hidden />}</button>
                  )}
                </div>

                {/* Thumbnails */}
                <div className="flex items-center justify-center gap-3 sm:gap-4 mt-4">
                  {slides.map((img, idx) => (
                    <button key={idx} onClick={() => goToSlide(idx)} className={`group/thumb relative w-9 h-9 sm:w-11 sm:h-11 lg:w-12 lg:h-12 rounded-lg sm:rounded-xl overflow-hidden border-2 transition-all duration-300 hover:scale-125 hover:-translate-y-2 shadow-lg cursor-pointer flex-shrink-0 ${idx === currentSlide ? "border-[#D4A953] shadow-[#D4A953]/40" : "border-[#D4A953]/15 hover:border-[#D4A953]/60"}`}>
                      <img src={img.image} alt={img.title} className="w-full h-full object-cover rounded-lg sm:rounded-xl transition-transform duration-300 group-hover/thumb:scale-110" />
                      <div className="absolute inset-0 bg-[#1B2A2F]/30 group-hover/thumb:bg-transparent transition-all duration-300" />
                      {idx === currentSlide && <div className="absolute -top-1 -right-1 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-[#D4A953] rounded-full border-2 border-[#1B2A2F] shadow-md shadow-[#D4A953]/50" />}
                    </button>
                  ))}
                </div>

                {/* CTAs */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-4 sm:mt-6">
                  <Button size="lg" className="bg-gradient-to-r from-[#D4A953] to-[#C49A45] hover:from-[#E8C97A] hover:to-[#D4A953] text-[#1B2A2F] h-10 sm:h-12 px-6 sm:px-10 text-xs sm:text-sm lg:text-base font-bold rounded-xl shadow-lg shadow-[#D4A953]/30 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 border border-[#D4A953]/50" onClick={onApplyClick}>
                    <span className="flex items-center gap-1.5 sm:gap-2">Get Started Now <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" /></span>
                  </Button>
                  <Button size="lg" variant="outline" className="border-2 border-[#D4A953]/50 text-[#D4A953] hover:bg-[#D4A953]/10 h-10 sm:h-12 px-6 sm:px-10 text-xs sm:text-sm lg:text-base font-bold rounded-xl transition-all duration-300 hover:-translate-y-1 bg-transparent" onClick={onLearnMoreClick}>
                    Learn More
                  </Button>
                </div>
              </div>

              {/* RIGHT SIDE — card shows next slide */}
              <div className="hidden sm:block w-[120px] md:w-[160px] lg:w-[200px] shrink-0 mb-8 sm:mb-10">
                <div className="group relative rounded-2xl sm:rounded-3xl border-2 border-[#02B3E4]/15 bg-gradient-to-b from-[#243B3F] to-[#1B2A2F] p-1.5 sm:p-2 shadow-2xl overflow-hidden hover:scale-105 hover:rotate-2 transition-all duration-500">
                  <div className="rounded-xl sm:rounded-2xl overflow-hidden">
                    <img src={slides[nextIdx].image} alt={slides[nextIdx].title} className="w-full h-[140px] sm:h-[170px] lg:h-[220px] object-cover hover:scale-110 transition-transform duration-700" />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1B2A2F]/60 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-2 left-2 right-2 flex justify-between items-center pointer-events-none">
                    <span className="text-[8px] sm:text-[10px] font-semibold bg-[#1B2A2F]/70 px-2 py-0.5 rounded-full border border-[#02B3E4]/20 text-[#F0EDE5]">{slides[nextIdx].tags[0] || 'Next'}</span>
                    <span className="text-[8px] sm:text-[10px] text-[#02B3E4] font-bold">→</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}