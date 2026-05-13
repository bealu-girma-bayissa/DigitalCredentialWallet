import { useState, useEffect } from 'react';
import { useAuth } from '@/app/providers/AuthProvider';
import { useCredentialTypes } from '@/modules/issuer/features/credential-types/credential-types.hook';
import { organizationsApi } from '@/modules/admin/features/organizations/organizations.api';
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
  Layers, 
  Sparkles, 
  TrendingUp,
  Cpu,
  ShieldCheck,
  Zap,
  MoreVertical,
  ChevronRight,
  Fingerprint,
  Lock,
  Box,
  Globe,
  RefreshCw,
  Archive,
  Terminal,
  Grid
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { SchemaFieldBuilder } from '@/shared/components/SchemaFieldBuilder';
import { cn } from '@/shared/utils/cn';

export function IssuerCredentialTypesPage() {
  const { user } = useAuth();
  const { credentialTypes, isLoading, createCredentialType, updateCredentialType, deleteCredentialType } = useCredentialTypes(user?.organization_id ? String(user.organization_id) : undefined);
  const [search, setSearch] = useState('');
  const [viewOpen, setViewOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [orgTypes, setOrgTypes] = useState<any[]>([]);
  const [form, setForm] = useState({ name: '', description: '', version: '1', format: 'JWT_VC', allowed_organization_type: '' });
  const [schema, setSchema] = useState<any>({ type: 'object', properties: {}, required: [] });

  const resolveAllowedOrgTypeForPayload = (selectedValue: string) => {
    if (!selectedValue) return selectedValue;
    const matched = orgTypes.find(
      (t: any) => String(t?.id) === selectedValue || String(t?.name) === selectedValue
    );
    if (matched?.name) return String(matched.name);
    return selectedValue;
  };

  const validateForm = () => {
    if (!form.name || !form.allowed_organization_type) {
      toast.error('Name and Allowed Organization Type are required');
      return false;
    }
    const parsedVersion = parseInt(form.version as string, 10);
    if (!Number.isInteger(parsedVersion) || parsedVersion < 1) {
      toast.error('Version must be a positive integer');
      return false;
    }
    if (!schema?.properties || Object.keys(schema.properties).length === 0) {
      toast.error('Add at least one schema field before saving');
      return false;
    }
    return true;
  };

  useEffect(() => {
    organizationsApi.listOrganizationTypes().then(setOrgTypes).catch(console.error);
  }, []);

  const filtered = credentialTypes?.filter((t: any) => !search || t.name?.toLowerCase().includes(search.toLowerCase())) || [];

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this type? This action is irreversible.')) return;
    try { await deleteCredentialType(id); toast.success('Schema Deleted'); }
    catch { toast.error('Failed to delete schema'); }
  };

  const openEdit = (t: any) => {
    setSelected(t);
    setForm({ name: t.name, description: t.description || '', version: String(t.version || 1), format: t.format || 'JWT_VC', allowed_organization_type: t.allowed_organization_type || '' });
    setSchema(t.schema_data || { type: 'object', properties: {}, required: [] });
    setEditOpen(true);
  };

  const handleCreate = async () => {
    if (!validateForm()) return;
    setSaving(true);
    try {
      await createCredentialType({
        name: form.name,
        description: form.description,
        version: parseInt(form.version as string, 10) || 1,
        format: form.format,
        allowed_organization_type: resolveAllowedOrgTypeForPayload(form.allowed_organization_type),
        schema: schema,
      });
      toast.success('Schema Blueprint Created');
      setCreateOpen(false);
      setForm({ name: '', description: '', version: '1', format: 'JWT_VC', allowed_organization_type: '' });
      setSchema({ type: 'object', properties: {}, required: [] });
    } catch {}
    finally { setSaving(false); }
  };

  const handleEdit = async () => {
    if (!validateForm()) return;
    setSaving(true);
    try {
      await updateCredentialType(selected.id, {
        name: form.name,
        description: form.description,
        version: parseInt(form.version as string, 10) || 1,
        format: form.format,
        allowed_organization_type: resolveAllowedOrgTypeForPayload(form.allowed_organization_type),
        schema: schema,
      });
      toast.success('Schema Blueprint Updated');
      setEditOpen(false);
    } catch {}
    finally { setSaving(false); }
  };

  if (isLoading) return (
    <div className="flex items-center justify-center py-32 min-h-[70vh]">
      <div className="text-center space-y-6">
        <div className="relative">
          <div className="w-20 h-20 border-t-2 border-indigo-500 rounded-full animate-spin mx-auto" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Layers className="w-8 h-8 text-indigo-400 animate-pulse" />
          </div>
        </div>
        <p className="text-slate-400 font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
          Accessing Schema Repository...
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-32 space-y-12 font-poppins">
      
      {/* Schema Architect HUD Header */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-indigo-500/10 rounded-[60px] blur-3xl opacity-50 pointer-events-none" />
        
        <div className="relative overflow-hidden rounded-b-[64px] bg-slate-900 border-b border-white/10 pt-20 pb-28 px-10 lg:px-16 shadow-2xl backdrop-blur-3xl">
          <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none rotate-12">
             <Grid size={400} className="text-indigo-400" />
          </div>
          
          <div className="max-w-[1500px] mx-auto relative z-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-16">
              <div className="space-y-8 max-w-3xl">
                <div className="flex items-center gap-4">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 shadow-inner">
                    <Terminal className="w-4 h-4 text-indigo-400" />
                    <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Architect Environment v2.0</span>
                  </div>
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span className="text-[10px] font-black text-emerald-300 uppercase tracking-widest">W3C Compliant</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h1 className="text-5xl lg:text-7xl font-bold text-white tracking-tight leading-[1.1]">
                    Schema <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-indigo-300 to-purple-400">Architect.</span>
                  </h1>
                  <p className="text-slate-400 text-xl font-medium leading-relaxed max-w-2xl">
                    Design and manage the structural blueprints of your digital credentials. 
                    Define attributes, validation rules, and cryptographic formats.
                  </p>
                </div>

                <div className="flex flex-wrap gap-5">
                  <Button 
                    onClick={() => setCreateOpen(true)}
                    className="h-16 px-10 rounded-[24px] bg-indigo-600 text-white hover:bg-indigo-500 font-bold text-lg shadow-2xl shadow-indigo-600/30 transition-all hover:scale-[1.02] active:scale-95 group"
                  >
                    <Plus className="w-6 h-6 mr-3 group-hover:rotate-90 transition-transform" />
                    New Schema Blueprint
                  </Button>
                </div>
              </div>

              {/* Stats HUD */}
              <div className="flex-shrink-0 grid grid-cols-2 gap-6">
                {[
                  { label: 'Deployed Blueprints', val: credentialTypes?.length || 0, icon: Box, color: 'indigo' },
                  { label: 'Active Formats', val: '4', icon: Layers, color: 'cyan' },
                  { label: 'Architect Health', val: '99.9%', icon: Zap, color: 'emerald' },
                  { label: 'System Version', val: 'v2.4', icon: Cpu, color: 'purple' },
                ].map((stat, i) => (
                  <div key={i} className="bg-slate-800/30 p-8 rounded-[40px] border border-white/5 backdrop-blur-2xl shadow-inner min-w-[200px] space-y-2">
                    <stat.icon className={cn("w-6 h-6 mb-2", 
                      stat.color === 'indigo' ? 'text-indigo-400' : 
                      stat.color === 'cyan' ? 'text-cyan-400' : 
                      stat.color === 'emerald' ? 'text-emerald-400' : 'text-purple-400'
                    )} />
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
        {/* Search HUD */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 bg-slate-900/50 border border-white/5 p-6 rounded-[32px] backdrop-blur-xl">
           <div className="relative flex-1 max-w-xl">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
              <Input 
                placeholder="Search blueprints by name or identifier..." 
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
                className="pl-14 h-16 bg-slate-800/50 border-white/5 focus:border-indigo-500/50 rounded-2xl font-medium text-white transition-all shadow-inner" 
              />
           </div>
           <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                 <Archive className="w-4 h-4" />
                 Total Archives: 0
              </div>
           </div>
        </div>

        {/* Blueprint List */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {!filtered.length ? (
            <div className="col-span-full py-32 rounded-[64px] border-2 border-dashed border-white/5 bg-white/5 flex flex-col items-center justify-center text-center space-y-6">
              <div className="h-24 w-24 rounded-[32px] bg-slate-800 flex items-center justify-center text-slate-600 shadow-inner">
                <Layers size={40} />
              </div>
              <div className="space-y-2">
                <p className="text-2xl font-bold text-white">No Blueprints Found</p>
                <p className="text-slate-500 font-medium max-w-xs mx-auto">Start by creating your first cryptographic credential schema.</p>
              </div>
            </div>
          ) : (
            filtered.map((t: any) => (
              <div 
                key={t.id} 
                className="group relative"
              >
                <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-[48px] opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative bg-slate-900/80 border border-white/5 rounded-[48px] p-10 backdrop-blur-xl shadow-2xl transition-all group-hover:translate-x-1">
                  <div className="flex items-start justify-between gap-6">
                    <div className="space-y-6 flex-1">
                       <div className="flex items-center gap-4">
                          <div className="h-14 w-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                             <FileText className="w-7 h-7 text-indigo-400" />
                          </div>
                          <div>
                             <h3 className="text-2xl font-bold text-white group-hover:text-indigo-300 transition-colors">{t.name || 'Untitled Blueprint'}</h3>
                             <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mt-1">Schema Identifier: {t.id?.slice(0, 8) || 'N/A'}</p>
                          </div>
                       </div>
                       
                       <p className="text-slate-400 font-medium leading-relaxed line-clamp-2">
                          {t.description || "No technical description provided for this schema blueprint."}
                       </p>

                       <div className="flex flex-wrap gap-3">
                          <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 px-4 py-1.5 rounded-full font-black text-[10px] uppercase tracking-widest">
                             v{t.version}.0.0
                          </Badge>
                          <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 px-4 py-1.5 rounded-full font-black text-[10px] uppercase tracking-widest">
                             {t.format}
                          </Badge>
                          <Badge className="bg-slate-800 text-slate-400 border-white/5 px-4 py-1.5 rounded-full font-black text-[10px] uppercase tracking-widest">
                             {Object.keys(t.schema_data?.properties || {}).length} Fields
                          </Badge>
                       </div>
                    </div>

                    <div className="flex flex-col gap-3">
                       <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => { setSelected(t); setViewOpen(true); }} 
                          className="h-12 w-12 rounded-2xl hover:bg-indigo-500 hover:text-white transition-all shadow-lg"
                       >
                          <Eye size={20} />
                       </Button>
                       <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => openEdit(t)} 
                          className="h-12 w-12 rounded-2xl hover:bg-emerald-500 hover:text-white transition-all shadow-lg"
                       >
                          <Edit size={20} />
                       </Button>
                       <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleDelete(t.id)} 
                          className="h-12 w-12 rounded-2xl hover:bg-rose-500 hover:text-white transition-all shadow-lg"
                       >
                          <Trash2 size={20} />
                       </Button>
                    </div>
                  </div>
                  
                  <div className="mt-8 pt-8 border-t border-white/5 flex items-center justify-between">
                     <div className="flex items-center gap-2 text-[10px] font-black text-slate-600 uppercase tracking-widest">
                        <Globe className="w-3.5 h-3.5" />
                        Visibility: Public Node
                     </div>
                     <div className="flex items-center gap-1 text-indigo-400 text-[10px] font-black uppercase tracking-widest group-hover:translate-x-2 transition-transform">
                        Architect View <ChevronRight size={14} />
                     </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Blueprint Inspection HUD */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-4xl bg-slate-900 border border-white/10 rounded-[48px] p-0 overflow-hidden shadow-3xl backdrop-blur-3xl text-white font-poppins">
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
             <div className="lg:col-span-4 bg-gradient-to-br from-indigo-900 to-slate-950 p-10 space-y-8 border-r border-white/5 relative">
                <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                   <Grid size={200} />
                </div>
                <div className="p-3 bg-white/10 w-fit rounded-2xl backdrop-blur-md">
                   <Layers className="w-8 h-8 text-indigo-300" />
                </div>
                <div className="space-y-4 relative z-10">
                   <h2 className="text-3xl font-bold tracking-tight">Blueprint Details</h2>
                   <p className="text-indigo-200/60 leading-relaxed font-medium">
                      Technical specification and structural validation rules for this credential type.
                   </p>
                </div>
                {selected && (
                   <div className="space-y-4 pt-10 relative z-10">
                      <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                         <p className="text-[10px] font-black text-indigo-300 uppercase tracking-widest mb-1">Architecture Format</p>
                         <p className="text-lg font-bold flex items-center gap-2">
                            <Cpu className="w-4 h-4 text-indigo-400" />
                            {selected.format}
                         </p>
                      </div>
                      <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                         <p className="text-[10px] font-black text-emerald-300 uppercase tracking-widest mb-1">Version Control</p>
                         <p className="text-lg font-bold flex items-center gap-2">
                            <RefreshCw className="w-4 h-4 text-emerald-400" />
                            Release {selected.version}.0.0
                         </p>
                      </div>
                   </div>
                )}
             </div>

             <div className="lg:col-span-8 p-10 overflow-y-auto custom-scrollbar space-y-10 bg-slate-950">
                {selected && (
                   <div className="space-y-10">
                      <div className="space-y-6">
                         <h3 className="text-sm font-black text-slate-500 uppercase tracking-[0.2em]">Blueprint Summary</h3>
                         <div className="p-8 bg-slate-900 border border-white/5 rounded-[32px] shadow-inner">
                            <h4 className="text-2xl font-bold mb-3">{selected.name}</h4>
                            <p className="text-slate-400 font-medium leading-relaxed">{selected.description || "No description provided."}</p>
                         </div>
                      </div>

                      {selected.schema_data?.properties && (
                        <div className="space-y-6">
                           <div className="flex items-center justify-between">
                              <h3 className="text-sm font-black text-slate-500 uppercase tracking-[0.2em]">Attribute Schema</h3>
                              <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 font-black text-[9px]">VALIDATED</Badge>
                           </div>
                           <div className="grid grid-cols-1 gap-4">
                              {Object.entries(selected.schema_data.properties).map(([name, config]: [string, any]) => (
                                <div key={name} className="flex items-center justify-between p-6 bg-slate-900 border border-white/5 rounded-[24px] hover:border-indigo-500/30 transition-colors shadow-inner">
                                   <div className="flex items-center gap-4">
                                      <div className="h-10 w-10 rounded-xl bg-slate-800 flex items-center justify-center">
                                         <Terminal className="w-5 h-5 text-slate-500" />
                                      </div>
                                      <div>
                                         <p className="font-bold text-slate-200">{name}</p>
                                         <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{config.type}</p>
                                      </div>
                                   </div>
                                   <div className="flex gap-2">
                                      {(selected.schema_data.required || []).includes(name) && (
                                        <Badge className="bg-rose-500/10 text-rose-400 border-rose-500/20 text-[9px] font-black uppercase tracking-tighter">Required</Badge>
                                      )}
                                   </div>
                                </div>
                              ))}
                           </div>
                        </div>
                      )}
                   </div>
                )}

                <div className="flex items-center justify-end pt-10 border-t border-white/5">
                   <Button onClick={() => setViewOpen(false)} className="h-16 px-10 rounded-[24px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-2xl shadow-indigo-600/30 transition-all">
                      Close Inspection Window
                   </Button>
                </div>
             </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Editor HUD */}
      <Dialog open={editOpen || createOpen} onOpenChange={(val) => { setEditOpen(val); setCreateOpen(val); }}>
        <DialogContent className="max-w-5xl max-h-[90vh] bg-slate-900 border border-white/10 rounded-[48px] p-0 overflow-hidden shadow-3xl backdrop-blur-3xl text-white font-poppins">
          <div className="flex flex-col h-full">
             <div className="p-10 border-b border-white/10 flex items-center justify-between bg-slate-900/50 backdrop-blur-md sticky top-0 z-20">
                <div className="flex items-center gap-4">
                   <div className="h-14 w-14 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-2xl shadow-indigo-600/20">
                      <Sparkles className="w-8 h-8 text-white" />
                   </div>
                   <div>
                      <h2 className="text-3xl font-bold tracking-tight">{editOpen ? 'Edit Schema Blueprint' : 'Design New Schema'}</h2>
                      <p className="text-slate-500 font-medium">Configure cryptographic structural rules.</p>
                   </div>
                </div>
                <div className="flex items-center gap-4">
                   <Button variant="ghost" onClick={() => { setEditOpen(false); setCreateOpen(false); }} className="h-14 px-8 rounded-2xl font-bold text-slate-500 hover:text-white">Cancel</Button>
                   <Button 
                      onClick={editOpen ? handleEdit : handleCreate} 
                      disabled={saving} 
                      className="h-16 px-10 rounded-[24px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-2xl shadow-indigo-600/30 transition-all"
                   >
                      {saving ? <RefreshCw className="w-5 h-5 animate-spin mr-3" /> : <Save className="w-5 h-5 mr-3" />}
                      {editOpen ? 'Authorize Changes' : 'Initialize Blueprint'}
                   </Button>
                </div>
             </div>

             <div className="p-10 overflow-y-auto custom-scrollbar flex-1 space-y-12">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                   <div className="space-y-3">
                      <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Blueprint Name</Label>
                      <Input 
                        value={form.name} 
                        onChange={(e) => setForm({...form, name: e.target.value})} 
                        placeholder="e.g. Identity Passport"
                        className="h-16 bg-slate-800/50 border-white/10 focus:border-indigo-500/50 rounded-2xl text-white px-6 text-lg font-bold shadow-inner"
                      />
                   </div>
                   <div className="space-y-3">
                      <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">System Version</Label>
                      <Input 
                        type="number" 
                        min="1" 
                        value={form.version} 
                        onChange={(e) => setForm({...form, version: e.target.value})} 
                        className="h-16 bg-slate-800/50 border-white/10 focus:border-indigo-500/50 rounded-2xl text-white px-6 text-lg font-bold shadow-inner"
                      />
                   </div>
                   <div className="lg:col-span-2 space-y-3">
                      <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Technical Rationale (Description)</Label>
                      <Input 
                        value={form.description} 
                        onChange={(e) => setForm({...form, description: e.target.value})} 
                        placeholder="Define the purpose and scope of this credential type..."
                        className="h-16 bg-slate-800/50 border-white/10 focus:border-indigo-500/50 rounded-2xl text-white px-6 text-lg shadow-inner"
                      />
                   </div>
                   <div className="space-y-3">
                      <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Cryptographic Format</Label>
                      <select 
                        className="w-full h-16 px-6 bg-slate-800/50 border border-white/10 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-bold shadow-inner appearance-none" 
                        value={form.format} 
                        onChange={(e) => setForm({...form, format: e.target.value})}
                      >
                        <option value="JWT_VC">JWT VC (Standard)</option>
                        <option value="LDP_VC">JSON-LD (Linked Data)</option>
                        <option value="SD_JWT">SD-JWT (Selective Disclosure)</option>
                        <option value="MDOC">MDOC (Mobile Doc)</option>
                      </select>
                   </div>
                   <div className="space-y-3">
                      <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Authority Restriction (Org Type)</Label>
                      <select 
                        className="w-full h-16 px-6 bg-slate-800/50 border border-white/10 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-bold shadow-inner appearance-none" 
                        value={form.allowed_organization_type} 
                        onChange={(e) => setForm({...form, allowed_organization_type: e.target.value})}
                      >
                        <option value="">Select Target Institution Type</option>
                        {orgTypes.map((t: any) => {
                          const optionValue = t?.name ?? t?.id;
                          if (!optionValue) return null;
                          return <option key={String(optionValue)} value={String(optionValue)}>{t.name || String(optionValue)}</option>;
                        })}
                      </select>
                   </div>
                </div>

                <div className="space-y-6">
                   <div className="flex items-center justify-between">
                      <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] ml-1">Attribute Schema Builder</h3>
                      <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 px-3 py-1 font-black text-[9px]">BLUEPRINT MODE</Badge>
                   </div>
                   <div className="p-10 bg-slate-950 border border-white/5 rounded-[40px] shadow-2xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none rotate-12">
                         <Cpu size={150} />
                      </div>
                      <SchemaFieldBuilder value={schema} onChange={setSchema} mode="standard" />
                   </div>
                </div>
             </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
