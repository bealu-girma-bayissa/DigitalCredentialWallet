import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Lock, Zap, ArrowRight, Home, Camera, Upload, Clock, Eye, EyeOff, X, Loader2 } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';

interface ScanHistory {
  id: string;
  presentationId: string;
  timestamp: number;
  status: 'success' | 'pending' | 'error';
}

export default function VerifyPage() {
  const navigate = useNavigate();
  const [presentationId, setPresentationId] = useState('');
  const [scanHistory, setScanHistory] = useState<ScanHistory[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  // Load scan history from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('verificationScanHistory');
    if (savedHistory) {
      try {
        setScanHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error('Failed to load scan history:', e);
      }
    }
  }, []);

  // Save scan history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('verificationScanHistory', JSON.stringify(scanHistory));
  }, [scanHistory]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(console.error);
      }
    };
  }, []);

  // Effect to start scanner when UI is ready
  useEffect(() => {
    if (showScanner && !scannerRef.current?.isScanning) {
      const startScanner = async () => {
        try {
          await new Promise(r => setTimeout(r, 200)); // Ensure DOM is ready
          
          if (!document.getElementById('public-qr-reader')) return;

          if (!scannerRef.current) {
            scannerRef.current = new Html5Qrcode('public-qr-reader');
          }

          await scannerRef.current.start(
            { facingMode: 'environment' },
            { fps: 10, qrbox: { width: 250, height: 250 }, aspectRatio: 1.0 },
            (decodedText) => {
              processQRCode(decodedText);
            },
            () => {}
          );
          setIsInitializing(false);
        } catch (err) {
          console.error('Scanner start error:', err);
          alert('Failed to start camera. Please check permissions.');
          setShowScanner(false);
          setIsInitializing(false);
        }
      };
      startScanner();
    }
  }, [showScanner]);

  const handleStartScanner = () => {
    setIsInitializing(true);
    setShowScanner(true);
  };

  const stopScanner = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      try {
        await scannerRef.current.stop();
      } catch (err) {
        console.error('Stop error:', err);
      }
    }
    setShowScanner(false);
    setIsInitializing(false);
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      // 1. Show preview
      const reader = new FileReader();
      reader.onload = (e) => setUploadedImage(e.target?.result as string);
      reader.readAsDataURL(file);

      // 2. Scan QR from image
      const html5QrCode = new Html5Qrcode("public-qr-reader-hidden");
      const decodedText = await html5QrCode.scanFile(file, true);
      processQRCode(decodedText);
      html5QrCode.clear();
    } catch (err) {
      console.error('Image scan error:', err);
      alert('Could not find a valid QR code in this image.');
      setUploadedImage(null);
    }
  };

  const processQRCode = (data: string) => {
    try {
      let id = data;
      
      // Case 1: QR contains a URL with /verify/p/{id}
      if (data.includes('/verify/p/')) {
        id = data.split('/verify/p/')[1].split('?')[0].split('#')[0];
      } 
      // Case 2: Direct UUID extraction
      const uuidMatch = data.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
      if (uuidMatch) {
        id = uuidMatch[0];
      }

      if (!id || id.length < 8) return;

      setPresentationId(id);
      addToHistory(id);
      
      // Stop scanner and navigate
      stopScanner();
      navigate(`/verify/p/${id}`);
    } catch (err) {
      console.error('Failed to process QR code:', err);
    }
  };

  const addToHistory = (id: string) => {
    const newEntry: ScanHistory = {
      id: Date.now().toString(),
      presentationId: id,
      timestamp: Date.now(),
      status: 'pending'
    };
    setScanHistory([newEntry, ...scanHistory.slice(0, 9)]);
  };

  const handleVerify = () => {
    if (presentationId.trim()) {
      let id = presentationId;
      const uuidMatch = id.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
      if (uuidMatch) id = uuidMatch[0];

      if (!id || id.length < 8) {
        alert('Invalid presentation ID');
        return;
      }

      addToHistory(id);
      navigate(`/verify/p/${id}`);
    }
  };

  const handleHistoryItemClick = (id: string) => {
    setPresentationId(id);
    setShowHistory(false);
    addToHistory(id);
    navigate(`/verify/p/${id}`);
  };

  const clearHistory = () => {
    if (confirm('Are you sure you want to clear all scan history?')) {
      setScanHistory([]);
    }
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - timestamp;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-2 xs:px-3 sm:px-4 md:px-6 py-3 xs:py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 xs:gap-2.5 sm:gap-3 cursor-pointer" onClick={() => navigate('/')}>
            <div className="h-8 w-8 xs:h-9 xs:w-9 sm:h-10 sm:w-10 rounded-lg bg-[#009A44] flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 xs:w-5 xs:h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <span className="text-base xs:text-lg sm:text-xl font-bold text-gray-900 font-poppins">DigitalWallet</span>
          </div>
          <Button variant="ghost" onClick={() => navigate('/')} className="text-gray-600 hover:text-gray-900 p-1.5 xs:p-2">
            <Home className="w-3.5 h-3.5 xs:w-4 xs:h-4" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-2 xs:px-3 sm:px-4 md:px-6 lg:px-8 py-6 xs:py-8 sm:py-12 md:py-16 lg:py-20 space-y-6 xs:space-y-8 sm:space-y-10 md:space-y-12">
        {/* Hero Section */}
        <div className="text-center space-y-2 xs:space-y-3 sm:space-y-4 mb-6 xs:mb-8 sm:mb-10 md:mb-12">
          <span className="text-[10px] xs:text-xs sm:text-sm font-bold text-[#009A44] uppercase tracking-widest inline-block font-poppins">
            Verify Instantly
          </span>
          <h1 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mt-2 xs:mt-3 mb-2 xs:mb-3 sm:mb-4 leading-tight font-poppins">
            Verify Credentials Without Login
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto text-xs xs:text-sm sm:text-base md:text-lg leading-relaxed px-1 xs:px-2 sm:px-0 font-roboto">
            Share a verification link with anyone. They can instantly verify the authenticity of your credentials 
            without creating an account or logging in.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3 xs:gap-4 sm:gap-5 md:gap-6">
          {[
            {
              icon: CheckCircle2,
              title: "Instant Verification",
              desc: "Recipients can verify credentials immediately with just a link"
            },
            {
              icon: Lock,
              title: "Secure & Private",
              desc: "End-to-end encrypted. Only shared information is visible"
            },
            {
              icon: Zap,
              title: "No Account Needed",
              desc: "Verifiers don't need to create an account or login"
            },
            {
              icon: ArrowRight,
              title: "Easy Sharing",
              desc: "Share via email, WhatsApp, or copy the verification link"
            }
          ].map((feature, idx) => (
            <div key={idx} className="flex flex-col gap-2 xs:gap-3 sm:gap-4 p-3 xs:p-4 sm:p-6 bg-white/95 rounded-lg xs:rounded-xl border border-gray-200 hover:border-[#009A44]/30 hover:shadow-lg hover:shadow-[#009A44]/5 transition-all duration-300 backdrop-blur-sm">
              <feature.icon className="w-5 xs:w-6 sm:w-8 h-5 xs:h-6 sm:h-8 text-[#009A44]" />
              <div>
                <h4 className="font-semibold text-gray-900 text-xs xs:text-sm sm:text-base leading-tight font-poppins">{feature.title}</h4>
                <p className="text-[10px] xs:text-xs sm:text-sm text-gray-600 mt-0.5 xs:mt-1 sm:mt-2 leading-relaxed font-roboto">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Input Section */}
        <div className="bg-white/95 border border-gray-200 rounded-lg xs:rounded-xl md:rounded-2xl p-4 xs:p-6 sm:p-8 md:p-12 backdrop-blur-sm max-w-2xl mx-auto w-full shadow-sm">
          <div className="space-y-3 xs:space-y-4 sm:space-y-6">
            <div>
              <h3 className="text-lg xs:text-xl sm:text-2xl font-bold text-gray-900 mb-1 xs:mb-2 sm:mb-3 font-poppins">Ready to Verify?</h3>
              <p className="text-gray-600 text-xs xs:text-sm sm:text-base leading-relaxed font-roboto">
                Enter a verification link or presentation ID to instantly verify the authenticity of credentials.
              </p>
            </div>

            <div className="space-y-2 xs:space-y-3">
              <div className="p-2.5 xs:p-3 sm:p-4 bg-gray-50 rounded-lg border border-gray-200">
                <label className="block text-[10px] xs:text-xs sm:text-sm font-semibold text-gray-700 mb-1.5 xs:mb-2 font-poppins">
                  Enter Presentation ID or Link
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Paste your presentation ID or link"
                    value={presentationId}
                    onChange={(e) => setPresentationId(e.target.value)}
                    className="flex-1 px-2.5 xs:px-3 sm:px-4 py-2 xs:py-2.5 sm:py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 text-xs xs:text-sm sm:text-base focus:outline-none focus:border-[#009A44] transition-colors font-roboto"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleVerify();
                      }
                    }}
                  />
                  <div className="flex gap-1 xs:gap-2">
                    <Button
                      onClick={handleStartScanner}
                      disabled={showScanner}
                      className="bg-gray-200 hover:bg-gray-300 disabled:bg-gray-300 text-gray-900 px-2.5 xs:px-3 sm:px-4 py-2 xs:py-2.5 sm:py-3 rounded-lg flex items-center gap-1.5 text-xs xs:text-sm flex-shrink-0 font-poppins"
                    >
                      <Camera className="w-3.5 h-3.5 xs:w-4 xs:h-4" />
                      <span className="hidden xs:inline">Scan</span>
                    </Button>
                    
                    <label className="cursor-pointer">
                      <div className="bg-gray-200 hover:bg-gray-300 text-gray-900 px-2.5 xs:px-3 sm:px-4 py-2 xs:py-2.5 sm:py-3 rounded-lg flex items-center gap-1.5 text-xs xs:text-sm flex-shrink-0 font-poppins h-full">
                        <Upload className="w-3.5 h-3.5 xs:w-4 xs:h-4" />
                        <span className="hidden xs:inline">Upload</span>
                      </div>
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleImageUpload} 
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Hidden container for file scanning */}
              <div id="public-qr-reader-hidden" className="hidden"></div>

              {/* QR Scanner Container */}
              {showScanner && (
                <div className="relative bg-black rounded-2xl border-4 border-[#009A44] overflow-hidden aspect-square max-w-md mx-auto shadow-2xl">
                  <div id="public-qr-reader" className="w-full h-full" />
                  
                  {isInitializing && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 text-white gap-4 z-10">
                      <Loader2 className="h-8 w-8 animate-spin text-[#009A44]" />
                      <p className="text-sm font-medium">Starting camera...</p>
                    </div>
                  )}

                  {!isInitializing && (
                    <div className="absolute inset-0 pointer-events-none border-[40px] border-black/40">
                      <div className="w-full h-full border-2 border-[#009A44]/30 relative">
                        {/* Corners */}
                        <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-[#009A44]"></div>
                        <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[#009A44]"></div>
                        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[#009A44]"></div>
                        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-[#009A44]"></div>
                        
                        {/* Laser Line */}
                        <div className="absolute top-0 left-0 right-0 h-1 bg-[#009A44] shadow-[0_0_15px_#009A44] animate-[scan_2s_linear_infinite]"></div>
                      </div>
                    </div>
                  )}

                  <Button
                    onClick={stopScanner}
                    className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-red-600 hover:bg-red-700 text-white gap-2 px-6"
                  >
                    <X className="w-4 h-4" />
                    Close Scanner
                  </Button>
                </div>
              )}

              <Button
                onClick={handleVerify}
                disabled={!presentationId.trim()}
                className="w-full bg-[#009A44] hover:bg-[#007a36] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 xs:py-4 sm:py-6 rounded-lg xs:rounded-xl flex items-center justify-center gap-1.5 xs:gap-2 text-xs xs:text-sm sm:text-base transition-all duration-200 font-poppins"
              >
                Verify Credentials <ArrowRight className="w-3.5 h-3.5 xs:w-4 xs:h-4 sm:w-5 sm:h-5" />
              </Button>
            </div>

            {/* History Toggle */}
            <div className="flex items-center justify-between pt-2 xs:pt-3 sm:pt-4 border-t border-gray-200">
              <Button
                onClick={() => setShowHistory(!showHistory)}
                variant="ghost"
                className="text-gray-600 hover:text-gray-900 text-xs xs:text-sm flex items-center gap-1.5 font-roboto"
              >
                {showHistory ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showHistory ? 'Hide' : 'Show'} History</span>
                {scanHistory.length > 0 && <span className="ml-1 text-[#009A44]">({scanHistory.length})</span>}
              </Button>
              {scanHistory.length > 0 && (
                <Button
                  onClick={clearHistory}
                  variant="ghost"
                  className="text-red-600 hover:text-red-700 text-xs xs:text-sm flex items-center gap-1 font-roboto"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden xs:inline">Clear</span>
                </Button>
              )}
            </div>

            {/* Scan History */}
            {showHistory && scanHistory.length > 0 && (
              <div className="mt-3 xs:mt-4 space-y-2 max-h-48 overflow-y-auto">
                <h4 className="text-xs xs:text-sm font-semibold text-gray-700 px-2 font-poppins">Recent Scans</h4>
                {scanHistory.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => navigate(`/verify/p/${item.presentationId}`)}
                    className="w-full p-2 xs:p-3 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 hover:border-[#009A44]/50 transition-all text-left"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] xs:text-xs text-gray-700 font-mono truncate font-roboto">{item.presentationId}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <Clock className="w-3 h-3 text-gray-500 flex-shrink-0" />
                          <span className="text-[10px] text-gray-600 font-roboto">{new Date(item.timestamp).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            <div className="pt-2 xs:pt-3 sm:pt-4 border-t border-gray-200">
              <p className="text-[10px] xs:text-xs text-gray-600 text-center font-roboto">
                No account required • Instant verification • Secure & encrypted
              </p>
            </div>
          </div>
        </div>

        {/* How to Verify - Step by Step Guide */}
        <div className="bg-white/95 border border-gray-200 rounded-lg xs:rounded-xl md:rounded-2xl p-4 xs:p-6 sm:p-8 md:p-12 shadow-sm backdrop-blur-sm">
          <h3 className="text-lg xs:text-xl sm:text-2xl font-bold text-gray-900 mb-4 xs:mb-6 sm:mb-8 text-center font-poppins">How to Verify Credentials</h3>
          
          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3 xs:gap-4 sm:gap-6">
            {[
              {
                step: "1",
                title: "Get Verification Link",
                desc: "Receive a verification link from the credential holder via email, WhatsApp, or any messaging platform"
              },
              {
                step: "2",
                title: "Click or Paste Link",
                desc: "Click the link directly or paste the presentation ID in the input field above"
              },
              {
                step: "3",
                title: "View Credentials",
                desc: "See the verified credential details instantly without needing to login or create an account"
              },
              {
                step: "4",
                title: "Confirm Authenticity",
                desc: "Check the verification status and security details to confirm the credential is genuine"
              }
            ].map((item, idx) => (
              <div key={idx} className="relative">
                <div className="flex flex-col items-center text-center">
                  <div className="h-9 w-9 xs:h-10 xs:w-10 sm:h-12 sm:w-12 rounded-full bg-gradient-to-r from-[#009A44] to-[#007a36] flex items-center justify-center mb-2 xs:mb-3 sm:mb-4 flex-shrink-0">
                    <span className="text-white font-bold text-sm xs:text-base sm:text-lg font-poppins">{item.step}</span>
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-1 xs:mb-1.5 sm:mb-2 text-xs xs:text-sm sm:text-base leading-tight font-poppins">{item.title}</h4>
                  <p className="text-[10px] xs:text-xs sm:text-sm text-gray-600 leading-relaxed font-roboto">{item.desc}</p>
                </div>
                {idx < 3 && (
                  <div className="hidden lg:block absolute top-4.5 sm:top-6 -right-3 w-6 h-0.5 bg-gradient-to-r from-[#009A44] to-transparent"></div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-4 xs:mt-6 sm:mt-8 p-3 xs:p-4 sm:p-6 bg-green-50 border border-green-200 rounded-lg xs:rounded-xl">
            <p className="text-[10px] xs:text-xs sm:text-sm text-green-900 text-center leading-relaxed font-roboto">
              <span className="font-semibold">💡 Tip:</span> You can verify credentials anytime, anywhere, without creating an account. 
              Just paste the verification link or ID above and instantly see if the credential is authentic.
            </p>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes scan {
          0% { top: 0; }
          100% { top: 100%; }
        }
        #public-qr-reader video {
          object-fit: cover !important;
          width: 100% !important;
          height: 100% !important;
        }
      `}} />

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white mt-8 xs:mt-12 sm:mt-16">
        <div className="max-w-7xl mx-auto px-2 xs:px-3 sm:px-4 md:px-6 lg:px-8 py-6 xs:py-8 sm:py-12">
          <div className="grid grid-cols-2 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 xs:gap-4 sm:gap-6 md:gap-8 mb-4 xs:mb-6 sm:mb-8">
            <div className="col-span-2 xs:col-span-1">
              <div className="flex items-center gap-1.5 xs:gap-2 mb-2 xs:mb-3 sm:mb-4">
                <div className="h-7 xs:h-8 w-7 xs:w-8 rounded-lg bg-[#009A44] flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-4 xs:w-5 h-4 xs:h-5 text-white" />
                </div>
                <span className="font-bold text-gray-900 text-xs xs:text-sm sm:text-base font-poppins">DigitalWallet</span>
              </div>
              <p className="text-[10px] xs:text-xs sm:text-sm text-gray-600 leading-relaxed font-roboto">Secure digital credentials for everyone</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-2 xs:mb-3 sm:mb-4 text-xs xs:text-sm sm:text-base font-poppins">Features</h4>
              <ul className="space-y-1 xs:space-y-1.5 sm:space-y-2 text-[10px] xs:text-xs sm:text-sm text-gray-600 font-roboto">
                <li><a href="#" className="hover:text-[#009A44] transition">Instant Verification</a></li>
                <li><a href="#" className="hover:text-[#009A44] transition">Secure Storage</a></li>
                <li><a href="#" className="hover:text-[#009A44] transition">Easy Sharing</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-200 pt-4 xs:pt-6 sm:pt-8 text-center text-gray-600 text-[10px] xs:text-xs sm:text-sm leading-relaxed font-roboto">
            <p>&copy; {new Date().getFullYear()} Digital Credential Wallet. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
