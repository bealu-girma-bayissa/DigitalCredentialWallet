# Implementation Guide: Code Templates

## Quick Start Templates

### Template 1: API Functions

```typescript
// File: frontend/src/modules/admin/features/[feature]/[feature].api.ts

import { baseClient } from '@/core/api/baseClient';

export interface EntityFilters {
  search?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
}

export const entityApi = {
  // List all with pagination and filters
  list: async (page = 1, pageSize = 25, filters?: EntityFilters) => {
    const params: any = { page, page_size: pageSize };
    if (filters?.search) params.search = filters.search;
    if (filters?.status) params.status = filters.status;
    if (filters?.dateFrom) params.date_from = filters.dateFrom;
    if (filters?.dateTo) params.date_to = filters.dateTo;
    
    const response = await baseClient.get('/endpoint/', { params });
    return response.data;
  },

  // Get single item
  get: async (id: string) => {
    const response = await baseClient.get(`/endpoint/${id}/`);
    return response.data;
  },

  // Create new
  create: async (data: any) => {
    const response = await baseClient.post('/endpoint/', data);
    return response.data;
  },

  // Update existing
  update: async (id: string, data: any) => {
    const response = await baseClient.patch(`/endpoint/${id}/`, data);
    return response.data;
  },

  // Delete
  delete: async (id: string) => {
    await baseClient.delete(`/endpoint/${id}/`);
  },

  // Bulk actions
  bulkAction: async (ids: string[], action: string) => {
    const response = await baseClient.post('/endpoint/bulk/', {
      ids,
      action
    });
    return response.data;
  }
};
```

### Template 2: TypeScript Types

```typescript
// File: frontend/src/modules/admin/features/[feature]/[feature].types.ts

export interface Entity {
  id: string;
  name: string;
  status: 'active' | 'inactive' | 'pending';
  created_at: string;
  updated_at: string;
  created_by?: string;
  description?: string;
}

export interface EntityFilters {
  search?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next?: string;
  previous?: string;
  results: T[];
}

export interface EntityCreatePayload {
  name: string;
  description?: string;
  [key: string]: any;
}

export interface EntityUpdatePayload {
  name?: string;
  description?: string;
  status?: string;
  [key: string]: any;
}
```

### Template 3: React Hooks

```typescript
// File: frontend/src/modules/admin/features/[feature]/[feature].hook.ts

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { entityApi, Entity, EntityFilters } from './[feature].api';
import { toast } from 'sonner';

export const useEntity = (filters?: EntityFilters) => {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['entities', filters],
    queryFn: () => entityApi.list(1, 25, filters),
  });

  return {
    data: data?.results || [],
    totalCount: data?.count || 0,
    isLoading,
    reload: refetch,
  };
};

export const useEntityDetails = (id: string) => {
  return useQuery({
    queryKey: ['entity', id],
    queryFn: () => entityApi.get(id),
    enabled: !!id,
  });
};

export const useEntityCreate = () => {
  const [isLoading, setIsLoading] = useState(false);

  const create = async (data: any) => {
    setIsLoading(true);
    try {
      const result = await entityApi.create(data);
      toast.success('Created successfully');
      return result;
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to create');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return { create, isLoading };
};

export const useEntityUpdate = () => {
  const [isLoading, setIsLoading] = useState(false);

  const update = async (id: string, data: any) => {
    setIsLoading(true);
    try {
      const result = await entityApi.update(id, data);
      toast.success('Updated successfully');
      return result;
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to update');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return { update, isLoading };
};

export const useEntityDelete = () => {
  const [isLoading, setIsLoading] = useState(false);

  const delete_ = async (id: string) => {
    setIsLoading(true);
    try {
      await entityApi.delete(id);
      toast.success('Deleted successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to delete');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return { delete: delete_, isLoading };
};
```

### Template 4: CRUD Table Component

