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
    setSchema(t.schema_json || t.schema_data || { type: 'object', properties: {}, required: [] });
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
    <div className="flex items-center justify-center py-32 min-h-[70vh] bg-[#F7F5F0]">
      <div className="text-center space-y-6">
        <div className="relative">
          <div className="w-20 h-20 border-t-2 border-[#D4A953] rounded-full animate-spin mx-auto" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Cpu className="w-8 h-8 text-[#D4A953] animate-pulse" />
          </div>
        </div>
        <p className="text-[#7A8580] font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
          Calibrating Architect Engine...
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F5F0]  pb-32 space-y-8 font-poppins">
      
      {/* Schema Forge Header HUD */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-[#D4A953]/10 via-[#D4A953]/5 to-[#D4A953]/10 rounded-2xl blur-3xl opacity-50 transition-opacity duration-1000" />
        
        <div className="relative overflow-hidden rounded-b-3xl bg-white border-b border-[#E2DDD4] pt-16 pb-20 px-8 lg:px-12 shadow-lg backdrop-blur-3xl">
          <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none rotate-12">
             <Layers size={320} className="text-[#D4A953]" />
          </div>
          
          <div className="max-w-[1500px] mx-auto relative z-10 flex flex-col xl:flex-row xl:items-end justify-between gap-12">
            <div className="space-y-6 flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#D4A953]/10 border border-[#D4A953]/20 shadow-inner">
                  <Terminal className="w-3.5 h-3.5 text-[#D4A953]" />
                  <span className="text-[10px] font-black text-[#D4A953] uppercase tracking-widest">Architect Node Active</span>
                </div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-[10px] font-black text-emerald-300 uppercase tracking-widest">Registry Sync OK</span>
                </div>
              </div>

              <div className="space-y-3">
                <h1 className="text-3xl lg:text-5xl font-bold text-[#1A2820] tracking-tight">
                  Blueprint <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#D4A953] via-[#E8C878] to-[#D4A953]">Forge.</span>
                </h1>
                <p className="text-[#7A8580] text-sm lg:text-base font-medium leading-relaxed max-w-3xl">
                  Institutional schema orchestrator. Design cryptographically secure structures 
                  for specialized credentials, professional licenses, and authority assets.
                </p>
              </div>

              <div className="flex flex-wrap gap-4 pt-2">
                <Button 
                  onClick={() => { setCreateOpen(!createOpen); setEditOpen(false); }}
                  className="h-12 px-6 rounded-xl bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold text-sm shadow-md transition-all hover:scale-[1.01] active:scale-95 group"
                >
                  <Plus className="w-4 h-4 mr-2 group-hover:rotate-90 transition-transform duration-300" />
                  {createOpen ? 'Close Editor' : 'New Architecture'}
                </Button>
              </div>
            </div>

            {/* Blueprint Metrics HUD */}
            <div className="flex-shrink-0 grid grid-cols-2 gap-4 relative hidden xl:grid">
               {[
                 { label: 'Active Blueprints', val: templates?.filter((t: any) => t.is_active).length || 0, icon: Box, color: 'indigo' },
                 { label: 'Draft Schemes', val: templates?.filter((t: any) => !t.is_active).length || 0, icon: History, color: 'amber' },
               ].map((stat, i) => (
                 <div key={i} className="bg-[#FAFAF7]/40 p-6 rounded-2xl border border-[#E2DDD4] backdrop-blur-3xl shadow-inner min-w-[180px] text-center space-y-2 group/stat relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover/stat:opacity-100 transition-opacity" />
                    <stat.icon className={cn("w-6 h-6 mx-auto mb-1 transition-transform group-hover/stat:scale-110", stat.color === 'indigo' ? 'text-[#D4A953]' : 'text-amber-400')} />
                    <div>
                       <p className="text-2xl font-black text-[#1A2820] tracking-tighter">{stat.val}</p>
                       <p className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest mt-0.5">{stat.label}</p>
                    </div>
                 </div>
               ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-8 lg:px-12 space-y-8">
        
        {/* Inline Create/Edit Form Workspace */}
        {(createOpen || editOpen) && (
          <div className="bg-white border border-[#E2DDD4] rounded-2xl shadow-lg p-6 space-y-6 animate-in slide-in-from-top-6 duration-350">
             <div className="flex items-center justify-between border-b border-[#E2DDD4] pb-4">
                <div className="flex items-center gap-3">
                   <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center shadow-md text-[#1A2820]", createOpen ? "bg-[#D4A953]" : "bg-purple-600")}>
                      {createOpen ? <Sparkles className="w-5 h-5 text-[#1A2820]" /> : <RefreshCw className="w-5 h-5 text-[#1A2820]" />}
                   </div>
                   <div>
                      <h2 className="text-xl font-bold tracking-tight text-[#1A2820]">{createOpen ? 'Design New Schema Blueprint' : 'Refine Blueprint Architecture'}</h2>
                      <p className="text-xs text-[#7A8580] font-medium">{createOpen ? 'Orchestrate high-trust schema definitions for nationalized digital assets.' : 'All modifications will propagate to next-gen issuance packets.'}</p>
                   </div>
                </div>
                <div className="flex items-center gap-3">
                   <Button variant="ghost" onClick={() => { setCreateOpen(false); setEditOpen(false); }} className="h-10 px-4 rounded-xl font-bold text-xs text-[#7A8580] hover:text-[#1A2820]">Discard</Button>
                   <Button 
                      onClick={createOpen ? handleCreate : handleEdit} 
                      disabled={saving} 
                      className={cn("h-12 px-6 rounded-xl text-[#1A2820] font-bold text-sm shadow-md transition-all", createOpen ? "bg-[#D4A953] hover:bg-[#C49A45]" : "bg-purple-600 hover:bg-purple-500")}
                   >
                      {saving ? <RefreshCw className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                      {createOpen ? 'Publish Blueprint' : 'Authorize Updates'}
                   </Button>
                </div>
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-4">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest ml-1">Blueprint Name</Label>
                      <Input 
                        value={form.name} 
                        onChange={(e) => setForm({...form, name: e.target.value})} 
                        placeholder="e.g. Authorized Healthcare Provider" 
                        className="h-12 rounded-xl bg-[#FAFAF7] border-[#E2DDD4] focus:border-[#D4A953]/40 text-base font-semibold px-4 shadow-inner" 
                      />
                   </div>
                   
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest ml-1">Protocol Version</Label>
                      <Input 
                        value={form.version} 
                        onChange={(e) => setForm({...form, version: e.target.value})} 
                        placeholder="1.0" 
                        className="h-12 rounded-xl bg-[#FAFAF7] border-[#E2DDD4] focus:border-[#D4A953]/40 text-base font-semibold px-4 shadow-inner" 
                      />
                   </div>

                   {createOpen && (
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest ml-1">Authority Entity Link</Label>
                         <select 
                            className="w-full h-12 px-4 border border-[#E2DDD4] bg-[#FAFAF7] rounded-xl focus:ring-2 focus:ring-[#D4A953] transition-all font-semibold text-base shadow-inner appearance-none" 
                            value={form.credential_type_id} 
                            onChange={(e) => setForm({...form, credential_type_id: e.target.value})}
                         >
                            <option value="">Anchor to registry type...</option>
                            {credentialTypes?.map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
                         </select>
                      </div>
                   )}
                </div>

                <div className="lg:col-span-2 space-y-4">
                   <div className="flex items-center justify-between ml-1">
                      <Label className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest">Payload Architecture Designer (JSON-Schema)</Label>
                   </div>
                   <div className="p-6 bg-[#FAFAF7] border border-[#E2DDD4] rounded-xl min-h-[300px] shadow-inner relative overflow-hidden">
                      <SchemaFieldBuilder value={schema} onChange={setSchema} mode="standard" />
                   </div>
                </div>
             </div>
          </div>
        )}

        {/* Search & Intelligence HUD */}
        <div className="flex flex-col xl:flex-row items-center justify-between gap-6 bg-white border border-[#E2DDD4] p-4 rounded-xl shadow-md backdrop-blur-3xl">
           <div className="relative flex-1 w-full max-w-2xl group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7A8580] group-focus-within:text-[#D4A953] transition-colors w-5 h-5" />
              <Input 
                placeholder="Search blueprint registry by title or authority link..." 
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
                className="pl-12 h-12 bg-[#FAFAF7] border-[#E2DDD4] focus:border-[#D4A953]/40 rounded-xl text-base font-semibold text-[#1A2820] transition-all shadow-inner placeholder:text-[#7A8580]" 
              />
           </div>
           <div className="flex items-center gap-6 px-2">
              <div className="text-right">
                 <p className="text-[9px] font-black text-[#7A8580] uppercase tracking-widest">Architectural Node</p>
                 <p className="text-xs font-bold text-[#1A2820]">{filtered.length} SCHEMAS</p>
              </div>
              <div className="h-8 w-px bg-[#F5F0E8]" />
              <div className="flex items-center gap-2">
                 <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                 <span className="text-[9px] font-black text-[#7A8580] uppercase tracking-widest">Global Sync Active</span>
              </div>
           </div>
        </div>

        {/* Blueprint Architecture Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {!filtered.length ? (
            <div className="col-span-full py-24 rounded-2xl border-2 border-dashed border-[#E2DDD4] bg-white flex flex-col items-center justify-center text-center space-y-6">
              <div className="h-20 w-20 rounded-xl bg-[#FAFAF7] border border-[#E2DDD4] flex items-center justify-center text-[#4A5351] shadow-inner group overflow-hidden relative">
                 <div className="absolute inset-0 bg-[#C49A45]/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                 <Code size={40} className="relative z-10 transition-transform group-hover:scale-110" />
              </div>
              <div className="space-y-2">
                <p className="text-2xl font-bold text-[#1A2820] tracking-tight">Registry Empty</p>
                <p className="text-[#7A8580] text-xs font-medium max-w-xs mx-auto leading-relaxed">No credential blueprints detected. Initialize your authority node by creating a new architecture.</p>
              </div>
              <Button 
                onClick={() => setCreateOpen(true)}
                className="h-12 px-6 rounded-xl bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold text-sm shadow-md transition-all hover:scale-105 active:scale-95"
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
                <div className="absolute -inset-1 bg-gradient-to-r from-[#D4A953]/10 to-[#D4A953]/10 rounded-2xl opacity-0 group-hover:opacity-100 blur-sm transition-all duration-350" />
                <div className="relative bg-white border border-[#E2DDD4] rounded-2xl p-4 space-y-4 h-full backdrop-blur-3xl shadow-md transition-all group-hover:translate-y-[-4px] flex flex-col">
                   <div className="flex items-start justify-between">
                      <div className="h-10 w-10 rounded-xl bg-[#D4A953]/10 border border-[#D4A953]/20 flex items-center justify-center text-[#D4A953] group-hover:scale-110 transition-all shadow-inner relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-30" />
                        <Layers size={20} className="relative z-10" />
                      </div>
                      <button 
                        onClick={() => handleToggle(t)}
                        className={cn(
                          "flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border shadow-sm transition-all active:scale-95",
                          t.is_active ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-[#FAFAF7] text-[#7A8580] border-[#E2DDD4]"
                        )}
                      >
                        <div className={cn("h-1 w-1 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]", t.is_active ? "bg-emerald-400 animate-pulse" : "bg-slate-600")} />
                        <span className="text-[8px] font-black uppercase tracking-widest">{t.is_active ? 'ACTIVE' : 'INACTIVE'}</span>
                      </button>
                   </div>

                   <div className="space-y-1.5 flex-1">
                      <div className="space-y-0.5">
                         <h3 className="text-base font-bold text-[#1A2820] group-hover:text-[#D4A953] transition-colors tracking-tight leading-tight">{t.name}</h3>
                         <div className="flex items-center gap-2">
                            <Badge className="bg-[#D4A953]/20 text-[#D4A953] border-0 px-2 py-0.5 text-[8px] font-black tracking-widest uppercase">Rev {t.version}.0</Badge>
                            <span className="h-1 w-1 rounded-full bg-slate-400" />
                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Protocol ID: {t.id?.slice(0, 8) || 'N/A'}</p>
                         </div>
                      </div>
                      <p className="text-[#7A8580] font-medium leading-relaxed line-clamp-2 text-[11px]">
                         {t.description || 'Institutional-grade credential architecture defined with high-fidelity cryptographic security parameters.'}
                      </p>
                   </div>

                    <div className="pt-3 border-t border-[#E2DDD4] flex items-center gap-3">
                      <Button 
                        variant="ghost" 
                        onClick={() => { setSelected(t); setViewOpen(true); }}
                        className="flex-1 h-9 rounded-xl font-bold text-xs text-[#7A8580] hover:bg-[#FAFAF7] hover:text-[#1A2820] transition-all flex items-center justify-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View
                      </Button>
                      <div className="h-4 w-px bg-gray-200" />
                      <Button 
                        variant="ghost" 
                        onClick={() => openEdit(t)}
                        className="flex-1 h-9 rounded-xl font-bold text-xs text-[#D4A953] hover:bg-[#D4A953]/10/50 hover:text-[#D4A953] transition-all flex items-center justify-center gap-1.5 group/refine"
                      >
                        <Settings2 className="w-3.5 h-3.5 transition-transform group-hover/refine:rotate-90" />
                        Refine
                      </Button>
                    </div>
                 </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ══════ VIEW DETAILS DIALOG ══════ */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-2xl bg-white border border-[#E2DDD4] rounded-2xl shadow-2xl p-6 font-poppins text-[#1A2820]">
          <DialogHeader className="border-b border-[#E2DDD4] pb-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-[#D4A953]/10 border border-[#D4A953]/20 rounded-xl flex items-center justify-center text-[#D4A953]">
                <FileText className="w-5 h-5 text-[#D4A953]" />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold text-[#1A2820] leading-tight">
                  {selected?.name || 'Blueprint Details'}
                </DialogTitle>
                <div className="flex items-center gap-2 mt-1">
                  <Badge className="bg-[#D4A953]/20 text-[#D4A953] border-0 px-2 py-0.5 text-[8px] font-black tracking-widest uppercase">
                    Rev {selected?.version}.0
                  </Badge>
                  <span className="h-1 w-1 rounded-full bg-slate-300" />
                  <span className="text-[9px] font-black text-[#7A8580] uppercase tracking-widest truncate max-w-[200px]">
                    ID: {selected?.id}
                  </span>
                </div>
              </div>
            </div>
          </DialogHeader>

          <div className="py-6 space-y-6">
            <div className="space-y-1.5">
              <span className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest">Description</span>
              <p className="text-sm font-medium leading-relaxed text-[#4A5351] bg-[#FAFAF7] border border-[#E2DDD4] rounded-xl p-4">
                {selected?.description || 'No description provided.'}
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest">Payload Fields / Claims ({selected?.fields?.length || 0})</span>
                <span className="text-[8px] font-black text-[#D4A953] bg-[#D4A953]/10 px-2.5 py-0.5 rounded-full uppercase tracking-widest">Cryptographic Claims</span>
              </div>
              
              <div className="border border-[#E2DDD4] rounded-xl overflow-hidden shadow-inner bg-[#FAFAF7]">
                <div className="max-h-[250px] overflow-y-auto custom-scrollbar">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[#E2DDD4] bg-[#F5F0E8] text-[9px] font-black text-[#7A8580] uppercase tracking-wider">
                        <th className="py-3 px-4">Field Label</th>
                        <th className="py-3 px-4">Field Name</th>
                        <th className="py-3 px-4">Type</th>
                        <th className="py-3 px-4 text-right">Requirement</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2DDD4] bg-white">
                      {(selected?.fields || []).map((field: any, idx: number) => (
                        <tr key={idx} className="hover:bg-[#D4A953]/10/20 transition-colors font-medium">
                          <td className="py-3 px-4 text-[#1A2820] font-bold">{field.label}</td>
                          <td className="py-3 px-4 font-mono text-[10px] text-[#D4A953] bg-[#D4A953]/10/30">{field.field_name}</td>
                          <td className="py-3 px-4 text-[#7A8580] capitalize">{field.field_type}</td>
                          <td className="py-3 px-4 text-right">
                            {field.is_required ? (
                              <span className="text-[9px] font-black text-rose-500 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100 uppercase tracking-widest">Required</span>
                            ) : (
                              <span className="text-[9px] font-black text-[#7A8580] bg-[#FAFAF7] px-2 py-0.5 rounded-full border border-[#E2DDD4] uppercase tracking-widest">Optional</span>
                            )}
                          </td>
                        </tr>
                      ))}
                      {(!selected?.fields || selected.fields.length === 0) && (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-[#7A8580] font-medium bg-white">
                            No cryptographic fields defined in this schema blueprint.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="border-t border-[#E2DDD4] pt-4 flex gap-3">
            <Button
              onClick={() => setViewOpen(false)}
              className="h-11 px-5 rounded-xl border border-[#E2DDD4] bg-white hover:bg-[#FAFAF7] text-[#7A8580] hover:text-[#1A2820] font-bold text-xs shadow-sm transition-all"
            >
              Close Details
            </Button>
            <Button
              onClick={() => {
                setViewOpen(false);
                openEdit(selected);
              }}
              className="h-11 px-5 rounded-xl bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold text-xs shadow-md transition-all flex items-center gap-2"
            >
              <Edit className="w-3.5 h-3.5 text-[#1A2820]" />
              <span className="text-[#1A2820]">Refine Blueprint</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
