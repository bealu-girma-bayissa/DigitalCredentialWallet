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
import { Search, Eye, Trash2, Plus, Save, Edit, FileText, Layers, Sparkles, TrendingUp } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { SchemaFieldBuilder } from '@/shared/components/SchemaFieldBuilder';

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
    if (form.allowed_organization_type === 'undefined' || form.allowed_organization_type === 'null') {
      toast.error('Please choose a valid organization type');
      return false;
    }
    return true;
  };

  useEffect(() => {
    organizationsApi.listOrganizationTypes().then(setOrgTypes).catch(console.error);
  }, []);

  const filtered = credentialTypes?.filter((t: any) => !search || t.name.toLowerCase().includes(search.toLowerCase())) || [];

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this type?')) return;
    try { await deleteCredentialType(id); toast.success('Deleted'); }
    catch { toast.error('Failed to delete'); }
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
      toast.success('Type created');
      setCreateOpen(false);
      setForm({ name: '', description: '', version: '1', format: 'JWT_VC', allowed_organization_type: '' });
      setSchema({ type: 'object', properties: {}, required: [] });
    } catch {
      // The hook already formats and shows backend field-level errors.
    }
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
      toast.success('Type updated');
      setEditOpen(false);
    } catch {
      // The hook already formats and shows backend field-level errors.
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
                  <Layers className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold text-white">Credential Types</h1>
                  <p className="text-violet-100 mt-1">Define and manage credential categories</p>
                </div>
              </div>
              <Button 
                onClick={() => setCreateOpen(true)} 
                className="bg-white text-violet-700 hover:bg-violet-50 shadow-lg hover:shadow-xl transition-all"
              >
                <Plus className="w-5 h-5 mr-2" />
                Create Type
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
                  +5%
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600">Total Types</p>
                <p className="text-4xl font-bold text-slate-800">{credentialTypes?.length || 0}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-500 group bg-white">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 to-teal-600 opacity-0 group-hover:opacity-10 transition-opacity duration-500" />
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="p-4 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-500">
                  <Sparkles className="w-7 h-7 text-white" />
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600">Active Schemas</p>
                <p className="text-4xl font-bold text-slate-800">{credentialTypes?.length || 0}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-500 group bg-white">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-indigo-600 opacity-0 group-hover:opacity-10 transition-opacity duration-500" />
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-500">
                  <Layers className="w-7 h-7 text-white" />
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600">Formats</p>
                <p className="text-4xl font-bold text-slate-800">4</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search & Types List */}
        <Card className="border-0 shadow-xl bg-white">
          <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white pb-4">
            <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <div className="p-2 bg-violet-100 rounded-lg">
                <FileText className="w-5 h-5 text-violet-600" />
              </div>
              All Credential Types
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 bg-white">
            {/* Search */}
            <div className="relative max-w-md mb-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <Input 
                placeholder="Search types..." 
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
                className="pl-12 h-12 text-slate-800 border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500" 
              />
            </div>
            
            {!filtered.length ? (
              <div className="py-12">
                <EmptyState title="No types" description="Create your first credential type" />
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
                            <FileText className="w-5 h-5 text-white" />
                          </div>
                          <p className="font-bold text-lg text-slate-800 truncate">{t.name}</p>
                        </div>
                        <p className="text-sm text-slate-600 mb-3 line-clamp-2">{t.description}</p>
                        <div className="flex gap-2 flex-wrap">
                          <Badge className="bg-violet-100 text-violet-700 border-violet-200 px-3 py-1">
                            Version {t.version}
                          </Badge>
                          <Badge className="bg-blue-100 text-blue-700 border-blue-200 px-3 py-1">
                            {t.format}
                          </Badge>
                        </div>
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

        {/* View Dialog */}
        <Dialog open={viewOpen} onOpenChange={setViewOpen}>
          <DialogContent className="max-w-3xl bg-white">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-slate-800">Type Details</DialogTitle>
            </DialogHeader>
            {selected && (
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-gradient-to-br from-violet-50 to-purple-50 rounded-xl border border-violet-100">
                    <p className="text-sm font-semibold text-slate-600 mb-2">Name</p>
                    <p className="font-bold text-lg text-slate-800">{selected.name}</p>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
                    <p className="text-sm font-semibold text-slate-600 mb-2">Version</p>
                    <p className="font-bold text-lg text-slate-800">{selected.version}</p>
                  </div>
                  <div className="col-span-2 p-4 bg-slate-50 rounded-xl">
                    <p className="text-sm font-semibold text-slate-600 mb-2">Description</p>
                    <p className="text-slate-800">{selected.description}</p>
                  </div>
                  <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                    <p className="text-sm font-semibold text-slate-600 mb-2">Format</p>
                    <p className="font-bold text-slate-800">{selected.format}</p>
                  </div>
                </div>
                {selected.schema_data?.properties && (
                  <div className="mt-6">
                    <p className="text-lg font-bold text-slate-800 mb-4">Schema Fields</p>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                      {Object.entries(selected.schema_data.properties).map(([name, config]: [string, any]) => (
                        <div key={name} className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-200">
                          <span className="font-semibold text-slate-800">{name}</span>
                          <div className="flex gap-2">
                            <Badge variant="outline" className="text-xs">{config.type}</Badge>
                            {(selected.schema_data.required || []).includes(name) && (
                              <Badge className="bg-rose-100 text-rose-700 text-xs">Required</Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setViewOpen(false)} className="rounded-xl">
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Dialog */}
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-white">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-slate-800">Edit Credential Type</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Name *</Label>
                  <Input 
                    value={form.name} 
                    onChange={(e) => setForm({...form, name: e.target.value})} 
                    className="h-11 rounded-xl text-slate-800"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Version *</Label>
                  <Input 
                    value={form.version} 
                    onChange={(e) => setForm({...form, version: e.target.value})} 
                    className="h-11 rounded-xl text-slate-800"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-700">Description</Label>
                <Input 
                  value={form.description} 
                  onChange={(e) => setForm({...form, description: e.target.value})} 
                  className="h-11 rounded-xl text-slate-800"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Format *</Label>
                  <select 
                    className="w-full h-11 px-4 border border-slate-300 rounded-xl bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500" 
                    value={form.format} 
                    onChange={(e) => setForm({...form, format: e.target.value})}
                  >
                    <option value="JWT_VC">JWT VC</option>
                    <option value="LDP_VC">JSON-LD</option>
                    <option value="SD_JWT">SD-JWT</option>
                    <option value="MDOC">MDOC</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Allowed Organization Type *</Label>
                  <select 
                    className="w-full h-11 px-4 border border-slate-300 rounded-xl bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500" 
                    value={form.allowed_organization_type} 
                    onChange={(e) => setForm({...form, allowed_organization_type: e.target.value})}
                  >
                    <option value="">Select Type</option>
                    {orgTypes.map((t: any) => {
                      const optionValue = t?.name ?? t?.id;
                      if (!optionValue) return null;
                      return <option key={String(optionValue)} value={String(optionValue)}>{t.name || String(optionValue)}</option>;
                    })}
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-700">Schema Fields *</Label>
                <div className="p-4 bg-violet-50 rounded-xl border border-violet-200">
                  <SchemaFieldBuilder value={schema} onChange={setSchema} mode="standard" />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditOpen(false)} className="rounded-xl">
                Cancel
              </Button>
              <Button 
                onClick={handleEdit} 
                disabled={saving} 
                className="rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
              >
                {saving ? 'Saving...' : (
                  <>
                    <Save size={16} className="mr-2" />
                    Save Changes
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Create Dialog */}
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-white">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-slate-800">Create Credential Type</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Name *</Label>
                  <Input 
                    value={form.name} 
                    onChange={(e) => setForm({...form, name: e.target.value})} 
                    placeholder="Type name" 
                    className="h-11 rounded-xl text-slate-800"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Version (Integer) *</Label>
                  <Input 
                    type="number" 
                    min="1" 
                    value={form.version} 
                    onChange={(e) => setForm({...form, version: e.target.value})} 
                    placeholder="1" 
                    className="h-11 rounded-xl text-slate-800"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-700">Description</Label>
                <Input 
                  value={form.description} 
                  onChange={(e) => setForm({...form, description: e.target.value})} 
                  placeholder="Description" 
                  className="h-11 rounded-xl text-slate-800"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Format *</Label>
                  <select 
                    className="w-full h-11 px-4 border border-slate-300 rounded-xl bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500" 
                    value={form.format} 
                    onChange={(e) => setForm({...form, format: e.target.value})}
                  >
                    <option value="JWT_VC">JWT VC</option>
                    <option value="LDP_VC">JSON-LD</option>
                    <option value="SD_JWT">SD-JWT</option>
                    <option value="MDOC">MDOC</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Allowed Organization Type *</Label>
                  <select 
                    className="w-full h-11 px-4 border border-slate-300 rounded-xl bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500" 
                    value={form.allowed_organization_type} 
                    onChange={(e) => setForm({...form, allowed_organization_type: e.target.value})}
                  >
                    <option value="">Select Type</option>
                    {orgTypes.map((t: any) => {
                      const optionValue = t?.name ?? t?.id;
                      if (!optionValue) return null;
                      return <option key={String(optionValue)} value={String(optionValue)}>{t.name || String(optionValue)}</option>;
                    })}
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-700">Schema Fields *</Label>
                <div className="p-4 bg-violet-50 rounded-xl border border-violet-200">
                  <SchemaFieldBuilder value={schema} onChange={setSchema} mode="standard" />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateOpen(false)} className="rounded-xl">
                Cancel
              </Button>
              <Button 
                onClick={handleCreate} 
                disabled={saving} 
                className="rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
              >
                {saving ? 'Saving...' : (
                  <>
                    <Save size={16} className="mr-2" />
                    Create Type
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
