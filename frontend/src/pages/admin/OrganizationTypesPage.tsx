import React, { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/components/ui/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { baseClient } from '@/core/api/baseClient';
interface OrganizationType {
  id: string;
  name: string;
  description: string;
  is_active: boolean;
  created_at: string;
}

// Ensure the endpoint hits GET /api/organizations/register/types/
const fetchOrganizationTypes = async (): Promise<OrganizationType[]> => {
  const response = await baseClient.get('/organizations/register/types/');
  return response.data.data || [];
};

const createOrganizationType = async (data: { name: string; description: string; is_active: boolean }) => {
  const response = await baseClient.post('/organizations/types/', data);
  return response.data;
};

export const AdminOrganizationTypesPage: React.FC = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '', is_active: true });

  const { data: orgTypes, isLoading, error } = useQuery({
    queryKey: ['organizationTypes'],
    queryFn: fetchOrganizationTypes,
  });

  const mutation = useMutation({
    mutationFn: createOrganizationType,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizationTypes'] });
      setIsDialogOpen(false);
      setFormData({ name: '', description: '', is_active: true });
      toast({ title: 'Success', description: 'Organization type created successfully.' });
    },
    onError: (err: any) => {
      toast({
        title: 'Error',
        description: err?.response?.data?.detail || 'Failed to create organization type.',
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) {
      toast({ title: 'Validation Error', description: 'Name is required.', variant: 'destructive' });
      return;
    }
    mutation.mutate(formData);
  };

  return (
    <div className="p-6 sm:p-8 lg:p-10 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Organization Types</h1>
          <p className="text-slate-600 mt-2">Manage the types of organizations that can register.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Type
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Organization Type</DialogTitle>
              <DialogDescription>
                Define a new organization type.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  placeholder="e.g. University"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  placeholder="Optional description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="is_active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                />
                <Label htmlFor="is_active">Active</Label>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={mutation.isPending}>
                  {mutation.isPending ? 'Saving...' : 'Save'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="mt-6 border border-slate-200 shadow-sm bg-white">
        <CardHeader className="border-b border-slate-100 bg-slate-50">
          <CardTitle className="text-slate-900">Existing Types</CardTitle>
          <CardDescription className="text-slate-600">All configured organization types available for registration.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center p-8 text-slate-600">Loading...</div>
          ) : error ? (
            <div className="text-rose-600 bg-rose-50 border border-rose-200 rounded-lg p-4">Failed to load organization types.</div>
          ) : !orgTypes || orgTypes.length === 0 ? (
            <div className="text-center p-8 text-slate-500">No organization types found.</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orgTypes.map((type) => (
                  <TableRow key={type.id || type.name}>
                    <TableCell className="font-medium">{type.name}</TableCell>
                    <TableCell>{type.description || '-'}</TableCell>
                    <TableCell>
                      {type.is_active ? (
                        <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-xs font-medium rounded-full border border-emerald-200">Active</span>
                      ) : (
                        <span className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-medium rounded-full border border-slate-200">Inactive</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};