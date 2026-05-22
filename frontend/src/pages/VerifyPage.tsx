import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { 
  Lock, 
  ArrowRight, 
  Home, 
  Camera, 
  Upload, 
  X, 
  Loader2,
  ShieldCheck,
  SearchCheck,
  Cpu,
  Activity,
  History,
  Scan,
  ChevronRight
} from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';

interface ScanHistory {
  id: string;
  presentationId: string;
  timestamp: number;
  status: 'success' | 'pending' | 'error';
}

export const VerifyPage: React.FC = () => {
  const navigate = useNavigate();
  const [presentationId, setPresentationId] = useState('');
  const [scanHistory, setScanHistory] = useState<ScanHistory[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);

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

  useEffect(() => {
    localStorage.setItem('verificationScanHistory', JSON.stringify(scanHistory));
  }, [scanHistory]);

  useEffect(() => {
    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(console.error);
      }
    };
  }, []);

  useEffect(() => {
    if (showScanner && !scannerRef.current?.isScanning) {
      const startScanner = async () => {
        try {
          await new Promise(r => setTimeout(r, 200));
          if (!document.getElementById('public-qr-reader')) return;
          if (!scannerRef.current) {
            scannerRef.current = new Html5Qrcode('public-qr-reader');
          }
          await scannerRef.current.start(
            { facingMode: 'environment' },
            { fps: 15, qrbox: { width: 300, height: 300 }, aspectRatio: 1.0 },
            (decodedText) => processQRCode(decodedText),
            () => {}
          );
          setIsInitializing(false);
        } catch (err) {
          console.error('Scanner start error:', err);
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
      const html5QrCode = new Html5Qrcode("public-qr-reader-hidden");
      const decodedText = await html5QrCode.scanFile(file, true);
      processQRCode(decodedText);
      html5QrCode.clear();
    } catch (err) {
      alert('No valid QR code found in image.');
    }
  };

  const processQRCode = (data: string) => {
    try {
      let id = data;
      if (data.includes('/verify/p/')) {
        id = data.split('/verify/p/')[1].split('?')[0].split('#')[0];
      }
      const uuidMatch = data.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
      if (uuidMatch) id = uuidMatch[0];
      if (!id || id.length < 8) return;
      addToHistory(id);
      stopScanner();
      navigate(`/verify/p/${id}`);
    } catch (err) {
      console.error('QR error:', err);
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
      addToHistory(id);
      navigate(`/verify/p/${id}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F9F5F0] via-[#F0EDE5] to-[#E8E4DB] text-[#1A2820]">

      {/* Header — Warm Light / Ethiopian Branding */}
      <header className="sticky top-0 z-50 bg-gradient-to-r from-[#1A3A2A] to-[#234A38] backdrop-blur-xl border-b border-[#D4A953]/15 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-3 group cursor-pointer"
            >
              <img
                src="/ethiologo.png"
                alt="Logo"
                className="h-10 w-10 rounded-xl object-contain shadow-sm"
              />
              <div className="text-left">
                <h1 className="text-lg font-bold text-white leading-none">National Digital Wallet</h1>
                <p className="text-xs font-semibold text-[#D4A953] uppercase tracking-wider">Verify Credentials</p>
              </div>
            </button>
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#009A44]/10 border border-[#009A44]/20">
                <ShieldCheck className="w-3.5 h-3.5 text-[#009A44]" />
                <span className="text-[10px] font-bold text-[#009A44] uppercase tracking-wider">Secured Session</span>
              </div>
              <Button variant="ghost" onClick={() => navigate('/')} className="text-white/70 hover:text-[#D4A953] hover:bg-[#D4A953]/10 h-10 w-10 rounded-lg">
                <Home className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">

          {/* Left Column */}
          <div className="lg:col-span-7 space-y-10">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#009A44]/10 border border-[#009A44]/20">
                <SearchCheck className="w-4 h-4 text-[#009A44]" />
                <span className="text-[10px] font-bold text-[#009A44] uppercase tracking-widest">Active Verification System</span>
              </div>
              <h1 className="text-4xl lg:text-6xl font-bold text-[#1A2820] tracking-tight leading-tight">
                Verify Without{' '}
                <span className="text-[#D4A953]">Boundaries.</span>
              </h1>
              <p className="text-[#4A5351] text-base lg:text-lg font-medium leading-relaxed max-w-2xl">
                The national gateway for instant cryptographic verification. No account required. No data stored. Pure institutional trust.
              </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {[
                { label: 'Latency', value: '< 200ms', icon: Activity },
                { label: 'Proof Level', value: 'ZKP / ECDSA', icon: Lock },
                { label: 'Security', value: 'HARDWARE', icon: Cpu },
              ].map((stat, idx) => (
                <div key={idx} className="p-6 bg-white border border-[#E2DDD4] rounded-2xl shadow-sm space-y-3">
                  <stat.icon className="w-5 h-5 text-[#D4A953]" />
                  <div className="space-y-0.5">
                    <p className="text-[10px] font-bold text-[#7A8580] uppercase tracking-widest">{stat.label}</p>
                    <p className="text-xl font-bold text-[#1A2820]">{stat.value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Verification Workflow */}
            <div className="space-y-4">
              <h4 className="text-[10px] font-bold text-[#7A8580] uppercase tracking-widest px-4">Verification Workflow</h4>
              <div className="grid grid-cols-1 gap-3">
                {[
                  { step: '01', title: 'Secure Link Access', desc: 'Scan a physical QR or paste a digital verification ID.' },
                  { step: '02', title: 'Proof Decryption', desc: 'The system resolves the cryptographic DID from the registry.' },
                  { step: '03', title: 'Trust Handshake', desc: 'Verification complete. Document claims are revealed securely.' },
                ].map(s => (
                  <div key={s.step} className="flex items-center gap-6 p-5 rounded-2xl bg-white border border-[#E2DDD4] hover:border-[#D4A953]/50 hover:shadow-md transition-all group">
                    <span className="text-2xl font-bold text-[#D4A953]">{s.step}</span>
                    <div>
                      <p className="text-sm font-bold text-[#1A2820]">{s.title}</p>
                      <p className="text-xs text-[#7A8580] font-medium">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Console */}
          <div className="lg:col-span-5 space-y-6">

            {/* Main Input Card */}
            <Card className="bg-white border border-[#E2DDD4] rounded-2xl shadow-md overflow-hidden">
              <CardContent className="p-8 space-y-8">
                <div className="space-y-1">
                  <h3 className="text-2xl font-bold text-[#1A2820]">Verify Credential</h3>
                  <p className="text-[#7A8580] text-sm font-medium">Initialize a verification session.</p>
                </div>

                <div className="space-y-6">
                  {showScanner ? (
                    <div className="relative group">
                      <div className="aspect-square bg-[#FAFAF7] rounded-2xl overflow-hidden border-2 border-[#D4A953] shadow-lg">
                        <div id="public-qr-reader" className="w-full h-full" />
                        {isInitializing && (
                          <div className="absolute inset-0 bg-white/90 flex flex-col items-center justify-center gap-4">
                            <Loader2 className="animate-spin text-[#D4A953]" size={32} />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-[#7A8580]">Warming Hardware...</span>
                          </div>
                        )}
                        <div className="absolute inset-0 pointer-events-none border-[30px] border-transparent">
                          <div className="w-full h-full border border-[#D4A953]/30 relative">
                            <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-[#D4A953]" />
                            <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-[#D4A953]" />
                            <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-[#D4A953]" />
                            <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-[#D4A953]" />
                            <div className="absolute top-0 left-0 right-0 h-0.5 bg-[#D4A953]/50 animate-[scan_2s_linear_infinite]" />
                          </div>
                        </div>
                      </div>
                      <Button onClick={stopScanner} variant="ghost" className="mt-4 w-full h-12 text-red-500 font-bold hover:bg-red-50 rounded-xl">
                        <X className="mr-2" size={16} /> Terminate Camera
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <div className="flex gap-4">
                        <Button
                          onClick={handleStartScanner}
                          className="flex-1 h-20 rounded-2xl bg-[#D4A953] hover:bg-[#C49A45] text-white font-bold flex-col gap-1 shadow-md"
                        >
                          <Camera size={20} />
                          <span className="text-[10px] uppercase tracking-widest">Live Scan</span>
                        </Button>
                        <label className="flex-1 cursor-pointer">
                          <div className="h-20 rounded-2xl bg-[#FAFAF7] border border-[#E2DDD4] hover:border-[#D4A953]/50 hover:bg-[#F5F0E8] transition-colors flex flex-col items-center justify-center gap-1 font-bold">
                            <Upload size={20} className="text-[#7A8580]" />
                            <span className="text-[10px] uppercase tracking-widest text-[#7A8580]">Upload Image</span>
                          </div>
                          <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                        </label>
                      </div>
                      <div className="space-y-3">
                        <Label className="text-[10px] font-bold text-[#7A8580] uppercase tracking-widest px-1">
                          Or Enter Identity String
                        </Label>
                        <div className="relative group">
                          <input
                            value={presentationId}
                            onChange={(e) => setPresentationId(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleVerify()}
                            placeholder="Paste verification link or ID"
                            className="w-full h-16 bg-[#FAFAF7] border border-[#E2DDD4] rounded-2xl px-6 font-mono text-sm text-[#1A2820] placeholder-[#B0ABA3] focus:outline-none focus:border-[#D4A953] transition-all"
                          />
                          <Button
                            onClick={handleVerify}
                            disabled={!presentationId}
                            className="absolute right-2 top-2 h-12 px-6 rounded-xl bg-[#D4A953] hover:bg-[#C49A45] text-white font-bold shadow-md disabled:opacity-40"
                          >
                            <ArrowRight size={18} />
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Hidden scanner for files */}
                <div id="public-qr-reader-hidden" className="hidden" />

                <div className="pt-6 border-t border-[#E2DDD4] flex items-center justify-between">
                  <Button
                    variant="ghost"
                    onClick={() => setShowHistory(!showHistory)}
                    className="text-[#7A8580] font-bold text-xs uppercase tracking-widest hover:text-[#D4A953]"
                  >
                    <History className="mr-2" size={14} />
                    History {scanHistory.length > 0 && `(${scanHistory.length})`}
                  </Button>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#009A44] animate-pulse" />
                    <span className="text-[10px] font-bold text-[#7A8580] uppercase tracking-widest">System Online</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Scan History */}
            {showHistory && scanHistory.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between px-2">
                  <h4 className="text-sm font-bold text-[#1A2820]">Scan History</h4>
                  <Button
                    variant="ghost"
                    onClick={() => setScanHistory([])}
                    className="h-8 text-red-500 text-[10px] font-bold uppercase tracking-widest"
                  >
                    Clear
                  </Button>
                </div>
                <div className="space-y-3">
                  {scanHistory.map(item => (
                    <div
                      key={item.id}
                      onClick={() => navigate(`/verify/p/${item.presentationId}`)}
                      className="p-5 bg-white border border-[#E2DDD4] rounded-2xl cursor-pointer hover:border-[#D4A953]/60 hover:shadow-md transition-all flex items-center justify-between group"
                    >
                      <div className="space-y-1 flex-1 min-w-0">
                        <p className="text-[10px] font-mono text-[#7A8580] truncate">{item.presentationId}</p>
                        <p className="text-[10px] font-bold text-[#D4A953] uppercase tracking-widest">
                          {new Date(item.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                      <ChevronRight className="text-[#B0ABA3] group-hover:text-[#D4A953] transition-colors" size={16} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Legal Notice */}
            <div className="p-6 bg-[#FAFAF7] border border-[#E2DDD4] rounded-2xl">
              <p className="text-xs text-[#7A8580] font-medium leading-relaxed">
                Notice: All verification events are logged for security auditing. No personal identity data is stored on our servers. This node operates in compliance with the National Data Privacy Framework.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#1A2820] text-[#8A9590] py-12 mt-16 border-t border-[#D4A953]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <div className="flex flex-col items-center space-y-4">
            <div className="h-12 w-12 rounded-xl bg-[#D4A953]/10 flex items-center justify-center shadow-md">
              <ShieldCheck className="w-6 h-6 text-[#D4A953]" />
            </div>
            <h2 className="text-xl font-bold text-[#D4A953] max-w-lg leading-tight">
              Powered by National Trust Infrastructure
            </h2>
            <p className="text-[#8A9590] max-w-md mx-auto text-sm leading-relaxed">
              Every credential verified through this platform is protected by bank-grade encryption and standardized W3C decentralized identity protocols.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6 text-[10px] font-bold text-[#7A8580] tracking-widest uppercase">
            <span>Encrypted Session</span>
            <div className="w-1 h-1 rounded-full bg-[#7A8580]" />
            <span>W3C Standard</span>
            <div className="w-1 h-1 rounded-full bg-[#7A8580]" />
            <span>National Registry</span>
          </div>
          <p className="text-xs text-[#7A8580]">
            &copy; {new Date().getFullYear()} Federal Democratic Republic of Ethiopia. All rights reserved.
          </p>
        </div>
      </footer>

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
    </div>
  );
};

export default VerifyPage;