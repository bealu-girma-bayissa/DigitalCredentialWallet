import { useState } from 'react';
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
  CheckCircle2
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
      version: t.version 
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
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
      <Loader />
      <p className="mt-4 text-slate-500 font-medium animate-pulse">Syncing Template Registry...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24">
      {/* Premium Hero Header */}
      <div className="relative pt-12 pb-24 px-8 overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 shadow-2xl">
        {/* Decorative Elements */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-white/5 rounded-full -mr-72 -mt-72 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-500/10 rounded-full -ml-48 -mb-48 blur-3xl" />
        
        <div className="max-w-[1500px] mx-auto relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl">
                  <Layers className="w-6 h-6 text-indigo-300" />
                </div>
                <Badge className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 backdrop-blur-sm px-3 py-1 rounded-full font-bold tracking-widest text-[10px]">
                  SCHEMA ENGINE v2.4
                </Badge>
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white font-poppins tracking-tight">
                Credential Templates
              </h1>
              <p className="text-white/60 text-lg max-w-2xl font-medium leading-relaxed">
                Design the cryptographic structure of your credentials. Define fields, 
                data types, and verification rules for the national wallet.
              </p>
            </div>
            
            <div className="flex items-center gap-4">
              <Button 
                onClick={() => setCreateOpen(true)} 
                className="h-14 px-8 bg-white text-indigo-950 hover:bg-indigo-50 font-bold rounded-2xl shadow-xl hover:shadow-2xl transition-all hover:scale-105 active:scale-95"
              >
                <Plus className="w-5 h-5 mr-2" />
                New Architecture
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-8 -mt-12">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          {[
            { label: 'Architectures', value: templates?.length || 0, icon: FileText, color: 'indigo' },
            { label: 'Active Status', value: templates?.filter((t: any) => t.is_active).length || 0, icon: ShieldCheck, color: 'emerald' },
            { label: 'Legacy/Archived', value: templates?.filter((t: any) => !t.is_active).length || 0, icon: History, color: 'slate' },
            { label: 'Usage Growth', value: '+12%', icon: TrendingUp, color: 'blue' },
          ].map((stat, i) => (
            <Card key={i} className="border-0 shadow-xl shadow-slate-200/50 rounded-3xl overflow-hidden bg-white hover:scale-[1.02] transition-transform duration-300">
              <CardContent className="p-6 flex items-center gap-5">
                <div className={cn("p-4 rounded-2xl", `bg-${stat.color}-50 text-${stat.color}-600`)}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                  <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Template List Workspace */}
        <Card className="border-0 shadow-2xl shadow-slate-200/60 rounded-[40px] overflow-hidden bg-white">
          <CardHeader className="p-8 border-b border-slate-50 flex flex-row items-center justify-between flex-wrap gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <Input 
                placeholder="Filter by architecture name..." 
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
                className="pl-12 h-14 bg-slate-50 border-transparent focus:bg-white focus:ring-2 focus:ring-indigo-500 rounded-2xl font-medium" 
              />
            </div>
            <div className="flex items-center gap-2 text-slate-400 text-sm font-bold uppercase tracking-widest">
              <Settings2 className="w-4 h-4" />
              System Filter
            </div>
          </CardHeader>
          <CardContent className="p-8">
            {!filtered.length ? (
              <div className="py-24 text-center">
                <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Layout className="w-10 h-10 text-slate-200" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">No Architectures Found</h3>
                <p className="text-slate-500 max-w-xs mx-auto">Start by creating a new credential template architecture.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map((t: any) => (
                  <div 
                    key={t.id} 
                    className="group relative p-8 rounded-[32px] border border-slate-100 bg-white hover:border-indigo-200 hover:shadow-2xl transition-all duration-500"
                  >
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <div className="p-3 bg-slate-50 group-hover:bg-indigo-50 rounded-2xl transition-colors">
                          <Layout className="w-6 h-6 text-slate-400 group-hover:text-indigo-600" />
                        </div>
                        <Badge className={cn(
                          "px-3 py-1 rounded-full font-bold text-[10px] tracking-widest",
                          t.is_active ? "bg-emerald-50 text-emerald-600" : "bg-slate-50 text-slate-400"
                        )}>
                          {t.is_active ? 'LIVE' : 'DRAFT'}
                        </Badge>
                      </div>
                      
                      <div className="space-y-1">
                        <h3 className="text-xl font-bold text-slate-800 group-hover:text-indigo-900 transition-colors">{t.name}</h3>
                        <p className="text-sm text-slate-500 font-medium flex items-center gap-2">
                          <History className="w-3.5 h-3.5" />
                          Version {t.version}.0
                        </p>
                      </div>
                      
                      <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed h-10">
                        {t.description || 'No specialized architecture description provided for this template.'}
                      </p>
                      
                      <div className="pt-6 flex items-center gap-2">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => { setSelected(t); setViewOpen(true); }}
                          className="flex-1 h-12 rounded-xl font-bold text-slate-600 hover:bg-slate-50"
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => openEdit(t)}
                          className="flex-1 h-12 rounded-xl font-bold border-slate-100 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200"
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          Design
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* --- CREATE DIALOG OVERHAUL --- */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-5xl bg-white rounded-[40px] border-0 shadow-2xl p-0 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 max-h-[90vh]">
            <div className="lg:col-span-4 bg-slate-900 p-10 text-white space-y-8">
              <div className="p-3 bg-white/10 w-fit rounded-2xl">
                <Sparkles className="w-8 h-8 text-indigo-300" />
              </div>
              <div>
                <h2 className="text-3xl font-bold font-poppins mb-4">Template Architect</h2>
                <p className="text-white/60 leading-relaxed font-medium">
                  Define the fields and verification logic that will be embedded in every issued credential.
                </p>
              </div>
              <div className="space-y-4 pt-8">
                <div className="flex items-center gap-3 text-sm font-medium">
                  <div className="w-6 h-6 rounded-full border border-white/20 flex items-center justify-center text-[10px]">1</div>
                  Define Core Metadata
                </div>
                <div className="flex items-center gap-3 text-sm font-medium opacity-50">
                  <div className="w-6 h-6 rounded-full border border-white/20 flex items-center justify-center text-[10px]">2</div>
                  Architect Schema Fields
                </div>
              </div>
            </div>
            <div className="lg:col-span-8 p-10 overflow-y-auto custom-scrollbar space-y-8 bg-white">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Architecture Name</Label>
                  <Input value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} placeholder="e.g. Master Diploma" className="h-12 rounded-xl bg-slate-50 border-transparent focus:bg-white" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Base Version</Label>
                  <Input value={form.version} onChange={(e) => setForm({...form, version: e.target.value})} placeholder="1.0" className="h-12 rounded-xl bg-slate-50 border-transparent focus:bg-white" />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Credential Type Authority</Label>
                <select className="w-full h-12 px-4 border-transparent bg-slate-50 rounded-xl text-slate-800 focus:ring-2 focus:ring-indigo-500 transition-all font-medium" value={form.credential_type_id} onChange={(e) => setForm({...form, credential_type_id: e.target.value})}>
                  <option value="">Select type authority...</option>
                  {credentialTypes?.map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>

              <div className="space-y-4">
                <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Schema Field Designer</Label>
                <div className="p-6 bg-slate-50 rounded-[32px] border border-slate-100 min-h-[300px]">
                  <SchemaFieldBuilder value={schema} onChange={setSchema} mode="standard" />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
                <Button variant="ghost" onClick={() => setCreateOpen(false)} className="h-12 px-6 rounded-xl font-bold text-slate-400">Discard</Button>
                <Button onClick={handleCreate} disabled={saving} className="h-12 px-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-lg shadow-indigo-600/20">
                  {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Publish Architecture"}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* --- EDIT DIALOG (Same style as create) --- */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-5xl bg-white rounded-[40px] border-0 shadow-2xl p-0 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 max-h-[90vh]">
            <div className="lg:col-span-4 bg-indigo-950 p-10 text-white space-y-8">
              <div className="p-3 bg-white/10 w-fit rounded-2xl">
                <Settings2 className="w-8 h-8 text-indigo-300" />
              </div>
              <div>
                <h2 className="text-3xl font-bold font-poppins mb-4">Revision Engine</h2>
                <p className="text-white/60 leading-relaxed font-medium">
                  You are editing an existing architecture. Changes will affect future issuances.
                </p>
              </div>
            </div>
            <div className="lg:col-span-8 p-10 overflow-y-auto space-y-8 bg-white">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Architecture Name</Label>
                  <Input value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="h-12 rounded-xl bg-slate-50 border-transparent focus:bg-white" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Version</Label>
                  <Input value={form.version} onChange={(e) => setForm({...form, version: e.target.value})} className="h-12 rounded-xl bg-slate-50 border-transparent focus:bg-white" />
                </div>
              </div>
              
              <div className="space-y-4">
                <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Schema Field Designer</Label>
                <div className="p-6 bg-slate-50 rounded-[32px] border border-slate-100">
                  <SchemaFieldBuilder value={schema} onChange={setSchema} mode="standard" />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
                <Button variant="ghost" onClick={() => setEditOpen(false)} className="h-12 px-6 rounded-xl font-bold text-slate-400">Cancel</Button>
                <Button onClick={handleEdit} disabled={saving} className="h-12 px-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-lg shadow-indigo-600/20">
                  {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Save Changes"}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
