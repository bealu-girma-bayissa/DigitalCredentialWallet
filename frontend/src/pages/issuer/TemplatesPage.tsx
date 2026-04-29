import { useState } from 'react';
import { useAuth } from '@/core/auth/useAuth';
import { useTemplates } from '@/modules/issuer/features/templates/templates.hook';
import { useCredentialTypes } from '@/modules/issuer/features/credential-types/credential-types.hook';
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

export function IssuerTemplatesPage() {
  const { user } = useAuth();
  const organizationId = user?.organization_id ? String(user.organization_id) : undefined;
  const { templates, isLoading, toggleStatus, deleteTemplate, createTemplate, updateTemplate } = useTemplates({ organization_id: organizationId });
  const { credentialTypes } = useCredentialTypes(organizationId);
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
    
    // Attempt to parse out current organization ID from localStorage or context if necessary
    // In a real flow, this should come from Auth context
    const storedUserStr = localStorage.getItem('user');
    let currentOrgId = '';
    if (storedUserStr) {
      try {
        const u = JSON.parse(storedUserStr);
        currentOrgId = u.organization_id || '';
      } catch (e) {}
    }

    if (!currentOrgId) {
      return toast.error('Organization ID not found in session for creating template');
    }

    setSaving(true);
    try {
      await createTemplate({
        organization_id: currentOrgId,
        credential_type_id: form.credential_type_id,
        name: form.name,
        version: form.version,
        schema: schema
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
        name: form.name,
        description: form.description,
        credential_type_id: form.credential_type_id,
        version: form.version,
        schema: schema,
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
    <div className="p-3 xs:p-4 sm:p-6 md:p-8 space-y-4 xs:space-y-5 sm:space-y-6">
      {/* Header - Mobile-first responsive */}
      <div className="flex flex-col xs:flex-row xs:items-center xs:justify-between gap-3 xs:gap-4">
        <div>
          <h1 className="text-xl xs:text-2xl sm:text-3xl font-bold text-slate-900">Templates</h1>
          <p className="text-xs xs:text-sm sm:text-base text-slate-600 mt-0.5 xs:mt-1">Manage credential templates</p>
        </div>
        <Button onClick={() => setCreateOpen(true)} className="w-full xs:w-auto bg-violet-600 hover:bg-violet-700 h-9 xs:h-10 sm:h-11 text-xs xs:text-sm">
          <Plus className="w-4 h-4 xs:w-4.5 xs:h-4.5 mr-1.5 xs:mr-2" /> Create Template
        </Button>
      </div>

      <Card className="border-slate-200 shadow-sm bg-white">
        <CardContent className="p-3 xs:p-4 sm:p-6">
          {/* Search - Responsive */}
          <div className="relative max-w-full sm:max-w-md mb-3 xs:mb-4">
            <Search className="absolute left-2.5 xs:left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 xs:w-4.5 xs:h-4.5" />
            <Input 
              placeholder="Search templates..." 
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
              className="pl-8 xs:pl-10 h-9 xs:h-10 text-xs xs:text-sm" 
            />
          </div>
          
          {!filtered.length ? (
            <EmptyState title="No templates" description="Create your first template" />
          ) : (
            <div className="space-y-2 xs:space-y-3">
              {filtered.map((t: any) => (
                <div key={t.id} className="p-3 xs:p-4 border border-slate-200 rounded-lg xs:rounded-xl hover:border-violet-600/30 hover:shadow-md transition-all duration-200">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-sm xs:text-base text-slate-900 truncate">{t.name}</p>
                        <Badge variant={t.is_active ? 'default' : 'secondary'} className="text-[10px] xs:text-xs">
                          {t.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      <p className="text-xs xs:text-sm text-slate-600 mt-1 line-clamp-2">{t.description}</p>
                      <p className="text-[10px] xs:text-xs text-slate-500 mt-1">Version: {t.version}</p>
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
                      <Button variant="outline" size="sm" onClick={() => handleToggle(t)} className="h-8 xs:h-9 px-2 xs:px-3 text-xs whitespace-nowrap">
                        {t.is_active ? 'Disable' : 'Enable'}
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

      {/* View Dialog - Mobile-first responsive */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-full xs:max-w-lg sm:max-w-4xl mx-3 xs:mx-auto max-h-[90vh] overflow-y-auto bg-white">
          <DialogHeader>
            <div className="flex items-center justify-between w-full gap-2">
              <DialogTitle className="text-base xs:text-lg sm:text-xl flex-1 text-slate-900">{selected?.name || 'Template Details'}</DialogTitle>
              <Badge className={selected?.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-800'}>
                {selected?.is_active ? 'Active' : 'Inactive'}
              </Badge>
            </div>
          </DialogHeader>
          
          {selected && (
            <div className="space-y-6 text-xs xs:text-sm">
              {/* Basic Information */}
              <div className="space-y-3">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                  <div className="w-1 h-5 bg-violet-600 rounded-full"></div>
                  Basic Information
                </h3>
                <div className="grid grid-cols-1 xs:grid-cols-2 gap-4 bg-gradient-to-br from-slate-50 to-slate-100 p-4 rounded-lg border border-slate-200">
                  <div>
                    <p className="text-slate-600 text-xs font-semibold uppercase tracking-wide mb-2">Name</p>
                    <p className="font-medium text-slate-900 break-words">{selected.name}</p>
                  </div>
                  <div>
                    <p className="text-slate-600 text-xs font-semibold uppercase tracking-wide mb-2">Version</p>
                    <p className="font-medium text-slate-900">{selected.version}</p>
                  </div>
                  <div className="xs:col-span-2">
                    <p className="text-slate-600 text-xs font-semibold uppercase tracking-wide mb-2">Description</p>
                    <p className="text-slate-700 break-words">{selected.description || <span className="text-slate-400 italic">No description provided</span>}</p>
                  </div>
                </div>
              </div>

              {/* Credential Type */}
              <div className="space-y-3">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                  <div className="w-1 h-5 bg-blue-500 rounded-full"></div>
                  Credential Type
                </h3>
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <p className="text-slate-600 text-xs font-semibold uppercase tracking-wide mb-2">Type ID</p>
                  <p className="font-mono text-[10px] xs:text-xs break-all text-blue-900 bg-white p-2 rounded border border-blue-100">{selected.type_id || selected.credential_type_id}</p>
                </div>
              </div>

              {/* Schema Fields */}
              {selected.schema_data?.properties && Object.keys(selected.schema_data.properties).length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                    <div className="w-1 h-5 bg-purple-500 rounded-full"></div>
                    Schema Fields <Badge variant="outline" className="ml-2">{Object.keys(selected.schema_data.properties).length} fields</Badge>
                  </h3>
                  <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                    <div className="max-h-96 overflow-y-auto">
                      {Object.entries(selected.schema_data.properties).map(([name, config]: [string, any], idx) => {
                        const isRequired = (selected.schema_data.required || []).includes(name);
                        return (
                          <div key={name} className={`p-4 ${idx !== Object.keys(selected.schema_data.properties).length - 1 ? 'border-b border-slate-100' : ''} hover:bg-slate-50 transition-colors`}>
                            <div className="flex flex-col gap-3">
                              {/* Field Name and Status */}
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex-1">
                                  <p className="font-semibold text-slate-900">{name}</p>
                                  {config.description && (
                                    <p className="text-slate-600 text-xs mt-1">{config.description}</p>
                                  )}
                                </div>
                                <div className="flex gap-1.5 flex-wrap justify-end">
                                  {isRequired && (
                                    <Badge className="bg-rose-100 text-rose-800 text-[10px] whitespace-nowrap">Required</Badge>
                                  )}
                                  <Badge variant="outline" className="text-[10px] whitespace-nowrap">{config.type}</Badge>
                                </div>
                              </div>

                              {/* Field Details */}
                              <div className="grid grid-cols-2 xs:grid-cols-3 gap-2 text-[10px] xs:text-xs bg-slate-50 p-2 rounded">
                                {config.type && (
                                  <div>
                                    <span className="text-slate-600 font-semibold">Type:</span>
                                    <p className="font-mono text-slate-700">{config.type}</p>
                                  </div>
                                )}
                                {config.format && (
                                  <div>
                                    <span className="text-slate-600 font-semibold">Format:</span>
                                    <p className="font-mono text-slate-700">{config.format}</p>
                                  </div>
                                )}
                                {config.pattern && (
                                  <div>
                                    <span className="text-slate-600 font-semibold">Pattern:</span>
                                    <p className="font-mono text-slate-700 truncate">{config.pattern}</p>
                                  </div>
                                )}
                                {config.minLength !== undefined && (
                                  <div>
                                    <span className="text-slate-600 font-semibold">Min Length:</span>
                                    <p className="text-slate-700">{config.minLength}</p>
                                  </div>
                                )}
                                {config.maxLength !== undefined && (
                                  <div>
                                    <span className="text-slate-600 font-semibold">Max Length:</span>
                                    <p className="text-slate-700">{config.maxLength}</p>
                                  </div>
                                )}
                                {config.enum && (
                                  <div className="xs:col-span-3">
                                    <span className="text-slate-600 font-semibold">Allowed Values:</span>
                                    <p className="font-mono text-slate-700">{config.enum.join(', ')}</p>
                                  </div>
                                )}
                              </div>

                              {/* Example Value */}
                              {config.example && (
                                <div className="bg-blue-50 p-2 rounded border border-blue-100">
                                  <p className="text-slate-600 text-[10px] font-semibold mb-1">Example:</p>
                                  <p className="font-mono text-[10px] text-blue-900 break-all">{String(config.example)}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2 pt-4 border-t border-slate-200">
                <Button variant="outline" onClick={() => setViewOpen(false)} className="flex-1 h-9 xs:h-10">Close</Button>
                <Button onClick={() => { openEdit(selected); setViewOpen(false); }} className="flex-1 h-9 xs:h-10 bg-violet-600 hover:bg-violet-700">
                  <Edit className="w-3.5 h-3.5 xs:w-4 xs:h-4 mr-1.5 xs:mr-2" />
                  Edit Template
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Dialog - Mobile-first responsive */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-full xs:max-w-2xl sm:max-w-4xl mx-3 xs:mx-auto max-h-[90vh] overflow-y-auto bg-white">
          <DialogHeader>
            <DialogTitle className="text-base xs:text-lg sm:text-xl text-slate-900">Edit Template</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-4">
            {/* Basic Information Section */}
            <div className="space-y-4">
              <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                <div className="w-1 h-5 bg-violet-600 rounded-full"></div>
                Basic Information
              </h3>
              <div className="grid grid-cols-1 xs:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-lg border border-slate-200">
                <div className="space-y-2">
                  <Label className="text-xs xs:text-sm font-semibold text-slate-700">Name *</Label>
                  <Input 
                    value={form.name} 
                    onChange={(e) => setForm({...form, name: e.target.value})} 
                    placeholder="Template name"
                    className="h-9 xs:h-10 text-xs xs:text-sm bg-white border-slate-300 text-slate-900" 
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs xs:text-sm font-semibold text-slate-700">Version</Label>
                  <Input 
                    value={form.version} 
                    onChange={(e) => setForm({...form, version: e.target.value})} 
                    placeholder="1.0"
                    className="h-9 xs:h-10 text-xs xs:text-sm bg-white border-slate-300 text-slate-900" 
                  />
                </div>
                <div className="xs:col-span-2 space-y-2">
                  <Label className="text-xs xs:text-sm font-semibold text-slate-700">Description</Label>
                  <Input 
                    value={form.description} 
                    onChange={(e) => setForm({...form, description: e.target.value})} 
                    placeholder="Describe this template"
                    className="h-9 xs:h-10 text-xs xs:text-sm bg-white border-slate-300 text-slate-900" 
                  />
                </div>
              </div>
            </div>

            {/* Credential Type Section */}
            <div className="space-y-4">
              <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                <div className="w-1 h-5 bg-violet-600 rounded-full"></div>
                Credential Type
              </h3>
              <div className="bg-violet-50 p-4 rounded-lg border border-violet-200">
                <Label className="text-xs xs:text-sm font-semibold block mb-2 text-slate-700">Type *</Label>
                <select 
                  className="w-full h-10 px-3 border border-slate-300 rounded-lg text-xs xs:text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500" 
                  value={form.credential_type_id} 
                  onChange={(e) => setForm({...form, credential_type_id: e.target.value})}
                >
                  <option value="">Select credential type</option>
                  {credentialTypes?.map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
            </div>

            {/* Schema Fields Section */}
            <div className="space-y-4">
              <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                <div className="w-1 h-5 bg-violet-600 rounded-full"></div>
                Schema Fields
              </h3>
              <div className="bg-violet-50 p-4 rounded-lg border border-violet-200">
                <SchemaFieldBuilder value={schema} onChange={setSchema} mode="standard" />
              </div>
            </div>
          </div>

          <DialogFooter className="flex-col xs:flex-row gap-2 pt-4 border-t">
            <Button 
              variant="outline" 
              onClick={() => setEditOpen(false)} 
              className="w-full xs:w-auto h-9 xs:h-10 text-xs xs:text-sm"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleEdit} 
              disabled={saving} 
              className="w-full xs:w-auto h-9 xs:h-10 text-xs xs:text-sm bg-violet-600 hover:bg-violet-700"
            >
              {saving ? (
                <>Saving...</>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5 xs:w-4 xs:h-4 mr-1.5 xs:mr-2" />
                  Save Changes
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Dialog - Mobile-first responsive */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-full xs:max-w-2xl sm:max-w-4xl mx-3 xs:mx-auto max-h-[90vh] overflow-y-auto bg-white">
          <DialogHeader><DialogTitle className="text-base xs:text-lg sm:text-xl text-slate-900">Create Template</DialogTitle></DialogHeader>
          <div className="space-y-6 py-4">
            {/* Basic Information Section */}
            <div className="space-y-4">
              <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                <div className="w-1 h-5 bg-violet-600 rounded-full"></div>
                Basic Information
              </h3>
              <div className="grid grid-cols-1 xs:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-lg border border-slate-200">
                <div className="space-y-2">
                  <Label className="text-xs xs:text-sm font-semibold text-slate-700">Name *</Label>
                  <Input 
                    value={form.name} 
                    onChange={(e) => setForm({...form, name: e.target.value})} 
                    placeholder="Template name"
                    className="h-9 xs:h-10 text-xs xs:text-sm bg-white border-slate-300 text-slate-900" 
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs xs:text-sm font-semibold text-slate-700">Version</Label>
                  <Input 
                    value={form.version} 
                    onChange={(e) => setForm({...form, version: e.target.value})} 
                    placeholder="1.0"
                    className="h-9 xs:h-10 text-xs xs:text-sm bg-white border-slate-300 text-slate-900" 
                  />
                </div>
                <div className="xs:col-span-2 space-y-2">
                  <Label className="text-xs xs:text-sm font-semibold text-slate-700">Description</Label>
                  <Input 
                    value={form.description} 
                    onChange={(e) => setForm({...form, description: e.target.value})} 
                    placeholder="Describe this template"
                    className="h-9 xs:h-10 text-xs xs:text-sm bg-white border-slate-300 text-slate-900" 
                  />
                </div>
              </div>
            </div>

            {/* Credential Type Section */}
            <div className="space-y-4">
              <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                <div className="w-1 h-5 bg-violet-600 rounded-full"></div>
                Credential Type
              </h3>
              <div className="bg-violet-50 p-4 rounded-lg border border-violet-200">
                <Label className="text-xs xs:text-sm font-semibold block mb-2 text-slate-700">Type *</Label>
                <select 
                  className="w-full h-10 px-3 border border-slate-300 rounded-lg text-xs xs:text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500" 
                  value={form.credential_type_id} 
                  onChange={(e) => setForm({...form, credential_type_id: e.target.value})}
                >
                  <option value="">Select credential type</option>
                  {credentialTypes?.map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
            </div>

            {/* Schema Fields Section */}
            <div className="space-y-4">
              <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                <div className="w-1 h-5 bg-violet-600 rounded-full"></div>
                Schema Fields
              </h3>
              <div className="bg-violet-50 p-4 rounded-lg border border-violet-200">
                <SchemaFieldBuilder value={schema} onChange={setSchema} mode="standard" />
              </div>
            </div>
          </div>

          <DialogFooter className="flex-col xs:flex-row gap-2 pt-4 border-t">
            <Button 
              variant="outline" 
              onClick={() => setCreateOpen(false)} 
              className="w-full xs:w-auto h-9 xs:h-10 text-xs xs:text-sm"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleCreate} 
              disabled={saving} 
              className="w-full xs:w-auto h-9 xs:h-10 text-xs xs:text-sm bg-violet-600 hover:bg-violet-700"
            >
              {saving ? (
                <>Saving...</>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5 xs:w-4 xs:h-4 mr-1.5 xs:mr-2" />
                  Create Template
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}