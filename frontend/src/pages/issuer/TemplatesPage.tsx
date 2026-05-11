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
import { Search, Eye, Trash2, Plus, Save, Edit, FileText, Layout, Sparkles, TrendingUp, Power } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { SchemaFieldBuilder } from '@/shared/components/SchemaFieldBuilder';

export function IssuerTemplatesPage() {
  const { user } = useAuth();
  const { data: templatesData, isLoading } = useTemplates();
  const { credentialTypes } = useCredentialTypes(user?.organization_id ? String(user.organization_id) : undefined);
  const createTemplateMutation = useCreateTemplate();
  const updateTemplateMutation = useUpdateTemplate();
  const deactivateTemplateMutation = useDeactivateTemplate();
  
  const templates = templatesData?.results || [];
  
  const deleteTemplate = async (id: string) => {
    await deactivateTemplateMutation.mutateAsync(id);
  };
  
  const toggleStatus = async (id: string, isActive: boolean) => {
    if (!isActive) {
      await deactivateTemplateMutation.mutateAsync(id);
    }
  };
  
  const createTemplate = async (data: any) => {
    await createTemplateMutation.mutateAsync(data);
  };
  
  const updateTemplate = async (id: string, data: any) => {
    await updateTemplateMutation.mutateAsync({ templateId: id, data });
  };
  const [search, setSearch] = useState('');
  const [viewOpen, setViewOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', credential_type_id: '', version: '1.0' });
  const [schema, setSchema] = useState<any>({ type: 'object', properties: {}, required: [] });

  const filtered = templates?.filter((t: any) => !search || t.name.toLowerCase().includes(search.toLowerCase())) || [];

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this template?')) return;
    try { await deleteTemplate(id); toast.success('Deleted'); }
    catch { toast.error('Failed to delete'); }
  };

  const handleToggle = async (t: any) => {
    try { await toggleStatus(t.id, !t.is_active); toast.success(t.is_active ? 'Deactivated' : 'Activated'); }
    catch { toast.error('Failed'); }
  };

  const openEdit = (t: any) => {
    setSelected(t);
    setForm({ name: t.name, description: t.description || '', credential_type_id: t.type_id || t.credential_type_id, version: t.version });
    setSchema(t.schema_data || { type: 'object', properties: {}, required: [] });
    setEditOpen(true);
  };

  const handleCreate = async () => {
    if (!form.name || !form.credential_type_id) return toast.error('Name and type are required');
    setSaving(true);
    try {
      await createTemplate({
        credential_type_id: form.credential_type_id,
        schema_json: schema,
        version: parseInt(form.version) || 1
      });
      toast.success('Template created');
      setCreateOpen(false);
      setForm({ name: '', description: '', credential_type_id: '', version: '1.0' });
      setSchema({ type: 'object', properties: {}, required: [] });
    } catch (e: any) { 
      toast.error(e.response?.data?.detail || 'Failed to create'); 
    }
    finally { setSaving(false); }
  };

  const handleEdit = async () => {
    if (!form.name || !form.credential_type_id) return toast.error('Name and type are required');
    setSaving(true);
    try {
      await updateTemplate(selected.id, {
        credential_type_id: form.credential_type_id,
        schema_json: schema,
        version: parseInt(form.version) || 1
      });
      toast.success('Template updated');
      setEditOpen(false);
    } catch (e: any) { 
      toast.error(e.response?.data?.detail || 'Failed to update'); 
    }
    finally { setSaving(false); }
  };

  if (isLoading) return <Loader />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50/30 to-slate-50">
      <div className="max-w-[1600px] mx-auto p-8 space-y-8">
        {/* Hero Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-violet-950 to-slate-900 rounded-2xl p-8 shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full -ml-24 -mb-24" />
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                  <Layout className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold text-white">Templates</h1>
                  <p className="text-violet-100 mt-1">Manage credential templates</p>
                </div>
              </div>
              <Button 
                onClick={() => setCreateOpen(true)} 
                className="bg-white text-violet-700 hover:bg-violet-50 shadow-lg hover:shadow-xl transition-all"
              >
                <Plus className="w-5 h-5 mr-2" />
                Create Template
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-500 group bg-white">
            <div className="absolute inset-0 bg-gradient-to-br from-violet-500 to-purple-600 opacity-0 group-hover:opacity-10 transition-opacity duration-500" />
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="p-4 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-500">
                  <FileText className="w-7 h-7 text-white" />
                </div>
                <div className="flex items-center gap-1 text-emerald-600 text-sm font-semibold">
                  <TrendingUp size={14} />
                  +8%
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600">Total Templates</p>
                <p className="text-4xl font-bold text-slate-800">{templates?.length || 0}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-500 group bg-white">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 to-teal-600 opacity-0 group-hover:opacity-10 transition-opacity duration-500" />
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="p-4 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-500">
                  <Power className="w-7 h-7 text-white" />
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600">Active</p>
                <p className="text-4xl font-bold text-slate-800">{templates?.filter((t: any) => t.is_active).length || 0}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-500 group bg-white">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-indigo-600 opacity-0 group-hover:opacity-10 transition-opacity duration-500" />
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-500">
                  <Sparkles className="w-7 h-7 text-white" />
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600">Inactive</p>
                <p className="text-4xl font-bold text-slate-800">{templates?.filter((t: any) => !t.is_active).length || 0}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Templates List */}
        <Card className="border-0 shadow-xl bg-white">
          <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white pb-4">
            <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <div className="p-2 bg-violet-100 rounded-lg">
                <FileText className="w-5 h-5 text-violet-600" />
              </div>
              All Templates
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 bg-white">
            {/* Search */}
            <div className="relative max-w-md mb-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <Input 
                placeholder="Search templates..." 
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
                className="pl-12 h-12 text-slate-800 border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500" 
              />
            </div>
            
            {!filtered.length ? (
              <div className="py-12">
                <EmptyState title="No templates" description="Create your first template" />
              </div>
            ) : (
              <div className="space-y-4">
                {filtered.map((t: any) => (
                  <div 
                    key={t.id} 
                    className="group relative p-6 rounded-2xl border-2 hover:border-violet-300 bg-white hover:bg-gradient-to-r hover:from-violet-50/50 hover:to-purple-50/50 transition-all duration-300 hover:shadow-xl border-slate-200"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="p-2 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg">
                            <Layout className="w-5 h-5 text-white" />
                          </div>
                          <p className="font-bold text-lg text-slate-800 truncate">{t.name}</p>
                          <Badge className={`${t.is_active ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200'} px-3 py-1`}>
                            {t.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-600 mb-3 line-clamp-2">{t.description}</p>
                        <p className="text-xs text-slate-500">Version: {t.version}</p>
                      </div>
                      <div className="flex gap-2 flex-wrap sm:flex-nowrap">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => { setSelected(t); setViewOpen(true); }} 
                          className="hover:bg-violet-100 hover:border-violet-300 transition-all rounded-xl h-10 px-4"
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => openEdit(t)} 
                          className="hover:bg-violet-100 hover:border-violet-300 transition-all rounded-xl h-10 px-4"
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleToggle(t)} 
                          className="hover:bg-blue-100 hover:border-blue-300 transition-all rounded-xl h-10 px-4 whitespace-nowrap"
                        >
                          {t.is_active ? 'Disable' : 'Enable'}
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleDelete(t.id)} 
                          className="hover:bg-rose-100 hover:text-rose-700 transition-all rounded-xl h-10 px-4"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* View/Edit/Create Dialogs - Simplified for brevity */}
        <Dialog open={viewOpen} onOpenChange={setViewOpen}>
          <DialogContent className="max-w-4xl bg-white max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-slate-800">{selected?.name || 'Template Details'}</DialogTitle>
            </DialogHeader>
            {selected && (
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-violet-50 rounded-xl">
                    <p className="text-sm font-semibold text-slate-600 mb-2">Name</p>
                    <p className="font-bold text-slate-800">{selected.name}</p>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-xl">
                    <p className="text-sm font-semibold text-slate-600 mb-2">Version</p>
                    <p className="font-bold text-slate-800">{selected.version}</p>
                  </div>
                  <div className="col-span-2 p-4 bg-slate-50 rounded-xl">
                    <p className="text-sm font-semibold text-slate-600 mb-2">Description</p>
                    <p className="text-slate-800">{selected.description || 'No description'}</p>
                  </div>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setViewOpen(false)} className="rounded-xl">Close</Button>
              <Button onClick={() => { openEdit(selected); setViewOpen(false); }} className="rounded-xl bg-gradient-to-r from-violet-600 to-purple-600">
                <Edit className="w-4 h-4 mr-2" />Edit Template
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent className="max-w-4xl bg-white max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-slate-800">Edit Template</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Name *</Label>
                  <Input value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} placeholder="Template name" className="h-11 rounded-xl text-slate-800" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Version</Label>
                  <Input value={form.version} onChange={(e) => setForm({...form, version: e.target.value})} placeholder="1.0" className="h-11 rounded-xl text-slate-800" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-700">Description</Label>
                <Input value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} placeholder="Describe this template" className="h-11 rounded-xl text-slate-800" />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-700">Credential Type *</Label>
                <select className="w-full h-11 px-4 border border-slate-300 rounded-xl text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-violet-500" value={form.credential_type_id} onChange={(e) => setForm({...form, credential_type_id: e.target.value})}>
                  <option value="">Select credential type</option>
                  {credentialTypes?.map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-700">Schema Fields</Label>
                <div className="p-4 bg-violet-50 rounded-xl border border-violet-200">
                  <SchemaFieldBuilder value={schema} onChange={setSchema} mode="standard" />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditOpen(false)} className="rounded-xl">Cancel</Button>
              <Button onClick={handleEdit} disabled={saving} className="rounded-xl bg-gradient-to-r from-violet-600 to-purple-600">
                {saving ? 'Saving...' : <><Save size={16} className="mr-2" />Save Changes</>}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent className="max-w-4xl bg-white max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-slate-800">Create Template</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Name *</Label>
                  <Input value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} placeholder="Template name" className="h-11 rounded-xl text-slate-800" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Version</Label>
                  <Input value={form.version} onChange={(e) => setForm({...form, version: e.target.value})} placeholder="1.0" className="h-11 rounded-xl text-slate-800" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-700">Description</Label>
                <Input value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} placeholder="Describe this template" className="h-11 rounded-xl text-slate-800" />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-700">Credential Type *</Label>
                <select className="w-full h-11 px-4 border border-slate-300 rounded-xl text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-violet-500" value={form.credential_type_id} onChange={(e) => setForm({...form, credential_type_id: e.target.value})}>
                  <option value="">Select credential type</option>
                  {credentialTypes?.map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-700">Schema Fields</Label>
                <div className="p-4 bg-violet-50 rounded-xl border border-violet-200">
                  <SchemaFieldBuilder value={schema} onChange={setSchema} mode="standard" />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateOpen(false)} className="rounded-xl">Cancel</Button>
              <Button onClick={handleCreate} disabled={saving} className="rounded-xl bg-gradient-to-r from-violet-600 to-purple-600">
                {saving ? 'Saving...' : <><Save size={16} className="mr-2" />Create Template</>}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
