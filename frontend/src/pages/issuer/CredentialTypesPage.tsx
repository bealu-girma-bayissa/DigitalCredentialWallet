import { useState, useEffect } from 'react';
import { useAuth } from '@/core/auth/useAuth';
import { useCredentialTypes } from '@/modules/issuer/features/credential-types/credential-types.hook';
import { organizationsApi } from '@/modules/admin/features/organizations/organizations.api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Loader } from '@/shared/components/Loader';
import { EmptyState } from '@/shared/components/EmptyState';
import { Search, Eye, Trash2, Plus, Save, Edit } from 'lucide-react';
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

    // Backend expects a type string in this field, so prefer the name when available.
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
    <div className="p-3 xs:p-4 sm:p-6 md:p-8 space-y-4 xs:space-y-5 sm:space-y-6">
      {/* Header - Mobile-first responsive */}
      <div className="flex flex-col xs:flex-row xs:items-center xs:justify-between gap-3 xs:gap-4">
        <div>
          <h1 className="text-xl xs:text-2xl sm:text-3xl font-bold text-slate-900">Credential Types</h1>
          <p className="text-xs xs:text-sm sm:text-base text-slate-600 mt-0.5 xs:mt-1">Define credential categories</p>
        </div>
        <Button onClick={() => setCreateOpen(true)} className="w-full xs:w-auto bg-violet-600 hover:bg-violet-700 h-9 xs:h-10 sm:h-11 text-xs xs:text-sm">
          <Plus className="w-4 h-4 xs:w-4.5 xs:h-4.5 mr-1.5 xs:mr-2" /> Create Type
        </Button>
      </div>

      <Card className="border-slate-200 shadow-sm bg-white">
        <CardContent className="p-3 xs:p-4 sm:p-6">
          {/* Search - Responsive */}
          <div className="relative max-w-full sm:max-w-md mb-3 xs:mb-4">
            <Search className="absolute left-2.5 xs:left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 xs:w-4.5 xs:h-4.5" />
            <Input 
              placeholder="Search types..." 
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
              className="pl-8 xs:pl-10 h-9 xs:h-10 text-xs xs:text-sm" 
            />
          </div>
          
          {!filtered.length ? (
            <EmptyState title="No types" description="Create your first credential type" />
          ) : (
            <div className="space-y-2 xs:space-y-3">
              {filtered.map((t: any) => (
                <div key={t.id} className="p-3 xs:p-4 border border-slate-200 rounded-lg xs:rounded-xl hover:border-violet-600/30 hover:shadow-md transition-all duration-200">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm xs:text-base text-slate-900 truncate">{t.name}</p>
                      <p className="text-xs xs:text-sm text-slate-600 mt-1 line-clamp-2">{t.description}</p>
                      <div className="flex gap-1.5 xs:gap-2 mt-2 flex-wrap">
                        <Badge variant="outline" className="text-[10px] xs:text-xs">{t.version}</Badge>
                        <Badge className="text-[10px] xs:text-xs">{t.format}</Badge>
                      </div>
                    </div>
                    <div className="flex gap-1.5 xs:gap-2 flex-wrap sm:flex-nowrap">
                      <Button variant="outline" size="sm" onClick={() => { setSelected(t); setViewOpen(true); }} className="h-8 xs:h-9 px-2 xs:px-3 text-xs">
                        <Eye className="w-3.5 h-3.5 xs:w-4 xs:h-4" />
                        <span className="ml-1.5 hidden xs:inline">View</span>
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => openEdit(t)} className="h-8 xs:h-9 px-2 xs:px-3 text-xs">
                        <Edit className="w-3.5 h-3.5 xs:w-4 xs:h-4" />
                        <span className="ml-1.5 hidden xs:inline">Edit</span>
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(t.id)} className="h-8 xs:h-9 px-2 xs:px-3">
                        <Trash2 className="w-3.5 h-3.5 xs:w-4 xs:h-4 text-red-500" />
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
        <DialogContent className="max-w-lg bg-white">
          <DialogHeader><DialogTitle className="text-slate-900">Type Details</DialogTitle></DialogHeader>
          {selected && (
            <div className="space-y-3 py-2">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-slate-600">Name</span><span className="font-medium text-slate-900">{selected.name}</span>
                <span className="text-slate-600">Description</span><span className="text-slate-900">{selected.description}</span>
                <span className="text-slate-600">Version</span><span className="text-slate-900">{selected.version}</span>
                <span className="text-slate-600">Format</span><span className="text-slate-900">{selected.format}</span>
              </div>
              {selected.schema_data?.properties && (
                <div className="mt-4"><p className="text-slate-600 mb-2">Schema Fields</p>
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                    {Object.entries(selected.schema_data.properties).map(([name, config]: [string, any]) => (
                      <div key={name} className="flex justify-between text-sm py-1">
                        <span className="font-medium text-slate-900">{name}</span>
                        <span className="text-slate-600">{config.type} {(selected.schema_data.required || []).includes(name) && '(required)'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setViewOpen(false)}>Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-white">
          <DialogHeader><DialogTitle className="text-slate-900">Edit Credential Type</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Name *</Label><Input value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} /></div>
              <div className="space-y-2"><Label>Version</Label><Input value={form.version} onChange={(e) => setForm({...form, version: e.target.value})} /></div>
            </div>
            <div className="space-y-2"><Label>Description</Label><Input value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Format</Label>
                <select className="w-full h-10 px-3 border border-slate-300 rounded-lg bg-white text-slate-900" value={form.format} onChange={(e) => setForm({...form, format: e.target.value})}>
                  <option value="JWT_VC">JWT VC</option>
                  <option value="LDP_VC">JSON-LD</option>
                  <option value="SD_JWT">SD-JWT</option>
                  <option value="MDOC">MDOC</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Allowed Organization Type *</Label>
                <select className="w-full h-10 px-3 border border-slate-300 rounded-lg bg-white text-slate-900" value={form.allowed_organization_type} onChange={(e) => setForm({...form, allowed_organization_type: e.target.value})}>
                  <option value="">Select Type</option>
                  {orgTypes.map((t: any) => {
                    const optionValue = t?.name ?? t?.id;
                    if (!optionValue) return null;

                    return <option key={String(optionValue)} value={String(optionValue)}>{t.name || String(optionValue)}</option>;
                  })}
                </select>
              </div>
            </div>
            <div className="space-y-2"><Label>Schema Fields</Label><SchemaFieldBuilder value={schema} onChange={setSchema} mode="standard" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={handleEdit} disabled={saving} className="bg-violet-600 hover:bg-violet-700">{saving ? 'Saving...' : <>Save <Save size={16} className="ml-2" /></>}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-white">
          <DialogHeader><DialogTitle className="text-slate-900">Create Credential Type</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Name *</Label><Input value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} placeholder="Type name" /></div>
              <div className="space-y-2"><Label>Version (Integer)</Label><Input type="number" min="1" value={form.version} onChange={(e) => setForm({...form, version: e.target.value})} placeholder="1" /></div>
            </div>
            <div className="space-y-2"><Label>Description</Label><Input value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} placeholder="Description" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Format</Label>
                <select className="w-full h-10 px-3 border border-slate-300 rounded-lg bg-white text-slate-900" value={form.format} onChange={(e) => setForm({...form, format: e.target.value})}>
                  <option value="JWT_VC">JWT VC</option>
                  <option value="LDP_VC">JSON-LD</option>
                  <option value="SD_JWT">SD-JWT</option>
                  <option value="MDOC">MDOC</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Allowed Organization Type *</Label>
                <select className="w-full h-10 px-3 border border-slate-300 rounded-lg bg-white text-slate-900" value={form.allowed_organization_type} onChange={(e) => setForm({...form, allowed_organization_type: e.target.value})}>
                  <option value="">Select Type</option>
                  {orgTypes.map((t: any) => {
                    const optionValue = t?.name ?? t?.id;
                    if (!optionValue) return null;

                    return <option key={String(optionValue)} value={String(optionValue)}>{t.name || String(optionValue)}</option>;
                  })}
                </select>
              </div>
            </div>
            <div className="space-y-2"><Label>Schema Fields</Label><SchemaFieldBuilder value={schema} onChange={setSchema} mode="standard" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={saving} className="bg-violet-600 hover:bg-violet-700">{saving ? 'Saving...' : <>Save <Save size={16} className="ml-2" /></>}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}