```typescript
// File: frontend/src/pages/admin/EntityPage.tsx

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Search, Plus, Edit2, Trash2, RefreshCw } from 'lucide-react';
import { useEntity, useEntityCreate, useEntityUpdate, useEntityDelete } from '@/modules/admin/features/[feature]/[feature].hook';
import { Loader } from '@/shared/components/Loader';
import { toast } from 'sonner';

export function EntityPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | undefined>();
  
  // CRUD operations
  const { data, isLoading, reload } = useEntity({ search: searchTerm, status: statusFilter });
  const { create: createEntity, isLoading: isCreating } = useEntityCreate();
  const { update: updateEntity, isLoading: isUpdating } = useEntityUpdate();
  const { delete: deleteEntity, isLoading: isDeleting } = useEntityDelete();

  // Dialog states
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState<any>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  // Form state
  const [formData, setFormData] = useState({ name: '', description: '', status: 'active' });

  const handleCreate = async () => {
    if (!formData.name.trim()) {
      toast.error('Please enter a name');
      return;
    }
    try {
      await createEntity(formData);
      setFormData({ name: '', description: '', status: 'active' });
      setIsCreateDialogOpen(false);
      reload();
    } catch (error) {
      // Error handled in hook
    }
  };

  const handleUpdate = async () => {
    if (!selectedEntity?.id) return;
    try {
      await updateEntity(selectedEntity.id, formData);
      setIsEditDialogOpen(false);
      setSelectedEntity(null);
      reload();
    } catch (error) {
      // Error handled in hook
    }
  };

  const handleDelete = async () => {
    if (!selectedEntity?.id) return;
    try {
      await deleteEntity(selectedEntity.id);
      setDeleteConfirmOpen(false);
      setSelectedEntity(null);
      reload();
    } catch (error) {
      // Error handled in hook
    }
  };

  const openEdit = (entity: any) => {
    setSelectedEntity(entity);
    setFormData({ name: entity.name, description: entity.description, status: entity.status });
    setIsEditDialogOpen(true);
  };

  const openDelete = (entity: any) => {
    setSelectedEntity(entity);
    setDeleteConfirmOpen(true);
  };

  if (isLoading) return <Loader fullScreen />;

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Entities</h1>
          <p className="text-gray-600 mt-2">Manage all entities</p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Create New
        </Button>
      </div>

      {/* Search & Filter */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline" onClick={reload}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Entities</CardTitle>
        </CardHeader>
        <CardContent>
          {data.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No entities found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Name</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Description</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Status</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Created</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {data.map((entity: any) => (
                    <tr key={entity.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4 text-sm font-medium">{entity.name}</td>
                      <td className="px-4 py-4 text-sm text-gray-600">{entity.description}</td>
                      <td className="px-4 py-4">
                        <Badge variant={entity.status === 'active' ? 'default' : 'secondary'}>
                          {entity.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-600">
                        {new Date(entity.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => openEdit(entity)}>
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => openDelete(entity)}>
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Entity</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
            />
            <textarea
              placeholder="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
            />
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreate} disabled={isCreating}>
                {isCreating ? 'Creating...' : 'Create'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Entity</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
            />
            <textarea
              placeholder="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
            />
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleUpdate} disabled={isUpdating}>
                {isUpdating ? 'Updating...' : 'Update'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Entity?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{selectedEntity?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-2">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              {isDeleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
```

---

## Next Steps by Priority

### IMMEDIATE (Next 2-3 days) - Report Export + Audit Logs
1. Copy Template 1-4 above
2. Modify endpoint URLs and field names
3. Test in browser
4. Add to router

### THIS WEEK - Trust Registry + Org Members
1. Follow same pattern
2. Add tabs for different entity types
3. Add workflow buttons (approve, reject)
4. Add bulk actions

### NEXT WEEK - Low Priority Features
1. DID Management
2. 2FA Setup
3. Device Tracking
4. Verification Analytics

### CLEANUP - Remove deprecated endpoints
Update backend to remove legacy endpoints

---

## File Structure for New Features

```
frontend/src/modules/admin/features/[feature]/
├── [feature].api.ts          ← API functions
├── [feature].types.ts        ← TypeScript types
├── [feature].hook.ts         ← React hooks
├── [feature].form.tsx        ← Form component (optional)
└── index.ts                  ← Exports

frontend/src/pages/admin/
└── [Feature]Page.tsx         ← Main page component
```

---

## Testing Checklist

For each feature:
- [ ] API calls work (test in Network tab)
- [ ] Loading states show correctly
- [ ] Error messages display
- [ ] Success messages display
- [ ] Create button opens dialog
- [ ] Edit button loads data
- [ ] Delete button shows confirmation
- [ ] Search filters work
- [ ] Status filters work
- [ ] Date filters work (if applicable)
- [ ] Export button works (if applicable)
- [ ] Pagination works (if applicable)
- [ ] Mobile responsive
- [ ] Keyboard accessible
- [ ] No console errors
