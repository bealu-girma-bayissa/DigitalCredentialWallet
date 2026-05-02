import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import jsQR from 'jsqr';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Lock, Zap, ArrowRight, Home, Camera, Trash2, Clock, Eye, EyeOff, X } from 'lucide-react';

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
  const [isScanning, setIsScanning] = useState(false);
  const [detectedQR, setDetectedQR] = useState<string | null>(null);
  const [qrData, setQrData] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastDetectedRef = useRef<string | null>(null);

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
      if (scanIntervalRef.current) {
        clearInterval(scanIntervalRef.current);
      }
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setShowScanner(true);
        setIsScanning(true);
        startLiveScanning();
      }
    } catch (err) {
      console.error('Failed to access camera:', err);
      alert('Unable to access camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setShowScanner(false);
    setIsScanning(false);
    setDetectedQR(null);
    setQrData(null);
    lastDetectedRef.current = null;
  };

  const startLiveScanning = () => {
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
    }

    scanIntervalRef.current = setInterval(() => {
      if (videoRef.current && canvasRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
        const context = canvasRef.current.getContext('2d');
        if (context) {
          canvasRef.current.width = videoRef.current.videoWidth;
          canvasRef.current.height = videoRef.current.videoHeight;
          context.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);

          // Use jsQR to detect QR code
          const imageData = context.getImageData(0, 0, canvasRef.current.width, canvasRef.current.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height);

          if (code) {
            // Only process if it's a new QR code
            if (lastDetectedRef.current !== code.data) {
              setDetectedQR('detected');
              setQrData(code.data);
              lastDetectedRef.current = code.data;
              
              // Auto-process the QR code
              setTimeout(() => {
                processQRCode(code.data);
              }, 500);
            }
          } else {
            setDetectedQR(null);
          }
        }
      }
    }, 100); // Scan every 100ms
  };

  const processQRCode = (data: string) => {
    try {
      let id = data;
      
      // Case 1: QR contains a URL with /verify/p/{id}
      if (data.includes('/verify/p/')) {
        id = data.split('/verify/p/')[1].split('?')[0].split('#')[0]; // Remove query params
      } 
      // Case 2: QR contains just the ID
      else if (data.includes('verify/')) {
        id = data.split('verify/')[1].split('?')[0].split('#')[0];
      }
      // Case 3: QR contains JSON credential object - extract the id field
      else if (data.startsWith('{') && data.includes('"id"')) {
        try {
          const jsonData = JSON.parse(data);
          if (jsonData.id) {
            id = jsonData.id;
          } else {
            console.error('JSON QR code does not contain id field');
            return;
          }
        } catch (parseErr) {
          console.error('Failed to parse JSON from QR code:', parseErr);
          return;
        }
      }

      // Validate ID format (UUID or alphanumeric)
      if (!id || id.length < 8) {
        console.error('Invalid presentation ID extracted from QR code');
        return;
      }

      setPresentationId(id);
      addToHistory(id);
      
      // Show success and navigate
      setTimeout(() => {
        stopCamera();
        navigate(`/verify/p/${id}`);
      }, 1000);
    } catch (err) {
      console.error('Failed to process QR code:', err);
    }
  };

  const captureQRCode = async () => {
    if (qrData) {
      processQRCode(qrData);
    } else {
      alert('No QR code detected. Please try again.');
    }
  };

  const addToHistory = (id: string) => {
    const newEntry: ScanHistory = {
      id: Date.now().toString(),
      presentationId: id,
      timestamp: Date.now(),
      status: 'pending'
    };
    setScanHistory([newEntry, ...scanHistory.slice(0, 9)]); // Keep last 10 scans
  };

  const handleVerify = () => {
    if (presentationId.trim()) {
      let id = presentationId;
      
      // Handle URL input
      if (id.includes('/verify/p/')) {
        id = id.split('/verify/p/')[1].split('?')[0].split('#')[0];
      } else if (id.includes('verify/')) {
        id = id.split('verify/')[1].split('?')[0].split('#')[0];
      }
      // Handle JSON input
      else if (id.startsWith('{') && id.includes('"id"')) {
        try {
          const jsonData = JSON.parse(id);
          if (jsonData.id) {
            id = jsonData.id;
          } else {
            alert('Invalid credential format: missing id field');
            return;
          }
        } catch (parseErr) {
          alert('Invalid JSON format. Please paste a valid verification link or ID.');
          return;
        }
      }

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
            <div className="h-8 w-8 xs:h-9 xs:w-9 sm:h-10 sm:w-10 rounded-lg bg-[#2EC4B6] flex items-center justify-center">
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
          <span className="text-[10px] xs:text-xs sm:text-sm font-bold text-[#2EC4B6] uppercase tracking-widest inline-block font-poppins">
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
            <div key={idx} className="flex flex-col gap-2 xs:gap-3 sm:gap-4 p-3 xs:p-4 sm:p-6 bg-white/95 rounded-lg xs:rounded-xl border border-gray-200 hover:border-[#2EC4B6]/30 hover:shadow-lg hover:shadow-[#2EC4B6]/5 transition-all duration-300 backdrop-blur-sm">
              <feature.icon className="w-5 xs:w-6 sm:w-8 h-5 xs:h-6 sm:h-8 text-[#2EC4B6]" />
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
                    className="flex-1 px-2.5 xs:px-3 sm:px-4 py-2 xs:py-2.5 sm:py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 text-xs xs:text-sm sm:text-base focus:outline-none focus:border-[#2EC4B6] transition-colors font-roboto"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleVerify();
                      }
                    }}
                  />
                  <Button
                    onClick={startCamera}
                    disabled={showScanner}
                    className="bg-gray-200 hover:bg-gray-300 disabled:bg-gray-300 text-gray-900 px-2.5 xs:px-3 sm:px-4 py-2 xs:py-2.5 sm:py-3 rounded-lg flex items-center gap-1.5 text-xs xs:text-sm flex-shrink-0 font-poppins"
                  >
                    <Camera className="w-3.5 h-3.5 xs:w-4 xs:h-4" />
                    <span className="hidden xs:inline">Scan</span>
                  </Button>
                </div>
              </div>

              {/* QR Scanner */}
              {showScanner && (
                <div className="relative bg-gray-100 rounded-lg border border-gray-300 overflow-hidden">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full aspect-square object-cover"
                  />
                  <canvas
                    ref={canvasRef}
                    className="hidden"
                  />
                  
                  {/* Scanning Frame */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className={`w-48 h-48 border-2 rounded-lg transition-all duration-200 ${
                      detectedQR 
                        ? 'border-green-400 bg-green-400/10 shadow-lg shadow-green-400/50' 
                        : 'border-[#2EC4B6] opacity-50'
                    }`}>
                      {/* Corner markers */}
                      <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#2EC4B6]"></div>
                      <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#2EC4B6]"></div>
                      <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#2EC4B6]"></div>
                      <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#2EC4B6]"></div>
                    </div>
                  </div>

                  {/* Status Indicator */}
                  <div className="absolute top-3 left-3 flex items-center gap-2 bg-white/80 px-3 py-2 rounded-lg backdrop-blur-sm">
                    <div className={`w-2 h-2 rounded-full ${isScanning ? 'bg-green-400 animate-pulse' : 'bg-gray-400'}`}></div>
                    <span className="text-xs text-gray-700 font-roboto">{isScanning ? 'Scanning...' : 'Ready'}</span>
                  </div>

                  {/* Detection Indicator */}
                  {detectedQR && (
                    <div className="absolute top-3 right-3 bg-green-500/90 text-white px-3 py-2 rounded-lg text-xs font-semibold animate-pulse font-poppins">
                      ✓ QR Code Detected
                    </div>
                  )}

                  {/* Controls */}
                  <div className="absolute bottom-3 left-3 right-3 flex gap-2">
                    <Button
                      onClick={captureQRCode}
                      className="flex-1 bg-[#2EC4B6] hover:bg-[#1ABC9C] text-white px-3 py-2 rounded-lg text-xs xs:text-sm font-semibold font-poppins"
                    >
                      Capture QR
                    </Button>
                    <Button
                      onClick={stopCamera}
                      className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* Info Message */}
                  <div className="absolute bottom-16 left-3 right-3 bg-blue-50/95 border border-blue-200 rounded-lg p-2.5 backdrop-blur-sm">
                    <p className="text-xs text-blue-900 font-roboto">
                      <strong>Tip:</strong> Make sure the QR code is from a verification link, not a credential data QR code.
                    </p>
                  </div>
                </div>
              )}

              <Button
                onClick={handleVerify}
                disabled={!presentationId.trim()}
                className="w-full bg-gradient-to-r from-[#2EC4B6] to-[#1ABC9C] hover:from-[#1ABC9C] hover:to-[#0FA89A] active:from-[#0FA89A] active:to-[#0D9B8A] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 xs:py-4 sm:py-6 rounded-lg xs:rounded-xl flex items-center justify-center gap-1.5 xs:gap-2 text-xs xs:text-sm sm:text-base transition-all duration-200 font-poppins"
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
                {scanHistory.length > 0 && <span className="ml-1 text-[#2EC4B6]">({scanHistory.length})</span>}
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
                    onClick={() => handleHistoryItemClick(item.presentationId)}
                    className="w-full p-2 xs:p-3 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 hover:border-[#2EC4B6]/50 transition-all text-left"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] xs:text-xs text-gray-700 font-mono truncate font-roboto">{item.presentationId}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <Clock className="w-3 h-3 text-gray-500 flex-shrink-0" />
                          <span className="text-[10px] text-gray-600 font-roboto">{formatTime(item.timestamp)}</span>
                        </div>
                      </div>
                      <div className={`px-2 py-1 rounded text-[10px] font-semibold flex-shrink-0 ${
                        item.status === 'success' ? 'bg-green-100 text-green-700' :
                        item.status === 'error' ? 'bg-red-100 text-red-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {item.status}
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
                  <div className="h-9 w-9 xs:h-10 xs:w-10 sm:h-12 sm:w-12 rounded-full bg-gradient-to-r from-[#2EC4B6] to-[#1ABC9C] flex items-center justify-center mb-2 xs:mb-3 sm:mb-4 flex-shrink-0">
                    <span className="text-white font-bold text-sm xs:text-base sm:text-lg font-poppins">{item.step}</span>
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-1 xs:mb-1.5 sm:mb-2 text-xs xs:text-sm sm:text-base leading-tight font-poppins">{item.title}</h4>
                  <p className="text-[10px] xs:text-xs sm:text-sm text-gray-600 leading-relaxed font-roboto">{item.desc}</p>
                </div>
                {idx < 3 && (
                  <div className="hidden lg:block absolute top-4.5 sm:top-6 -right-3 w-6 h-0.5 bg-gradient-to-r from-[#2EC4B6] to-transparent"></div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-4 xs:mt-6 sm:mt-8 p-3 xs:p-4 sm:p-6 bg-blue-50 border border-blue-200 rounded-lg xs:rounded-xl">
            <p className="text-[10px] xs:text-xs sm:text-sm text-blue-900 text-center leading-relaxed font-roboto">
              <span className="font-semibold">💡 Tip:</span> You can verify credentials anytime, anywhere, without creating an account. 
              Just paste the verification link or ID above and instantly see if the credential is authentic.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white mt-8 xs:mt-12 sm:mt-16">
        <div className="max-w-7xl mx-auto px-2 xs:px-3 sm:px-4 md:px-6 lg:px-8 py-6 xs:py-8 sm:py-12">
          <div className="grid grid-cols-2 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 xs:gap-4 sm:gap-6 md:gap-8 mb-4 xs:mb-6 sm:mb-8">
            <div className="col-span-2 xs:col-span-1">
              <div className="flex items-center gap-1.5 xs:gap-2 mb-2 xs:mb-3 sm:mb-4">
                <div className="h-7 xs:h-8 w-7 xs:w-8 rounded-lg bg-[#2EC4B6] flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-4 xs:w-5 h-4 xs:h-5 text-white" />
                </div>
                <span className="font-bold text-gray-900 text-xs xs:text-sm sm:text-base font-poppins">DigitalWallet</span>
              </div>
              <p className="text-[10px] xs:text-xs sm:text-sm text-gray-600 leading-relaxed font-roboto">Secure digital credentials for everyone</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-2 xs:mb-3 sm:mb-4 text-xs xs:text-sm sm:text-base font-poppins">Features</h4>
              <ul className="space-y-1 xs:space-y-1.5 sm:space-y-2 text-[10px] xs:text-xs sm:text-sm text-gray-600 font-roboto">
                <li><a href="#" className="hover:text-[#2EC4B6] transition">Instant Verification</a></li>
                <li><a href="#" className="hover:text-[#2EC4B6] transition">Secure Storage</a></li>
                <li><a href="#" className="hover:text-[#2EC4B6] transition">Easy Sharing</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-2 xs:mb-3 sm:mb-4 text-xs xs:text-sm sm:text-base font-poppins">Security</h4>
              <ul className="space-y-1 xs:space-y-1.5 sm:space-y-2 text-[10px] xs:text-xs sm:text-sm text-gray-600 font-roboto">
                <li>End-to-End Encrypted</li>
                <li>W3C Standards</li>
                <li>Blockchain Verified</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-2 xs:mb-3 sm:mb-4 text-xs xs:text-sm sm:text-base font-poppins">Legal</h4>
              <ul className="space-y-1 xs:space-y-1.5 sm:space-y-2 text-[10px] xs:text-xs sm:text-sm text-gray-600 font-roboto">
                <li><a href="/terms" className="hover:text-[#2EC4B6] transition">Terms of Service</a></li>
                <li><a href="/privacy" className="hover:text-[#2EC4B6] transition">Privacy Policy</a></li>
                <li><a href="/contact" className="hover:text-[#2EC4B6] transition">Contact Us</a></li>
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
