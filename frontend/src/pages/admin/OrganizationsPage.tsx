import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, CheckCircle, XCircle, Building2, Tag, Mail, Phone, Globe, Plus, Edit, Trash2, Search } from 'lucide-react';
import { useOrganizations } from '@/modules/admin/features/organizations/organizations.hook';
import { Loader } from '@/shared/components/Loader';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

// Mock organization types
const ORGANIZATION_TYPES = [
  { id: '1', name: 'University', description: 'Higher education institutions', color: 'bg-blue-100 text-blue-700' },
  { id: '2', name: 'Government', description: 'Government agencies and departments', color: 'bg-purple-100 text-purple-700' },
  { id: '3', name: 'Private Company', description: 'Private sector organizations', color: 'bg-green-100 text-green-700' },
  { id: '4', name: 'NGO', description: 'Non-governmental organizations', color: 'bg-orange-100 text-orange-700' },
  { id: '5', name: 'Healthcare', description: 'Medical and healthcare providers', color: 'bg-red-100 text-red-700' },
];

export function AdminOrganizationsPage() {
  const { organizations, isLoading } = useOrganizations();
  const [selectedOrg, setSelectedOrg] = useState<any>(null);
  const [orgTypes, setOrgTypes] = useState(ORGANIZATION_TYPES);
  const [showTypesModal, setShowTypesModal] = useState(false);
  const [typeSearch, setTypeSearch] = useState('');
  const [isCreateTypeOpen, setIsCreateTypeOpen] = useState(false);
  const [isEditTypeOpen, setIsEditTypeOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<any>(null);
  const [typeFormData, setTypeFormData] = useState({ name: '', description: '', color: 'bg-blue-100 text-blue-700' });

  const filteredTypes = orgTypes.filter(t => 
    t.name.toLowerCase().includes(typeSearch.toLowerCase()) ||
    t.description.toLowerCase().includes(typeSearch.toLowerCase())
  );

  const handleCreateType = () => {
    if (!typeFormData.name.trim()) {
      toast.error('Organization type name is required');
      return;
    }
    const newType = {
      id: Date.now().toString(),
      ...typeFormData
    };
    setOrgTypes([...orgTypes, newType]);
    toast.success('Organization type created successfully');
    setTypeFormData({ name: '', description: '', color: 'bg-blue-100 text-blue-700' });
    setIsCreateTypeOpen(false);
  };

  const handleUpdateType = () => {
    if (!typeFormData.name.trim()) {
      toast.error('Organization type name is required');
      return;
    }
    setOrgTypes(orgTypes.map(t => t.id === selectedType.id ? { ...selectedType, ...typeFormData } : t));
    toast.success('Organization type updated successfully');
    setTypeFormData({ name: '', description: '', color: 'bg-blue-100 text-blue-700' });
    setIsEditTypeOpen(false);
    setSelectedType(null);
  };

  const handleDeleteType = (id: string) => {
    if (confirm('Are you sure you want to delete this organization type?')) {
      setOrgTypes(orgTypes.filter(t => t.id !== id));
      toast.success('Organization type deleted successfully');
    }
  };

  const openEditType = (type: any) => {
    setSelectedType(type);
    setTypeFormData({ name: type.name, description: type.description, color: type.color });
    setIsEditTypeOpen(true);
  };

  const colorOptions = [
    { value: 'bg-blue-100 text-blue-700', label: 'Blue' },
    { value: 'bg-purple-100 text-purple-700', label: 'Purple' },
    { value: 'bg-green-100 text-green-700', label: 'Green' },
    { value: 'bg-orange-100 text-orange-700', label: 'Orange' },
    { value: 'bg-red-100 text-red-700', label: 'Red' },
    { value: 'bg-pink-100 text-pink-700', label: 'Pink' },
    { value: 'bg-indigo-100 text-indigo-700', label: 'Indigo' },
    { value: 'bg-cyan-100 text-cyan-700', label: 'Cyan' },
  ];

  if (isLoading) {
    return <Loader fullScreen />;
  }

  return (
    <div className="flex gap-6 min-h-screen bg-slate-50">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-slate-200 p-6 space-y-6">
        <div>
          <h2 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Tag className="w-5 h-5 text-indigo-600" />
            Management
          </h2>
          <div className="space-y-2">
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={() => setShowTypesModal(true)}
            >
              <Tag className="w-4 h-4 mr-2" />
              Organization Types
            </Button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="pt-6 border-t">
          <h3 className="font-semibold text-slate-800 mb-3 text-sm">Quick Stats</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Total</span>
              <span className="font-bold text-slate-900">{organizations.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Pending</span>
              <span className="font-bold text-amber-600">{organizations.filter(o => o.status === 'pending').length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Approved</span>
              <span className="font-bold text-emerald-600">{organizations.filter(o => o.status === 'approved').length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6 sm:p-8 lg:p-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Organization Management</h1>
          <p className="text-slate-600 mt-2">Review and manage organization applications</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="border border-slate-200 shadow-sm bg-white">
            <CardContent className="pt-6">
              <div className="text-center">
                <Building2 className="h-8 w-8 mx-auto mb-2 text-slate-600" />
                <p className="text-3xl font-bold text-slate-900">{organizations.length}</p>
                <p className="text-sm text-slate-600">Total Organizations</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-amber-200 shadow-sm bg-white">
            <CardContent className="pt-6">
              <div className="text-center">
                <Clock className="h-8 w-8 mx-auto mb-2 text-amber-600" />
                <p className="text-3xl font-bold text-amber-600">{organizations.filter(o => o.status === 'pending').length}</p>
                <p className="text-sm text-slate-600">Pending Review</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-emerald-200 shadow-sm bg-white">
            <CardContent className="pt-6">
              <div className="text-center">
                <CheckCircle className="h-8 w-8 mx-auto mb-2 text-emerald-600" />
                <p className="text-3xl font-bold text-emerald-600">{organizations.filter(o => o.status === 'approved').length}</p>
                <p className="text-sm text-slate-600">Approved</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-slate-200 shadow-sm bg-white">
            <CardContent className="pt-6">
              <div className="text-center">
                <XCircle className="h-8 w-8 mx-auto mb-2 text-rose-600" />
                <p className="text-3xl font-bold text-rose-600">{organizations.filter(o => o.status === 'rejected').length}</p>
                <p className="text-sm text-slate-600">Rejected</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="border border-slate-200 shadow-sm bg-white mb-6">
          <CardHeader className="border-b border-slate-100 bg-slate-50">
            <CardTitle className="text-slate-900">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button
                size="lg"
                className="h-24 flex flex-col items-center justify-center gap-2"
                disabled
              >
                <Clock className="h-6 w-6" />
                <div>
                  <div className="font-semibold">Pending Applications</div>
                  <div className="text-sm opacity-90">{organizations.filter(o => o.status === 'pending').length} waiting for review</div>
                </div>
              </Button>

              <Button
                size="lg"
                variant="outline"
                className="h-24 flex flex-col items-center justify-center gap-2"
                disabled
              >
                <CheckCircle className="h-6 w-6" />
                <div>
                  <div className="font-semibold">Approved Organizations</div>
                  <div className="text-sm opacity-90">{organizations.filter(o => o.status === 'approved').length} active organizations</div>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="border border-slate-200 shadow-sm bg-white">
          <CardHeader className="border-b border-slate-100 bg-slate-50">
            <CardTitle className="text-slate-900">Recent Applications</CardTitle>
          </CardHeader>
          <CardContent>
            {organizations.length === 0 ? (
              <p className="text-center text-slate-500 py-8">No organizations yet</p>
            ) : (
              <div className="space-y-3">
                {organizations.slice(0, 10).map((org) => (
                  <div 
                    key={org.id} 
                    className="flex items-start justify-between p-4 border border-slate-100 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors"
                    onClick={() => setSelectedOrg(org)}
                  >
                    <div className="flex items-start gap-3 flex-1">
                      <Building2 className="h-5 w-5 text-slate-400 mt-1 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="font-medium text-slate-900">{org.name}</p>
                        <div className="flex items-center gap-2 mt-1 text-sm text-slate-600">
                          {org.organization_type && (
                            <Badge variant="outline" className="text-xs">{org.organization_type}</Badge>
                          )}
                          {org.official_email && (
                            <span className="flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {org.official_email}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          {new Date(org.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={
                        org.status === 'approved'
                          ? 'default'
                          : org.status === 'pending'
                          ? 'secondary'
                          : 'destructive'
                      }
                    >
                      {org.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Organization Details Panel */}
        {selectedOrg && (
          <Card className="mt-6 border border-slate-200 shadow-sm bg-white">
            <CardHeader className="border-b border-slate-100 bg-slate-50">
              <div className="flex items-center justify-between">
                <CardTitle className="text-slate-900">Organization Details</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedOrg(null)}
                >
                  ✕
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm font-medium text-slate-600 mb-1">Organization Name</p>
                  <p className="text-lg font-semibold text-slate-900">{selectedOrg.name}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-600 mb-1">Organization Type</p>
                  <Badge className="bg-blue-100 text-blue-700">{selectedOrg.organization_type || 'N/A'}</Badge>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-600 mb-1">Email</p>
                  <div className="flex items-center gap-2 text-slate-900">
                    <Mail className="w-4 h-4 text-slate-400" />
                    {selectedOrg.official_email || 'N/A'}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-600 mb-1">Phone</p>
                  <div className="flex items-center gap-2 text-slate-900">
                    <Phone className="w-4 h-4 text-slate-400" />
                    {selectedOrg.official_phone || 'N/A'}
                  </div>
                </div>
                <div className="md:col-span-2">
                  <p className="text-sm font-medium text-slate-600 mb-1">Website</p>
                  <div className="flex items-center gap-2 text-slate-900">
                    <Globe className="w-4 h-4 text-slate-400" />
                    {selectedOrg.website ? (
                      <a href={selectedOrg.website} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">
                        {selectedOrg.website}
                      </a>
                    ) : (
                      'N/A'
                    )}
                  </div>
                </div>
                <div className="md:col-span-2">
                  <p className="text-sm font-medium text-slate-600 mb-1">Description</p>
                  <p className="text-slate-700">{selectedOrg.description || 'No description provided'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-600 mb-1">Status</p>
                  <Badge
                    variant={
                      selectedOrg.status === 'approved'
                        ? 'default'
                        : selectedOrg.status === 'pending'
                        ? 'secondary'
                        : 'destructive'
                    }
                  >
                    {selectedOrg.status}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-600 mb-1">Applied Date</p>
                  <p className="text-slate-900">{new Date(selectedOrg.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Organization Types Modal */}
      <Dialog open={showTypesModal} onOpenChange={setShowTypesModal}>
        <DialogContent className="max-w-2xl bg-white max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <Tag className="w-6 h-6 text-indigo-600" />
                Organization Types
              </DialogTitle>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsCreateTypeOpen(true)}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Type
              </Button>
            </div>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                placeholder="Search organization types..."
                value={typeSearch}
                onChange={(e) => setTypeSearch(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Types Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTypes.length > 0 ? (
                filteredTypes.map((type) => (
                  <Card key={type.id} className="border-0 shadow-sm">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <Badge className={type.color}>
                          {type.name}
                        </Badge>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openEditType(type)}
                            className="h-7 w-7 p-0"
                          >
                            <Edit className="w-3 h-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 w-7 p-0 border-rose-300 text-rose-700 hover:bg-rose-50"
                            onClick={() => handleDeleteType(type.id)}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600">{type.description}</p>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <p className="col-span-full text-center text-slate-500 py-8">No organization types found</p>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Organization Type Dialog */}
      <Dialog open={isCreateTypeOpen} onOpenChange={setIsCreateTypeOpen}>
        <DialogContent className="max-w-md bg-white">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-800">Create Organization Type</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-slate-700">Type Name *</Label>
              <Input
                value={typeFormData.name}
                onChange={(e) => setTypeFormData({ ...typeFormData, name: e.target.value })}
                placeholder="e.g., University, Government, NGO"
                className="h-10"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-slate-700">Description</Label>
              <Input
                value={typeFormData.description}
                onChange={(e) => setTypeFormData({ ...typeFormData, description: e.target.value })}
                placeholder="Brief description"
                className="h-10"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-slate-700">Color</Label>
              <div className="grid grid-cols-4 gap-2">
                {colorOptions.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => setTypeFormData({ ...typeFormData, color: color.value })}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      typeFormData.color === color.value
                        ? 'border-indigo-600 scale-105'
                        : 'border-slate-200 hover:border-slate-300'
                    } ${color.value}`}
                    title={color.label}
                  />
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateTypeOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateType} className="bg-indigo-600 hover:bg-indigo-700">Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Organization Type Dialog */}
      <Dialog open={isEditTypeOpen} onOpenChange={setIsEditTypeOpen}>
        <DialogContent className="max-w-md bg-white">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-800">Edit Organization Type</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-slate-700">Type Name *</Label>
              <Input
                value={typeFormData.name}
                onChange={(e) => setTypeFormData({ ...typeFormData, name: e.target.value })}
                placeholder="e.g., University, Government, NGO"
                className="h-10"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-slate-700">Description</Label>
              <Input
                value={typeFormData.description}
                onChange={(e) => setTypeFormData({ ...typeFormData, description: e.target.value })}
                placeholder="Brief description"
                className="h-10"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-slate-700">Color</Label>
              <div className="grid grid-cols-4 gap-2">
                {colorOptions.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => setTypeFormData({ ...typeFormData, color: color.value })}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      typeFormData.color === color.value
                        ? 'border-indigo-600 scale-105'
                        : 'border-slate-200 hover:border-slate-300'
                    } ${color.value}`}
                    title={color.label}
                  />
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditTypeOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdateType} className="bg-indigo-600 hover:bg-indigo-700">Update</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
