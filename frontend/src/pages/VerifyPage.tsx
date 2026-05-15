/**
 * Verify Page - Premium Edition
 * 
 * A high-fidelity "Verification Node" for instant credential validation.
 * Features: High-Tech Scanning HUD, Cryptographic Pulse, and Diagnostic History.
 */

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { 
  CheckCircle2, 
  Lock, 
  Zap, 
  ArrowRight, 
  Home, 
  Camera, 
  Upload, 
  Clock, 
  Eye, 
  EyeOff, 
  X, 
  Loader2,
  ShieldCheck,
  SearchCheck,
  Fingerprint,
  Cpu,
  Activity,
  History,
  Trash2,
  QrCode,
  Scan,
  Smartphone,
  Shield,
  ZapOff,
  MoreVertical,
  ChevronRight
} from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import { cn } from '@/shared/utils/cn';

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
    <div className="min-h-screen bg-[#0F172A] text-slate-200 selection:bg-indigo-500/30 font-poppins">
      
      {/* Premium Header */}
      <header className="border-b border-white/5 bg-slate-900/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-[1400px] mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4 cursor-pointer group" onClick={() => navigate('/')}>
            <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/20 group-hover:scale-110 transition-transform">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold text-white block leading-none">Verify Node</span>
              <span className="text-[10px] font-black text-indigo-400 tracking-[0.2em] uppercase">Public Access Point</span>
            </div>
          </div>
          <Button variant="ghost" onClick={() => navigate('/')} className="text-slate-400 hover:text-white hover:bg-white/5 h-10 w-10 rounded-xl">
            <Home size={20} />
          </Button>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 py-20 lg:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-20">
          
          {/* Left Column: Atmospheric Intro */}
          <div className="lg:col-span-7 space-y-12">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20">
                <Scan className="w-4 h-4 text-indigo-400" />
                <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Active Verification System</span>
              </div>
              <h1 className="text-5xl lg:text-7xl font-bold text-white tracking-tight leading-[1.05]">
                Verify Without <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">Boundaries.</span>
              </h1>
              <p className="text-slate-400 text-xl font-medium leading-relaxed max-w-2xl">
                The national gateway for instant cryptographic verification. No account required. No data stored. Pure institutional trust.
              </p>
            </div>

            {/* Diagnostic Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[
                { label: 'Latency', value: '< 200ms', icon: Activity, color: 'text-emerald-400' },
                { label: 'Proof Level', value: 'ZKP / ECDSA', icon: Lock, color: 'text-indigo-400' },
                { label: 'Security', value: 'HARDWARE', icon: Cpu, color: 'text-cyan-400' },
              ].map((stat, idx) => (
                <div key={idx} className="p-6 bg-white/5 border border-white/5 rounded-[32px] space-y-3">
                  <stat.icon className={cn("w-5 h-5", stat.color)} />
                  <div className="space-y-0.5">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{stat.label}</p>
                    <p className="text-xl font-bold text-white">{stat.value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Guide Steps */}
            <div className="space-y-6">
               <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] px-4">Verification Workflow</h4>
               <div className="grid grid-cols-1 gap-4">
                  {[
                    { step: '01', title: 'Secure Link Access', desc: 'Scan a physical QR or paste a digital verification ID.' },
                    { step: '02', title: 'Proof Decryption', desc: 'The system resolves the cryptographic DID from the registry.' },
                    { step: '03', title: 'Trust Handshake', desc: 'Verification complete. Document claims are revealed securely.' },
                  ].map(s => (
                    <div key={s.step} className="flex items-center gap-6 p-6 rounded-[28px] hover:bg-white/5 transition-colors group">
                       <span className="text-2xl font-black text-slate-800 group-hover:text-indigo-500 transition-colors">{s.step}</span>
                       <div>
                          <p className="text-sm font-bold text-white">{s.title}</p>
                          <p className="text-xs text-slate-500 font-medium">{s.desc}</p>
                       </div>
                    </div>
                  ))}
               </div>
            </div>
          </div>

          {/* Right Column: Interactive Console */}
          <div className="lg:col-span-5 space-y-10">
            
            {/* Main Input Card */}
            <Card className="bg-slate-900 border border-white/5 rounded-[48px] shadow-2xl overflow-hidden relative">
               <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                 <QrCode size={120} className="text-white" />
               </div>
               <CardContent className="p-10 space-y-10">
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold text-white">Trust Terminal</h3>
                    <p className="text-slate-500 text-sm font-medium">Initialize a verification session.</p>
                  </div>

                  <div className="space-y-6">
                    {showScanner ? (
                      <div className="relative group">
                         <div className="aspect-square bg-black rounded-[40px] overflow-hidden border-2 border-indigo-500 shadow-[0_0_30px_rgba(99,102,241,0.2)]">
                            <div id="public-qr-reader" className="w-full h-full" />
                            {isInitializing && (
                              <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center gap-4">
                                 <Loader2 className="animate-spin text-indigo-400" size={32} />
                                 <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Warming Hardware...</span>
                              </div>
                            )}
                            <div className="absolute inset-0 pointer-events-none border-[30px] border-slate-900/50">
                               <div className="w-full h-full border border-indigo-500/30 relative">
                                  <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-indigo-400" />
                                  <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-indigo-400" />
                                  <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-indigo-400" />
                                  <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-indigo-400" />
                                  <div className="absolute top-0 left-0 right-0 h-0.5 bg-indigo-500/50 animate-[scan_2s_linear_infinite]" />
                               </div>
                            </div>
                         </div>
                         <Button onClick={stopScanner} variant="ghost" className="mt-4 w-full h-12 text-rose-400 font-bold hover:bg-rose-500/10">
                           <X className="mr-2" size={16} /> Terminate Camera
                         </Button>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        <div className="flex gap-4">
                           <Button onClick={handleStartScanner} className="flex-1 h-20 rounded-3xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex-col gap-1">
                              <Camera size={20} />
                              <span className="text-[10px] uppercase tracking-widest">Live Scan</span>
                           </Button>
                           <label className="flex-1 cursor-pointer">
                              <div className="h-20 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors flex flex-col items-center justify-center gap-1 font-bold">
                                 <Upload size={20} className="text-slate-400" />
                                 <span className="text-[10px] uppercase tracking-widest text-slate-400">Upload Image</span>
                              </div>
                              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                           </label>
                        </div>
                        <div className="space-y-4">
                           <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Or Enter Identity String</Label>
                           <div className="relative group">
                              <input 
                                value={presentationId}
                                onChange={(e) => setPresentationId(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleVerify()}
                                placeholder="Verification ID (UUID)"
                                className="w-full h-16 bg-white/5 border border-white/10 rounded-2xl px-6 font-mono text-sm text-white focus:outline-none focus:border-indigo-500 transition-all"
                              />
                              <Button 
                                onClick={handleVerify}
                                disabled={!presentationId}
                                className="absolute right-2 top-2 h-12 px-6 rounded-xl bg-white text-slate-900 font-bold"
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

                  <div className="pt-8 border-t border-white/5 flex items-center justify-between">
                     <Button 
                        variant="ghost" 
                        onClick={() => setShowHistory(!showHistory)}
                        className="text-slate-500 font-bold text-xs uppercase tracking-widest hover:text-white"
                      >
                       <History className="mr-2" size={14} /> 
                       History {scanHistory.length > 0 && `(${scanHistory.length})`}
                     </Button>
                     <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Node Online</span>
                     </div>
                  </div>
               </CardContent>
            </Card>

            {/* Scan History Sidebar */}
            {showHistory && scanHistory.length > 0 && (
              <div className="space-y-6">
                 <div className="flex items-center justify-between px-2">
                    <h4 className="text-sm font-bold text-white">Diagnostic History</h4>
                    <Button 
                      variant="ghost" 
                      onClick={() => setScanHistory([])}
                      className="h-8 text-rose-500 text-[10px] font-black uppercase tracking-widest"
                    >
                      Purge
                    </Button>
                 </div>
                 <div className="space-y-3">
                    {scanHistory.map(item => (
                      <div 
                        key={item.id}
                        onClick={() => navigate(`/verify/p/${item.presentationId}`)}
                        className="p-5 bg-white/5 border border-white/5 rounded-[24px] cursor-pointer hover:border-indigo-500/50 transition-all flex items-center justify-between group"
                      >
                         <div className="space-y-1 flex-1 min-w-0">
                            <p className="text-[10px] font-mono text-slate-400 truncate">{item.presentationId}</p>
                            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{new Date(item.timestamp).toLocaleTimeString()}</p>
                         </div>
                         <ChevronRight className="text-slate-600 group-hover:text-white transition-colors" size={16} />
                      </div>
                    ))}
                 </div>
              </div>
            )}

            {/* Legal Notice */}
            <div className="p-8 bg-indigo-500/5 border border-indigo-500/10 rounded-[32px]">
               <p className="text-[10px] text-slate-500 font-medium leading-relaxed">
                  Notice: All verification events are logged for security auditing. No personal identity data is stored on our servers. This node operates in full compliance with the National Data Privacy Framework.
               </p>
            </div>
          </div>
        </div>
      </main>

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
