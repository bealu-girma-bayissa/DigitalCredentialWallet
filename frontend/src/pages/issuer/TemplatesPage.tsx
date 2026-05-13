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
  Box
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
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

  const filtered = templates?.filter((t: any) => !search || t.name.toLowerCase().includes(search.toLowerCase())) || [];

  const handleToggle = async (t: any) => {
    try { 
      await deactivateTemplateMutation.mutateAsync(t.id);
      toast.success(t.is_active ? 'Template Deactivated' : 'Template Activated'); 
    }
    catch { toast.error('Status update failed'); }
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
    if (!form.name || !form.credential_type_id) return toast.error('Name and type are required');
    setSaving(true);
    try {
      await createTemplateMutation.mutateAsync({
        credential_type_id: form.credential_type_id,
        schema_json: schema,
        version: parseInt(form.version) || 1
      });
      toast.success('Template created successfully');
      setCreateOpen(false);
      setForm({ name: '', description: '', credential_type_id: '', version: '1.0' });
      setSchema({ type: 'object', properties: {}, required: [] });
    } catch (e: any) { 
      toast.error(e.response?.data?.detail || 'Failed to create template'); 
    }
    finally { setSaving(false); }
  };

  const handleEdit = async () => {
    if (!form.name || !form.credential_type_id) return toast.error('Name and type are required');
    setSaving(true);
    try {
      await updateTemplateMutation.mutateAsync({ 
        templateId: selected.id, 
        data: {
          credential_type_id: form.credential_type_id,
          schema_json: schema,
          version: parseInt(form.version) || 1
        }
      });
      toast.success('Template updated successfully');
      setEditOpen(false);
    } catch (e: any) { 
      toast.error(e.response?.data?.detail || 'Failed to update template'); 
    }
    finally { setSaving(false); }
  };

  if (isLoading) return (
    <div className="flex items-center justify-center py-32 min-h-[70vh]">
      <div className="text-center space-y-6">
        <div className="relative">
          <div className="w-20 h-20 border-t-2 border-indigo-500 rounded-full animate-spin mx-auto" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Cpu className="w-8 h-8 text-indigo-400 animate-pulse" />
          </div>
        </div>
        <p className="text-slate-400 font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
          Synchronizing Schema Registry...
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-32 space-y-12">
      {/* Ultra-Premium Hero HUD */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-indigo-500/10 rounded-[60px] blur-3xl opacity-50 pointer-events-none" />
        
        <div className="relative overflow-hidden rounded-b-[64px] bg-slate-900 border-b border-white/10 pt-20 pb-28 px-10 lg:px-16 shadow-2xl backdrop-blur-3xl">
          <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none rotate-12">
             <Layers size={400} className="text-indigo-400" />
          </div>
          
          <div className="max-w-[1500px] mx-auto relative z-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-16">
              <div className="space-y-8 max-w-3xl">
                <div className="flex items-center gap-4">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 shadow-inner">
                    <Cpu className="w-4 h-4 text-indigo-400" />
                    <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Architect Engine v3.0</span>
                  </div>
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span className="text-[10px] font-black text-emerald-300 uppercase tracking-widest">Registry Sync Active</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h1 className="text-5xl lg:text-7xl font-bold text-white tracking-tight leading-[1.1]">
                    Credential <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-indigo-300 to-purple-400">Architect.</span>
                  </h1>
                  <p className="text-slate-400 text-xl font-medium leading-relaxed max-w-2xl">
                    Design high-trust cryptographic structures for your organization's credentials. 
                    Define specialized fields, verification parameters, and presentation rules.
                  </p>
                </div>

                <div className="flex flex-wrap gap-5">
                  <Button 
                    onClick={() => setCreateOpen(true)}
                    className="h-16 px-10 rounded-[24px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-lg shadow-2xl shadow-indigo-600/20 transition-all hover:scale-[1.02] active:scale-95 group"
                  >
                    <Plus className="w-6 h-6 mr-3 group-hover:rotate-90 transition-transform duration-300" />
                    Create New Blueprint
                  </Button>
                </div>
              </div>

              {/* Stats HUD */}
              <div className="flex-shrink-0 flex flex-col md:flex-row items-center gap-6">
                {[
                  { label: 'Active Blueprints', val: templates?.filter((t: any) => t.is_active).length || 0, icon: Box, color: 'indigo' },
                  { label: 'Pending Drafts', val: templates?.filter((t: any) => !t.is_active).length || 0, icon: History, color: 'amber' },
                ].map((stat, i) => (
                  <div key={i} className="bg-slate-800/30 p-8 rounded-[40px] border border-white/5 backdrop-blur-2xl shadow-inner min-w-[220px] text-center space-y-2">
                    <stat.icon className={cn("w-8 h-8 mx-auto mb-2", stat.color === 'indigo' ? 'text-indigo-400' : 'text-amber-400')} />
                    <p className="text-3xl font-black text-white">{stat.val}</p>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-10 lg:px-16 space-y-12">
        {/* Search & Filter HUD */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 bg-slate-900/50 border border-white/5 p-6 rounded-[32px] backdrop-blur-xl">
           <div className="relative flex-1 max-w-xl">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
              <Input 
                placeholder="Search blueprint registry..." 
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
                className="pl-14 h-16 bg-slate-800/50 border-white/5 focus:border-indigo-500/50 rounded-2xl font-medium text-white transition-all shadow-inner" 
              />
           </div>
           <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                 <Settings2 className="w-4 h-4" />
                 Registry Filtering: All Assets
              </div>
           </div>
        </div>

        {/* Blueprint Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
          {!filtered.length ? (
            <div className="col-span-full py-32 rounded-[64px] border-2 border-dashed border-white/5 bg-white/5 flex flex-col items-center justify-center text-center space-y-6">
              <div className="h-24 w-24 rounded-[32px] bg-slate-800 flex items-center justify-center text-slate-600 shadow-inner">
                <Box size={40} />
              </div>
              <div className="space-y-2">
                <p className="text-2xl font-bold text-white">No Blueprints Found</p>
                <p className="text-slate-500 font-medium max-w-xs mx-auto">Initialize your schema engine by creating your first credential blueprint.</p>
              </div>
              <Button 
                onClick={() => setCreateOpen(true)}
                className="h-14 px-8 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all"
              >
                Initiate Architecture
              </Button>
            </div>
          ) : (
            filtered.map((t: any) => (
              <div 
                key={t.id} 
                className="group relative"
              >
                <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-[48px] opacity-0 group-hover:opacity-100 blur transition-all duration-500" />
                <div className="relative bg-slate-900 border border-white/10 rounded-[48px] p-10 space-y-8 h-full backdrop-blur-xl shadow-2xl transition-all group-hover:translate-y-[-8px]">
                   <div className="flex items-start justify-between">
                      <div className="h-16 w-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 group-hover:rotate-6 transition-all shadow-lg">
                        <Layers size={32} />
                      </div>
                      <div className={cn(
                        "flex items-center gap-1.5 font-black text-[10px] tracking-widest px-4 py-1.5 rounded-full border shadow-lg",
                        t.is_active ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-slate-800 text-slate-500 border-white/5"
                      )}>
                        <span className={cn("h-1.5 w-1.5 rounded-full", t.is_active ? "bg-emerald-400 animate-pulse" : "bg-slate-600")} />
                        {t.is_active ? 'LIVE' : 'DRAFT'}
                      </div>
                   </div>

                   <div className="space-y-3">
                      <h3 className="text-2xl font-bold text-white group-hover:text-indigo-300 transition-colors">{t.name}</h3>
                      <p className="text-sm text-slate-500 font-medium flex items-center gap-2">
                        <Cpu className="w-3.5 h-3.5" />
                        Version {t.version}.0 Alpha
                      </p>
                   </div>

                   <p className="text-slate-400 font-medium leading-relaxed h-12 line-clamp-2">
                      {t.description || 'Institutional-grade credential architecture defined with cryptographic security parameters.'}
                   </p>

                   <div className="pt-8 border-t border-white/5 flex items-center gap-3">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => { setSelected(t); setViewOpen(true); }}
                        className="flex-1 h-14 rounded-2xl font-bold text-slate-400 hover:bg-white/5 hover:text-white transition-all"
                      >
                        <Eye className="w-5 h-5 mr-2" />
                        Audit
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => openEdit(t)}
                        className="flex-1 h-14 rounded-2xl font-bold border-white/10 bg-white/5 hover:bg-indigo-500 hover:text-white hover:border-indigo-400 transition-all"
                      >
                        <Settings2 className="w-5 h-5 mr-2" />
                        Refine
                      </Button>
                   </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Blueprint Designer HUD - CREATE */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-6xl bg-slate-900 border border-white/10 rounded-[48px] p-0 overflow-hidden shadow-3xl backdrop-blur-3xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[700px] max-h-[90vh]">
            <div className="lg:col-span-4 bg-gradient-to-br from-indigo-900 to-slate-950 p-12 text-white space-y-10 border-r border-white/5 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none rotate-45">
                  <Cpu size={240} />
               </div>
               
               <div className="p-4 bg-white/10 w-fit rounded-3xl backdrop-blur-md shadow-2xl">
                 <Sparkles className="w-10 h-10 text-indigo-300" />
               </div>
               
               <div className="space-y-4 relative z-10">
                 <h2 className="text-4xl font-bold tracking-tight">Blueprint Designer</h2>
                 <p className="text-indigo-200/60 leading-relaxed font-medium text-lg">
                   Define the cryptographic structure and validation rules for this credential template.
                 </p>
               </div>

               <div className="space-y-6 pt-12 relative z-10">
                 {[
                   { label: 'System Metadata', status: 'current' },
                   { label: 'Schema Architecture', status: 'pending' },
                   { label: 'Registry Publication', status: 'pending' }
                 ].map((step, i) => (
                   <div key={i} className={cn("flex items-center gap-4 text-sm font-bold", step.status === 'pending' ? 'opacity-30' : 'opacity-100')}>
                     <div className="h-8 w-8 rounded-full border-2 border-white/20 flex items-center justify-center text-xs">{i+1}</div>
                     {step.label}
                   </div>
                 ))}
               </div>
            </div>

            <div className="lg:col-span-8 p-12 overflow-y-auto custom-scrollbar space-y-10 bg-slate-950 text-white">
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-3">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Blueprint Title</Label>
                  <Input 
                    value={form.name} 
                    onChange={(e) => setForm({...form, name: e.target.value})} 
                    placeholder="e.g. Senior Professional License" 
                    className="h-16 rounded-2xl bg-slate-900 border-white/5 focus:border-indigo-500/50 text-lg px-6" 
                  />
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">System Version</Label>
                  <Input 
                    value={form.version} 
                    onChange={(e) => setForm({...form, version: e.target.value})} 
                    placeholder="1.0" 
                    className="h-16 rounded-2xl bg-slate-900 border-white/5 focus:border-indigo-500/50 text-lg px-6" 
                  />
                </div>
              </div>
              
              <div className="space-y-3">
                <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Credential Authority Link</Label>
                <select className="w-full h-16 px-6 border border-white/5 bg-slate-900 rounded-2xl text-slate-200 focus:ring-2 focus:ring-indigo-500 transition-all font-medium text-lg appearance-none" value={form.credential_type_id} onChange={(e) => setForm({...form, credential_type_id: e.target.value})}>
                  <option value="">Link to Registry Type...</option>
                  {credentialTypes?.map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>

              <div className="space-y-6">
                <div className="flex items-center justify-between ml-1">
                   <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Forensic Schema Field Designer</Label>
                   <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 font-black text-[9px]">ENCRYPTED</Badge>
                </div>
                <div className="p-8 bg-slate-900/50 rounded-[40px] border border-white/5 min-h-[400px] shadow-inner">
                  <SchemaFieldBuilder value={schema} onChange={setSchema} mode="standard" />
                </div>
              </div>

              <div className="flex items-center justify-end gap-5 pt-10 border-t border-white/5">
                <Button variant="ghost" onClick={() => setCreateOpen(false)} className="h-14 px-8 rounded-2xl font-bold text-slate-500 hover:text-white">Discard</Button>
                <Button onClick={handleCreate} disabled={saving} className="h-16 px-12 rounded-[24px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-2xl shadow-indigo-600/30">
                  {saving ? <RefreshCw className="w-5 h-5 animate-spin" /> : "Publish Architecture"}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Blueprint Designer HUD - EDIT */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-6xl bg-slate-900 border border-white/10 rounded-[48px] p-0 overflow-hidden shadow-3xl backdrop-blur-3xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[700px] max-h-[90vh]">
            <div className="lg:col-span-4 bg-gradient-to-br from-purple-900 to-slate-950 p-12 text-white space-y-10 border-r border-white/5 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none -rotate-12">
                  <Settings2 size={240} />
               </div>
               
               <div className="p-4 bg-white/10 w-fit rounded-3xl backdrop-blur-md shadow-2xl">
                 <RefreshCw className="w-10 h-10 text-purple-300" />
               </div>
               
               <div className="space-y-4 relative z-10">
                 <h2 className="text-4xl font-bold tracking-tight">Revision Hub</h2>
                 <p className="text-purple-200/60 leading-relaxed font-medium text-lg">
                   Optimizing existing architecture. Updates will be propagated to future issuance cycles.
                 </p>
               </div>
            </div>

            <div className="lg:col-span-8 p-12 overflow-y-auto custom-scrollbar space-y-10 bg-slate-950 text-white">
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-3">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Blueprint Title</Label>
                  <Input 
                    value={form.name} 
                    onChange={(e) => setForm({...form, name: e.target.value})} 
                    className="h-16 rounded-2xl bg-slate-900 border-white/5 focus:border-purple-500/50 text-lg px-6" 
                  />
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">System Version</Label>
                  <Input 
                    value={form.version} 
                    onChange={(e) => setForm({...form, version: e.target.value})} 
                    className="h-16 rounded-2xl bg-slate-900 border-white/5 focus:border-purple-500/50 text-lg px-6" 
                  />
                </div>
              </div>
              
              <div className="space-y-6">
                <div className="flex items-center justify-between ml-1">
                   <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Forensic Schema Field Designer</Label>
                   <Badge className="bg-purple-500/10 text-purple-400 border-purple-500/20 font-black text-[9px]">REVISION MODE</Badge>
                </div>
                <div className="p-8 bg-slate-900/50 rounded-[40px] border border-white/5 min-h-[400px] shadow-inner">
                  <SchemaFieldBuilder value={schema} onChange={setSchema} mode="standard" />
                </div>
              </div>

              <div className="flex items-center justify-end gap-5 pt-10 border-t border-white/5">
                <Button variant="ghost" onClick={() => setEditOpen(false)} className="h-14 px-8 rounded-2xl font-bold text-slate-500 hover:text-white">Cancel</Button>
                <Button onClick={handleEdit} disabled={saving} className="h-16 px-12 rounded-[24px] bg-purple-600 hover:bg-purple-500 text-white font-bold shadow-2xl shadow-purple-600/30">
                  {saving ? <RefreshCw className="w-5 h-5 animate-spin" /> : "Authorize Updates"}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
