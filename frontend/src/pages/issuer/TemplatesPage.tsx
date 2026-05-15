import { useState, useEffect } from 'react';
import { useAuth } from '@/app/providers/AuthProvider';
import { 
  useTemplates,
  useCreateTemplate,
  useUpdateTemplate,
  useDeactivateTemplate
} from '@/modules/issuer/features/templates/templates.hook';
import { useCredentialTypes } from '@/modules/issuer/features/credential-types/credential-types.hook';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Loader } from '@/shared/components/Loader';
import { EmptyState } from '@/shared/components/EmptyState';
import { 
  Search, 
  Eye, 
  Trash2, 
  Plus, 
  Save, 
  Edit, 
  FileText, 
  Layout, 
  Sparkles, 
  TrendingUp, 
  Power, 
  Layers, 
  ShieldCheck,
  ArrowRight,
  Settings2,
  ChevronRight,
  History,
  Copy,
  CheckCircle2,
  Cpu,
  Zap,
  Globe,
  RefreshCw,
  Fingerprint,
  Calendar,
  Lock,
  Box,
  Terminal,
  Activity,
  Database,
  ExternalLink,
  Code
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { SchemaFieldBuilder } from '@/shared/components/SchemaFieldBuilder';
import { cn } from '@/shared/utils/cn';

export function IssuerTemplatesPage() {
  const { user } = useAuth();
  const { data: templatesData, isLoading } = useTemplates();
  const { credentialTypes } = useCredentialTypes(user?.organization_id ? String(user.organization_id) : undefined);
  const createTemplateMutation = useCreateTemplate();
  const updateTemplateMutation = useUpdateTemplate();
  const deactivateTemplateMutation = useDeactivateTemplate();
  
  const templates = templatesData?.results || [];
  
  const [search, setSearch] = useState('');
  const [viewOpen, setViewOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', credential_type_id: '', version: '1.0' });
  const [schema, setSchema] = useState<any>({ type: 'object', properties: {}, required: [] });

  const filtered = templates?.filter((t: any) => !search || t.name?.toLowerCase().includes(search.toLowerCase())) || [];

  const handleToggle = async (t: any) => {
    try { 
      await deactivateTemplateMutation.mutateAsync(t.id);
      toast.success(t.is_active ? 'Protocol Blueprint Deactivated' : 'Protocol Blueprint Activated'); 
    }
    catch { toast.error('Authority status handshake failed'); }
  };

  const openEdit = (t: any) => {
    setSelected(t);
    setForm({ 
      name: t.name, 
      description: t.description || '', 
      credential_type_id: t.type_id || t.credential_type_id, 
      version: String(t.version) 
    });
    setSchema(t.schema_data || { type: 'object', properties: {}, required: [] });
    setEditOpen(true);
  };

  const handleCreate = async () => {
    if (!form.name || !form.credential_type_id) return toast.error('Blueprint name and authority link are required');
    setSaving(true);
    try {
      await createTemplateMutation.mutateAsync({
        name: form.name,
        description: form.description,
        credential_type_id: form.credential_type_id,
        schema_json: schema,
        version: parseInt(form.version) || 1
      });
      toast.success('Institutional blueprint published');
      setCreateOpen(false);
      setForm({ name: '', description: '', credential_type_id: '', version: '1.0' });
      setSchema({ type: 'object', properties: {}, required: [] });
    } catch (e: any) { 
      toast.error(e.response?.data?.detail || 'Architect engine failure'); 
    }
    finally { setSaving(false); }
  };

  const handleEdit = async () => {
    if (!form.name || !form.credential_type_id) return toast.error('Blueprint name and authority link are required');
    setSaving(true);
    try {
      await updateTemplateMutation.mutateAsync({ 
        templateId: selected.id, 
        data: {
          name: form.name,
          description: form.description,
          credential_type_id: form.credential_type_id,
          schema_json: schema,
          version: parseInt(form.version) || 1
        }
      });
      toast.success('Architecture updates synchronized');
      setEditOpen(false);
    } catch (e: any) { 
      toast.error(e.response?.data?.detail || 'Architect engine failure'); 
    }
    finally { setSaving(false); }
  };

  if (isLoading) return (
    <div className="flex items-center justify-center py-32 min-h-[70vh] bg-slate-950">
      <div className="text-center space-y-6">
        <div className="relative">
          <div className="w-20 h-20 border-t-2 border-indigo-500 rounded-full animate-spin mx-auto" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Cpu className="w-8 h-8 text-indigo-400 animate-pulse" />
          </div>
        </div>
        <p className="text-slate-400 font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
          Calibrating Architect Engine...
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-32 space-y-12 font-poppins">
      
      {/* Schema Forge Header HUD */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-indigo-500/10 rounded-[60px] blur-3xl opacity-50 transition-opacity duration-1000" />
        
        <div className="relative overflow-hidden rounded-b-[64px] bg-slate-900 border-b border-white/10 pt-20 pb-28 px-10 lg:px-16 shadow-2xl backdrop-blur-3xl">
          <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none rotate-12">
             <Layers size={400} className="text-indigo-400" />
          </div>
          
          <div className="max-w-[1500px] mx-auto relative z-10 flex flex-col xl:flex-row xl:items-end justify-between gap-16">
            <div className="space-y-10 flex-1">
              <div className="flex flex-wrap items-center gap-4">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 shadow-inner">
                  <Terminal className="w-4 h-4 text-indigo-400" />
                  <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Architect Node Active</span>
                </div>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span className="text-[10px] font-black text-emerald-300 uppercase tracking-widest">Registry Sync OK</span>
                </div>
              </div>

              <div className="space-y-6">
                <h1 className="text-5xl lg:text-8xl font-bold text-white tracking-tight leading-[1.1]">
                  Blueprint <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-indigo-200 to-purple-400">Forge.</span>
                </h1>
                <p className="text-slate-400 text-xl lg:text-2xl font-medium leading-relaxed max-w-3xl">
                  Institutional schema orchestrator. Design cryptographically secure structures 
                  for specialized credentials, professional licenses, and authority assets.
                </p>
              </div>

              <div className="flex flex-wrap gap-6 pt-4">
                <Button 
                  onClick={() => setCreateOpen(true)}
                  className="h-20 px-12 rounded-[32px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xl shadow-2xl shadow-indigo-600/30 transition-all hover:scale-[1.02] active:scale-95 group"
                >
                  <Plus className="w-7 h-7 mr-4 group-hover:rotate-90 transition-transform duration-300" />
                  New Architecture
                </Button>
              </div>
            </div>

            {/* Blueprint Metrics HUD */}
            <div className="flex-shrink-0 grid grid-cols-2 gap-6 relative hidden xl:grid">
               {[
                 { label: 'Active Blueprints', val: templates?.filter((t: any) => t.is_active).length || 0, icon: Box, color: 'indigo' },
                 { label: 'Draft Schemes', val: templates?.filter((t: any) => !t.is_active).length || 0, icon: History, color: 'amber' },
               ].map((stat, i) => (
                 <div key={i} className="bg-slate-950/40 p-10 rounded-[48px] border border-white/10 backdrop-blur-3xl shadow-inner min-w-[240px] text-center space-y-4 group/stat relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover/stat:opacity-100 transition-opacity" />
                    <stat.icon className={cn("w-10 h-10 mx-auto mb-2 transition-transform group-hover/stat:scale-110", stat.color === 'indigo' ? 'text-indigo-400' : 'text-amber-400')} />
                    <div>
                       <p className="text-4xl font-black text-white tracking-tighter">{stat.val}</p>
                       <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">{stat.label}</p>
                    </div>
                 </div>
               ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-10 lg:px-16 space-y-12">
        
        {/* Search & Intelligence HUD */}
        <div className="flex flex-col xl:flex-row items-center justify-between gap-8 bg-slate-900 border border-white/5 p-8 rounded-[48px] shadow-3xl backdrop-blur-3xl">
           <div className="relative flex-1 w-full max-w-2xl group">
              <Search className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors w-6 h-6" />
              <Input 
                placeholder="Search blueprint registry by title or authority link..." 
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
                className="pl-20 h-20 bg-slate-950 border-white/5 focus:border-indigo-500/40 rounded-[32px] text-lg font-bold text-white transition-all shadow-inner placeholder:text-slate-700" 
              />
           </div>
           <div className="flex items-center gap-8 px-4">
              <div className="text-right">
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Architectural Node</p>
                 <p className="text-sm font-bold text-white">{filtered.length} SCHEMAS</p>
              </div>
              <div className="h-10 w-px bg-white/5" />
              <div className="flex items-center gap-3">
                 <div className="h-3 w-3 rounded-full bg-emerald-500 animate-pulse" />
                 <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Global Sync Active</span>
              </div>
           </div>
        </div>

        {/* Blueprint Architecture Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
          {!filtered.length ? (
            <div className="col-span-full py-48 rounded-[64px] border-2 border-dashed border-white/5 bg-slate-900/50 flex flex-col items-center justify-center text-center space-y-8 backdrop-blur-xl">
              <div className="h-32 w-32 rounded-[48px] bg-slate-950 border border-white/5 flex items-center justify-center text-slate-700 shadow-inner group overflow-hidden relative">
                 <div className="absolute inset-0 bg-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                 <Code size={56} className="relative z-10 transition-transform group-hover:scale-110" />
              </div>
              <div className="space-y-3">
                <p className="text-4xl font-bold text-white tracking-tight">Registry Empty</p>
                <p className="text-slate-500 text-lg font-medium max-w-sm mx-auto leading-relaxed">No credential blueprints detected. Initialize your authority node by creating a new architecture.</p>
              </div>
              <Button 
                onClick={() => setCreateOpen(true)}
                className="h-16 px-10 rounded-[24px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-lg shadow-2xl shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95"
              >
                Initiate First Forge
              </Button>
            </div>
          ) : (
            filtered.map((t: any) => (
              <div 
                key={t.id} 
                className="group relative"
              >
                <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-[56px] opacity-0 group-hover:opacity-100 blur-sm transition-all duration-500" />
                <div className="relative bg-slate-900 border border-white/5 rounded-[56px] p-10 space-y-10 h-full backdrop-blur-3xl shadow-3xl transition-all group-hover:translate-y-[-12px] flex flex-col">
                   <div className="flex items-start justify-between">
                      <div className="h-20 w-20 rounded-[28px] bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 group-hover:rotate-6 transition-all shadow-xl relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-30" />
                        <Layers size={40} className="relative z-10" />
                      </div>
                      <button 
                        onClick={() => handleToggle(t)}
                        className={cn(
                          "flex items-center gap-2 px-5 py-2 rounded-full border shadow-2xl transition-all active:scale-90",
                          t.is_active ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-slate-950 text-slate-500 border-white/5"
                        )}
                      >
                        <div className={cn("h-2 w-2 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]", t.is_active ? "bg-emerald-400 animate-pulse" : "bg-slate-600")} />
                        <span className="text-[10px] font-black uppercase tracking-widest">{t.is_active ? 'ACTIVE' : 'INACTIVE'}</span>
                      </button>
                   </div>

                   <div className="space-y-4 flex-1">
                      <div className="space-y-1">
                         <h3 className="text-3xl font-bold text-white group-hover:text-indigo-300 transition-colors tracking-tight leading-tight">{t.name}</h3>
                         <div className="flex items-center gap-3">
                            <Badge className="bg-indigo-600/20 text-indigo-400 border-0 px-3 py-0.5 text-[9px] font-black tracking-widest uppercase">Rev {t.version}.0</Badge>
                            <span className="h-1 w-1 rounded-full bg-slate-700" />
                            <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Protocol ID: {t.id?.slice(0, 8) || 'N/A'}</p>
                         </div>
                      </div>
                      <p className="text-slate-400 font-medium leading-relaxed line-clamp-3 text-sm">
                         {t.description || 'Institutional-grade credential architecture defined with high-fidelity cryptographic security parameters and validation protocols.'}
                      </p>
                   </div>

                   <div className="pt-10 border-t border-white/5 flex items-center gap-4">
                      <Button 
                        variant="ghost" 
                        onClick={() => { setSelected(t); setViewOpen(true); }}
                        className="flex-1 h-16 rounded-[24px] font-bold text-slate-500 hover:bg-white/5 hover:text-white transition-all group/audit"
                      >
                        <Eye className="w-5 h-5 mr-3 transition-transform group-hover/audit:scale-110" />
                        Audit
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={() => openEdit(t)}
                        className="flex-1 h-16 rounded-[24px] font-bold border-white/10 bg-white/5 hover:bg-indigo-600 hover:text-white hover:border-indigo-400 transition-all shadow-lg group/refine"
                      >
                        <Settings2 className="w-5 h-5 mr-3 transition-transform group-hover/refine:rotate-90" />
                        Refine
                      </Button>
                   </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Blueprint Architecture HUD - CREATE */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-6xl bg-slate-900 border border-white/10 rounded-[56px] p-0 overflow-hidden shadow-3xl backdrop-blur-3xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[750px] max-h-[90vh]">
            <div className="lg:col-span-4 bg-gradient-to-br from-indigo-900/80 to-slate-950 p-12 text-white space-y-12 border-r border-white/10 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none translate-x-12 translate-y-[-24px]">
                  <Cpu size={320} />
               </div>
               
               <div className="p-5 bg-white/10 w-fit rounded-[28px] backdrop-blur-xl border border-white/10 shadow-2xl relative z-10 transition-transform hover:rotate-12">
                 <Sparkles className="w-12 h-12 text-indigo-200" />
               </div>
               
               <div className="space-y-6 relative z-10">
                 <h2 className="text-5xl font-bold tracking-tight leading-tight">Architecture <br />Forge.</h2>
                 <p className="text-indigo-100/60 leading-relaxed font-medium text-lg">
                   Orchestrate high-trust schema definitions for nationalized digital assets.
                 </p>
               </div>

               <div className="space-y-8 pt-12 relative z-10">
                 {[
                   { label: 'System Parameters', status: 'current' },
                   { label: 'Payload Architecture', status: 'pending' },
                   { label: 'Registry Synchronization', status: 'pending' }
                 ].map((step, i) => (
                   <div key={i} className={cn("flex items-center gap-5 text-sm font-bold transition-opacity", step.status === 'pending' ? 'opacity-30' : 'opacity-100')}>
                     <div className="h-10 w-10 rounded-2xl border-2 border-white/20 flex items-center justify-center text-xs font-black">{i+1}</div>
                     <span className="uppercase tracking-widest text-[10px]">{step.label}</span>
                   </div>
                 ))}
               </div>

               <div className="absolute bottom-12 left-12 right-12 p-6 rounded-3xl bg-indigo-500/10 border border-white/5 backdrop-blur-md">
                  <p className="text-[10px] font-black text-indigo-300 uppercase tracking-widest mb-2 flex items-center gap-2">
                     <Lock size={12} />
                     Forge Security
                  </p>
                  <p className="text-xs text-indigo-100/60 font-medium">All schema definitions are cryptographically hashed upon publication.</p>
               </div>
            </div>

            <div className="lg:col-span-8 p-12 overflow-y-auto custom-scrollbar space-y-12 bg-slate-950/50 backdrop-blur-3xl text-white">
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-3">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Blueprint Identification</Label>
                  <Input 
                    value={form.name} 
                    onChange={(e) => setForm({...form, name: e.target.value})} 
                    placeholder="e.g. Authorized Healthcare Provider" 
                    className="h-20 rounded-[28px] bg-slate-900 border-white/5 focus:border-indigo-500/40 text-xl font-bold px-8 shadow-inner placeholder:text-slate-800" 
                  />
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Protocol Version</Label>
                  <div className="relative group">
                     <Terminal className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-indigo-400 transition-colors w-5 h-5" />
                     <Input 
                        value={form.version} 
                        onChange={(e) => setForm({...form, version: e.target.value})} 
                        placeholder="1.0" 
                        className="h-20 pl-16 rounded-[28px] bg-slate-900 border-white/5 focus:border-indigo-500/40 text-xl font-bold px-8 shadow-inner placeholder:text-slate-800" 
                     />
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Authority Entity Link</Label>
                <div className="relative">
                   <select className="w-full h-20 px-8 border border-white/5 bg-slate-900 rounded-[28px] text-slate-200 focus:ring-2 focus:ring-indigo-500 transition-all font-bold text-xl appearance-none shadow-inner" value={form.credential_type_id} onChange={(e) => setForm({...form, credential_type_id: e.target.value})}>
                     <option value="" className="bg-slate-950">Anchor to registry type...</option>
                     {credentialTypes?.map((t: any) => <option key={t.id} value={t.id} className="bg-slate-950">{t.name}</option>)}
                   </select>
                   <div className="absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none text-slate-600">
                      <ChevronRight size={24} className="rotate-90" />
                   </div>
                </div>
              </div>

              <div className="space-y-8">
                <div className="flex items-center justify-between ml-1">
                   <div className="flex items-center gap-3">
                      <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Payload Architecture Designer</Label>
                      <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 font-black text-[9px]">JSON-SCHEMA V7</Badge>
                   </div>
                   <div className="flex items-center gap-2 text-indigo-300 text-[10px] font-black uppercase tracking-widest">
                      <Activity size={14} className="animate-pulse" />
                      Live Validator
                   </div>
                </div>
                <div className="p-10 bg-slate-900 border border-white/10 rounded-[48px] min-h-[450px] shadow-3xl relative overflow-hidden group/designer">
                   <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-50" />
                   <div className="relative z-10">
                      <SchemaFieldBuilder value={schema} onChange={setSchema} mode="standard" />
                   </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-end gap-6 pt-12 border-t border-white/5">
                <Button 
                  variant="ghost" 
                  onClick={() => setCreateOpen(false)} 
                  className="h-16 px-10 rounded-[24px] font-bold text-slate-500 hover:text-white hover:bg-white/5 transition-all w-full sm:w-auto"
                >
                  Discard Forge
                </Button>
                <Button 
                  onClick={handleCreate} 
                  disabled={saving} 
                  className="h-20 px-16 rounded-[32px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xl shadow-2xl shadow-indigo-600/40 transition-all hover:scale-[1.02] active:scale-95 group/publish"
                >
                  {saving ? <RefreshCw className="w-7 h-7 animate-spin" /> : (
                    <>
                       <Zap className="w-6 h-6 mr-4 group-hover/publish:animate-pulse" />
                       Authorize Blueprint
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Revision Hub HUD - EDIT */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-6xl bg-slate-900 border border-white/10 rounded-[56px] p-0 overflow-hidden shadow-3xl backdrop-blur-3xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[750px] max-h-[90vh]">
            <div className="lg:col-span-4 bg-gradient-to-br from-purple-900/80 to-slate-950 p-12 text-white space-y-12 border-r border-white/10 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none -rotate-12 translate-x-12">
                  <Settings2 size={320} />
               </div>
               
               <div className="p-5 bg-white/10 w-fit rounded-[28px] backdrop-blur-xl border border-white/10 shadow-2xl relative z-10 transition-transform hover:scale-110">
                 <RefreshCw className="w-12 h-12 text-purple-200" />
               </div>
               
               <div className="space-y-6 relative z-10">
                 <h2 className="text-5xl font-bold tracking-tight leading-tight">Revision <br />Command.</h2>
                 <p className="text-purple-100/60 leading-relaxed font-medium text-lg">
                   Optimizing institutional architecture. All modifications will propagate to next-gen issuance packets.
                 </p>
               </div>

               <div className="p-8 bg-purple-500/10 border border-white/5 rounded-3xl backdrop-blur-md">
                  <p className="text-[10px] font-black text-purple-300 uppercase tracking-widest mb-3 flex items-center gap-2">
                     <Activity size={12} />
                     Live Revision
                  </p>
                  <p className="text-xs text-purple-100/60 font-medium leading-relaxed">Modification of active blueprints requires authorized authority credentials.</p>
               </div>
            </div>

            <div className="lg:col-span-8 p-12 overflow-y-auto custom-scrollbar space-y-12 bg-slate-950/50 backdrop-blur-3xl text-white">
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-3">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Blueprint Refinement</Label>
                  <Input 
                    value={form.name} 
                    onChange={(e) => setForm({...form, name: e.target.value})} 
                    className="h-20 rounded-[28px] bg-slate-900 border-white/5 focus:border-purple-500/40 text-xl font-bold px-8 shadow-inner transition-all" 
                  />
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Protocol Versioning</Label>
                  <Input 
                    value={form.version} 
                    onChange={(e) => setForm({...form, version: e.target.value})} 
                    className="h-20 rounded-[28px] bg-slate-900 border-white/5 focus:border-purple-500/40 text-xl font-bold px-8 shadow-inner transition-all" 
                  />
                </div>
              </div>
              
              <div className="space-y-8">
                <div className="flex items-center justify-between ml-1">
                   <div className="flex items-center gap-3">
                      <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Payload Architecture Designer</Label>
                      <Badge className="bg-purple-500/10 text-purple-400 border-purple-500/20 font-black text-[9px]">REVISION MODE</Badge>
                   </div>
                </div>
                <div className="p-10 bg-slate-900 border border-white/10 rounded-[48px] min-h-[450px] shadow-3xl relative overflow-hidden">
                   <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-50" />
                   <div className="relative z-10">
                      <SchemaFieldBuilder value={schema} onChange={setSchema} mode="standard" />
                   </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-end gap-6 pt-12 border-t border-white/5">
                <Button 
                  variant="ghost" 
                  onClick={() => setEditOpen(false)} 
                  className="h-16 px-10 rounded-[24px] font-bold text-slate-500 hover:text-white hover:bg-white/5 transition-all w-full sm:w-auto"
                >
                  Abort Update
                </Button>
                <Button 
                  onClick={handleEdit} 
                  disabled={saving} 
                  className="h-20 px-16 rounded-[32px] bg-purple-600 hover:bg-purple-500 text-white font-bold text-xl shadow-2xl shadow-purple-600/40 transition-all hover:scale-[1.02] active:scale-95 group/auth"
                >
                  {saving ? <RefreshCw className="w-7 h-7 animate-spin" /> : (
                    <>
                       <Zap className="w-6 h-6 mr-4 group-hover/auth:animate-pulse" />
                       Authorize Updates
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
