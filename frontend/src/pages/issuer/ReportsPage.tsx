import { 
  BarChart3, 
  TrendingUp, 
  PieChart, 
  Activity, 
  Zap, 
  ShieldCheck, 
  Globe, 
  Cpu, 
  Layers,
  Sparkles,
  ArrowUpRight,
  Database,
  Search,
  Lock,
  Terminal
} from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export function IssuerReportsPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-32 space-y-12 font-poppins">
      
      {/* Intelligence HUD Header */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-indigo-500/10 rounded-[60px] blur-3xl opacity-50 pointer-events-none" />
        
        <div className="relative overflow-hidden rounded-b-[64px] bg-slate-900 border-b border-white/10 pt-20 pb-28 px-10 lg:px-16 shadow-2xl backdrop-blur-3xl">
          <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none rotate-12">
             <BarChart3 size={400} className="text-indigo-400" />
          </div>
          
          <div className="max-w-[1500px] mx-auto relative z-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-16">
              <div className="space-y-8 max-w-3xl">
                <div className="flex items-center gap-4">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 shadow-inner">
                    <Activity className="w-4 h-4 text-indigo-400" />
                    <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Intelligence HUD v1.0</span>
                  </div>
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span className="text-[10px] font-black text-emerald-300 uppercase tracking-widest">Registry Synced</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h1 className="text-5xl lg:text-7xl font-bold text-white tracking-tight leading-[1.1]">
                    Ecosystem <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-indigo-300 to-purple-400">Intelligence.</span>
                  </h1>
                  <p className="text-slate-400 text-xl font-medium leading-relaxed max-w-2xl">
                    Real-time performance metrics and issuance velocity analytics. 
                    Monitor institutional growth and ecosystem interaction patterns.
                  </p>
                </div>
              </div>

              {/* Intelligence Stats Preview (Locked) */}
              <div className="flex-shrink-0 grid grid-cols-2 gap-4 blur-[2px] opacity-40 grayscale pointer-events-none">
                 {[
                   { label: 'Growth Velocity', val: '+24%', icon: TrendingUp, color: 'emerald' },
                   { label: 'Network Reach', val: '1.2k', icon: Globe, color: 'indigo' },
                   { label: 'System Health', val: '99.9%', icon: Activity, color: 'cyan' },
                   { label: 'Data Density', val: '4.8TB', icon: Database, color: 'purple' },
                 ].map((stat, i) => (
                   <div key={i} className="bg-slate-800/30 p-6 rounded-[32px] border border-white/5 backdrop-blur-xl shadow-inner min-w-[160px] space-y-1">
                     <stat.icon className={cn("w-5 h-5 mb-1", 
                       stat.color === 'emerald' ? 'text-emerald-400' : 
                       stat.color === 'indigo' ? 'text-indigo-400' : 
                       stat.color === 'cyan' ? 'text-cyan-400' : 'text-purple-400'
                     )} />
                     <p className="text-xl font-black text-white">{stat.val}</p>
                     <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{stat.label}</p>
                   </div>
                 ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-10 lg:px-16">
         <div className="relative overflow-hidden rounded-[64px] bg-slate-900 border border-white/5 p-20 lg:p-32 text-center space-y-12 shadow-3xl backdrop-blur-3xl">
            <div className="absolute top-0 right-0 p-24 opacity-5 pointer-events-none rotate-45">
               <Zap size={300} className="text-indigo-500" />
            </div>
            
            <div className="relative z-10 max-w-2xl mx-auto space-y-8">
               <div className="relative inline-block">
                  <div className="w-32 h-32 bg-indigo-500/10 rounded-[48px] border-2 border-dashed border-indigo-500/20 flex items-center justify-center mx-auto shadow-inner">
                     <Sparkles className="w-12 h-12 text-indigo-400 animate-pulse" />
                  </div>
                  <div className="absolute -bottom-4 -right-4 w-12 h-12 bg-indigo-600 shadow-2xl rounded-3xl flex items-center justify-center text-white">
                     <Lock className="w-6 h-6" />
                  </div>
               </div>
               
               <div className="space-y-4">
                  <h2 className="text-4xl lg:text-5xl font-bold text-white tracking-tight">Intelligence Engine Initializing</h2>
                  <p className="text-slate-500 text-lg font-medium leading-relaxed">
                    We are currently calibrating the holographic reporting engine to provide deep forensic insights 
                    into your organization's issuance lifecycle. Full telemetry access will be enabled in the next protocol update.
                  </p>
               </div>

               <div className="flex items-center justify-center gap-6 pt-8">
                  <div className="flex -space-x-3">
                     {[1, 2, 3, 4].map(i => (
                       <div key={i} className="h-10 w-10 rounded-full border-2 border-slate-900 bg-slate-800 flex items-center justify-center text-[10px] font-black text-slate-500">
                          {i}
                       </div>
                     ))}
                  </div>
                  <p className="text-xs font-black text-indigo-500 uppercase tracking-widest">Protocol 9.4 Activation Pending</p>
               </div>

               <div className="pt-10 flex flex-wrap justify-center gap-4">
                  <Button className="h-14 px-10 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all shadow-2xl shadow-indigo-600/30">
                     Notify Me on Activation
                  </Button>
                  <Button variant="outline" className="h-14 px-10 rounded-2xl border-white/10 bg-white/5 hover:bg-white/10 text-white font-bold backdrop-blur-xl">
                     Request Priority Access
                  </Button>
               </div>
            </div>

            {/* Locked Visual Previews */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-12 blur-[10px] opacity-20 pointer-events-none grayscale select-none">
               {[
                 { icon: PieChart, label: 'Asset Distribution' },
                 { icon: Layers, label: 'Template Performance' },
                 { icon: Cpu, label: 'Compute Velocity' },
               ].map((item, i) => (
                 <div key={i} className="p-12 rounded-[48px] bg-slate-950 border border-white/5 space-y-6 flex flex-col items-center">
                    <item.icon size={48} className="text-slate-600" />
                    <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                       <div className="w-1/2 h-full bg-slate-700" />
                    </div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{item.label}</p>
                 </div>
               ))}
            </div>
         </div>
      </div>
    </div>
  );
}