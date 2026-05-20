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
        <p className="text-gray-500 font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
          Accessing Schema Repository...
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50  pb-32 space-y-8 font-poppins">
      
      {/* Schema Architect HUD Header */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-indigo-500/10 rounded-2xl blur-3xl opacity-50 pointer-events-none" />
        
        <div className="relative overflow-hidden rounded-b-3xl bg-white border-b border-gray-200 pt-16 pb-20 px-8 lg:px-12 shadow-lg backdrop-blur-3xl">
          <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none rotate-12">
             <Grid size={320} className="text-indigo-400" />
          </div>
          
          <div className="max-w-[1500px] mx-auto relative z-10 flex flex-col xl:flex-row xl:items-end justify-between gap-12">
            <div className="space-y-6 flex-1">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 shadow-inner">
                  <Terminal className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Architect Environment v2.0</span>
                </div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-[10px] font-black text-emerald-300 uppercase tracking-widest">W3C Compliant</span>
                </div>
              </div>

              <div className="space-y-2">
                <h1 className="text-3xl lg:text-5xl font-bold text-gray-900 tracking-tight">
                  Schema <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-indigo-400 to-purple-600">Architect.</span>
                </h1>
                <p className="text-gray-500 text-sm lg:text-base font-medium leading-relaxed max-w-2xl">
                  Design and manage the structural blueprints of your digital credentials. 
                  Define attributes, validation rules, and cryptographic formats.
                </p>
              </div>

              <div className="flex flex-wrap gap-4 pt-2">
                <Button 
                  onClick={() => { setCreateOpen(!createOpen); setEditOpen(false); }}
                  className="h-12 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-gray-900 font-bold text-sm shadow-md transition-all hover:scale-[1.01] active:scale-95 group"
                >
                  <Plus className="w-4 h-4 mr-2 group-hover:rotate-90 transition-transform duration-300" />
                  {createOpen ? 'Close Editor' : 'New Schema Blueprint'}
                </Button>
              </div>
            </div>

            {/* Stats HUD */}
            <div className="flex-shrink-0 grid grid-cols-2 gap-4 relative hidden xl:grid">
               {[
                 { label: 'Deployed Blueprints', val: credentialTypes?.length || 0, icon: Box, color: 'indigo' },
                 { label: 'Active Formats', val: '4', icon: Layers, color: 'cyan' },
               ].map((stat, i) => (
                 <div key={i} className="bg-indigo-500/5 p-6 rounded-2xl border border-gray-100 backdrop-blur-2xl shadow-inner min-w-[180px] text-center space-y-2 group/stat relative overflow-hidden">
                    <stat.icon className={cn("w-6 h-6 mx-auto mb-1 text-indigo-400")} />
                    <div>
                       <p className="text-2xl font-black text-gray-900 tracking-tighter">{stat.val}</p>
                       <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-0.5">{stat.label}</p>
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
          <div className="bg-white border border-gray-200 rounded-2xl shadow-lg p-6 space-y-6 animate-in slide-in-from-top-6 duration-350">
             <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                <div className="flex items-center gap-3">
                   <div className="h-10 w-10 rounded-xl flex items-center justify-center shadow-md bg-indigo-600 text-gray-900">
                      {createOpen ? <Sparkles className="w-5 h-5 text-gray-900" /> : <RefreshCw className="w-5 h-5 text-gray-900" />}
                   </div>
                   <div>
                      <h2 className="text-xl font-bold tracking-tight text-gray-900">{createOpen ? 'Design New Schema' : 'Edit Schema Blueprint'}</h2>
                      <p className="text-xs text-gray-400 font-medium">Configure cryptographic structural rules.</p>
                   </div>
                </div>
                <div className="flex items-center gap-3">
                   <Button variant="ghost" onClick={() => { setCreateOpen(false); setEditOpen(false); }} className="h-10 px-4 rounded-xl font-bold text-xs text-gray-400 hover:text-gray-900">Discard</Button>
                   <Button 
                      onClick={createOpen ? handleCreate : handleEdit} 
                      disabled={saving} 
                      className="h-12 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-gray-900 font-bold text-sm shadow-md transition-all"
                   >
                      {saving ? <RefreshCw className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                      {createOpen ? 'Publish Blueprint' : 'Authorize Updates'}
                   </Button>
                </div>
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-4">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Blueprint Name</Label>
                      <Input 
                        value={form.name} 
                        onChange={(e) => setForm({...form, name: e.target.value})} 
                        placeholder="e.g. Identity Passport" 
                        className="h-12 rounded-xl bg-gray-50 border-gray-200 focus:border-indigo-500/40 text-base font-semibold px-4 shadow-inner" 
                      />
                   </div>
                   
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">System Version</Label>
                      <Input 
                        type="number"
                        min="1"
                        value={form.version} 
                        onChange={(e) => setForm({...form, version: e.target.value})} 
                        className="h-12 rounded-xl bg-gray-50 border-gray-200 focus:border-indigo-500/40 text-base font-semibold px-4 shadow-inner" 
                      />
                   </div>

                   <div className="space-y-2">
                      <Label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Technical Rationale (Description)</Label>
                      <Input 
                        value={form.description} 
                        onChange={(e) => setForm({...form, description: e.target.value})} 
                        placeholder="Define the purpose of this credential type..." 
                        className="h-12 rounded-xl bg-gray-50 border-gray-200 focus:border-indigo-500/40 text-base font-semibold px-4 shadow-inner" 
                      />
                   </div>

                   <div className="space-y-2">
                      <Label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Cryptographic Format</Label>
                      <select 
                         className="w-full h-12 px-4 border border-gray-200 bg-gray-50 rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all font-semibold text-base shadow-inner appearance-none" 
                         value={form.format} 
                         onChange={(e) => setForm({...form, format: e.target.value})}
                      >
                         <option value="JWT_VC">JWT VC (Standard)</option>
                         <option value="LDP_VC">JSON-LD (Linked Data)</option>
                         <option value="SD_JWT">SD-JWT (Selective Disclosure)</option>
                         <option value="MDOC">MDOC (Mobile Doc)</option>
                      </select>
                   </div>

                   <div className="space-y-2">
                      <Label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Authority Restriction (Org Type)</Label>
                      <select 
                         className="w-full h-12 px-4 border border-gray-200 bg-gray-50 rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all font-semibold text-base shadow-inner appearance-none" 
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

                <div className="lg:col-span-2 space-y-4">
                   <div className="flex items-center justify-between ml-1">
                      <Label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Payload Architecture Designer (JSON-Schema)</Label>
                   </div>
                   <div className="p-6 bg-gray-50 border border-gray-200 rounded-xl min-h-[300px] shadow-inner relative overflow-hidden">
                      <SchemaFieldBuilder value={schema} onChange={setSchema} mode="standard" />
                   </div>
                </div>
             </div>
          </div>
        )}

        {/* Search HUD */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 bg-white border border-gray-100 p-4 rounded-xl shadow-md">
           <div className="relative flex-1 max-w-xl">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input 
                placeholder="Search blueprints by name or identifier..." 
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
                className="pl-12 h-12 bg-gray-50 border-gray-100 focus:border-indigo-500/50 rounded-xl font-medium text-gray-900 transition-all shadow-inner placeholder:text-slate-600" 
              />
           </div>
           <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                 <Archive className="w-4 h-4" />
                 Total Archives: 0
              </div>
           </div>
        </div>

        {/* Blueprint List */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {!filtered.length ? (
            <div className="col-span-full py-20 rounded-2xl border-2 border-dashed border-gray-100 bg-gray-50 flex flex-col items-center justify-center text-center space-y-4">
              <div className="h-16 w-16 rounded-xl bg-gray-200 flex items-center justify-center text-slate-600 shadow-inner">
                <Layers size={28} />
              </div>
              <div className="space-y-1">
                <p className="text-xl font-bold text-gray-900">No Blueprints Found</p>
                <p className="text-gray-400 text-xs font-medium max-w-xs mx-auto">Start by creating your first cryptographic credential schema.</p>
              </div>
            </div>
          ) : (
            filtered.map((t: any) => (
              <div 
                key={t.id} 
                className="group relative"
              >
                <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative bg-white border border-gray-100 rounded-2xl p-6 backdrop-blur-xl shadow-md transition-all group-hover:translate-x-1">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-4 flex-1">
                       <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                             <FileText className="w-5 h-5 text-indigo-400" />
                          </div>
                          <div>
                             <h3 className="text-lg font-bold text-gray-900 group-hover:text-indigo-400 transition-colors">{t.name || 'Untitled Blueprint'}</h3>
                             <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mt-0.5">Schema Identifier: {t.id?.slice(0, 8) || 'N/A'}</p>
                          </div>
                       </div>
                       
                       <p className="text-gray-500 text-xs font-medium leading-relaxed line-clamp-2">
                          {t.description || "No technical description provided for this schema blueprint."}
                       </p>

                       <div className="flex flex-wrap gap-2.5">
                          <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 px-3 py-1 rounded-full font-black text-[9px] uppercase tracking-widest">
                             v{t.version}.0.0
                          </Badge>
                          <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 px-3 py-1 rounded-full font-black text-[9px] uppercase tracking-widest">
                             {t.format}
                          </Badge>
                          <Badge className="bg-gray-200 text-gray-500 border-gray-100 px-3 py-1 rounded-full font-black text-[9px] uppercase tracking-widest">
                             {Object.keys(t.schema_data?.properties || {}).length} Fields
                          </Badge>
                       </div>
                    </div>

                    <div className="flex flex-col gap-2">
                       <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => { setSelected(t); setViewOpen(true); }} 
                          className="h-10 w-10 rounded-xl hover:bg-indigo-500 hover:text-gray-900 transition-all shadow-sm"
                       >
                          <Eye size={16} />
                       </Button>
                       <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => openEdit(t)} 
                          className="h-10 w-10 rounded-xl hover:bg-indigo-600 hover:text-gray-900 transition-all shadow-sm"
                       >
                          <Edit size={16} />
                       </Button>
                       <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleDelete(t.id)} 
                          className="h-10 w-10 rounded-xl hover:bg-rose-500 hover:text-gray-900 transition-all shadow-sm"
                       >
                          <Trash2 size={16} />
                       </Button>
                    </div>
                  </div>
                  
                  <div className="mt-6 pt-6 border-t border-gray-100 flex items-center justify-between">
                     <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-600 uppercase tracking-widest">
                        <Globe className="w-3 h-3" />
                        Visibility: Public Node
                     </div>
                     <div className="flex items-center gap-1 text-indigo-400 text-[10px] font-black uppercase tracking-widest group-hover:translate-x-1.5 transition-transform">
                        Architect View <ChevronRight size={12} />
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
        <DialogContent className="max-w-4xl bg-white border border-gray-200 rounded-2xl p-0 overflow-hidden shadow-2xl backdrop-blur-3xl text-gray-900 font-poppins">
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[500px]">
             <div className="lg:col-span-4 bg-gradient-to-br from-indigo-900 to-slate-950 p-6 space-y-6 border-r border-gray-100 relative">
                <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
                   <Grid size={150} />
                </div>
                <div className="p-2.5 bg-white/10 w-fit rounded-xl backdrop-blur-md">
                   <Layers className="w-6 h-6 text-indigo-300" />
                </div>
                <div className="space-y-2 relative z-10">
                   <h2 className="text-xl font-bold tracking-tight">Blueprint Details</h2>
                   <p className="text-indigo-200/60 leading-relaxed text-xs font-medium">
                      Technical specification and structural validation rules for this credential type.
                   </p>
                </div>
                {selected && (
                   <div className="space-y-3 pt-6 relative z-10">
                      <div className="p-3.5 bg-gray-50/10 rounded-xl border border-white/5">
                         <p className="text-[9px] font-black text-indigo-300 uppercase tracking-widest mb-0.5">Architecture Format</p>
                         <p className="text-base font-bold flex items-center gap-1.5 text-white">
                            <Cpu className="w-4 h-4 text-indigo-400" />
                            {selected.format}
                         </p>
                      </div>
                      <div className="p-3.5 bg-gray-50/10 rounded-xl border border-white/5">
                         <p className="text-[9px] font-black text-emerald-300 uppercase tracking-widest mb-0.5">Version Control</p>
                         <p className="text-base font-bold flex items-center gap-1.5 text-white">
                            <RefreshCw className="w-4 h-4 text-emerald-400" />
                            Release {selected.version}.0.0
                         </p>
                      </div>
                   </div>
                )}
             </div>

             <div className="lg:col-span-8 p-6 overflow-y-auto custom-scrollbar space-y-6 bg-gray-50">
                {selected && (
                   <div className="space-y-6">
                      <div className="space-y-4">
                         <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em]">Blueprint Summary</h3>
                         <div className="p-5 bg-white border border-gray-100 rounded-xl shadow-inner">
                            <h4 className="text-lg font-bold mb-1.5">{selected.name}</h4>
                            <p className="text-gray-500 text-sm font-medium leading-relaxed">{selected.description || "No description provided."}</p>
                         </div>
                      </div>

                      {selected.schema_data?.properties && (
                        <div className="space-y-4">
                           <div className="flex items-center justify-between">
                              <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em]">Attribute Schema</h3>
                              <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 font-black text-[9px] px-2 py-0.5 rounded-full">VALIDATED</Badge>
                           </div>
                           <div className="grid grid-cols-1 gap-3">
                              {Object.entries(selected.schema_data.properties).map(([name, config]: [string, any]) => (
                                <div key={name} className="flex items-center justify-between p-4 bg-white border border-gray-100 rounded-xl hover:border-indigo-500/30 transition-colors shadow-inner">
                                   <div className="flex items-center gap-3">
                                      <div className="h-8 w-8 rounded-lg bg-gray-100 flex items-center justify-center">
                                         <Terminal className="w-4 h-4 text-gray-400" />
                                      </div>
                                      <div>
                                         <p className="font-bold text-sm">{name}</p>
                                         <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest">{config.type}</p>
                                      </div>
                                   </div>
                                   <div className="flex gap-2">
                                      {(selected.schema_data.required || []).includes(name) && (
                                        <Badge className="bg-rose-500/10 text-rose-400 border-rose-500/20 text-[9px] font-black uppercase tracking-tighter px-2 py-0.5 rounded-full">Required</Badge>
                                      )}
                                   </div>
                                </div>
                              ))}
                           </div>
                        </div>
                      )}
                   </div>
                )}

                <div className="flex items-center justify-end pt-6 border-t border-gray-100">
                   <Button onClick={() => setViewOpen(false)} className="h-12 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-gray-900 font-bold shadow-md transition-all text-sm">
                      Close Inspection Window
                   </Button>
                </div>
             </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
