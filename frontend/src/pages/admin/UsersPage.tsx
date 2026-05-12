import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { 
  Search, 
  UserCheck, 
  UserX, 
  Filter,
  RefreshCw,
  Users as UsersIcon
} from 'lucide-react';
import { useUsers } from '@/modules/admin/features/users/users.hook';
import { usersApi } from '@/modules/admin/features/users/users.api';
import { Loader } from '@/shared/components/Loader';
import { toast } from 'sonner';

export function AdminUsersPage() {
  const [selectedRole, setSelectedRole] = useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [suspendConfirmDialog, setSuspendConfirmDialog] = useState<{ open: boolean; userId: string; userName: string }>({ open: false, userId: '', userName: '' });
  const [reactivateConfirmDialog, setReactivateConfirmDialog] = useState<{ open: boolean; userId: string; userName: string }>({ open: false, userId: '', userName: '' });
  const [isSuspending, setIsSuspending] = useState(false);
  
  const { users, isLoading, reload } = useUsers(selectedRole);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      toast.error('Please enter a National ID to search');
      return;
    }
    
    setIsSearching(true);
    try {
      const result = await usersApi.searchHolderByNationalId(searchQuery);
      toast.success('Holder found!');
      console.log('Search result:', result);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Holder not found');
    } finally {
      setIsSearching(false);
    }
  };

  const handleActivate = async (userId: string, nationalId: string) => {
    try {
      await usersApi.activateHolder(userId);
      toast.success(`Holder ${nationalId} activated successfully`);
      reload();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to activate holder');
    }
  };

  const handleDeactivate = async (userId: string, nationalId: string) => {
    try {
      await usersApi.deactivateHolder(userId);
      toast.success(`Holder ${nationalId} deactivated successfully`);
      reload();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to deactivate holder');
    }
  };

  const handleSuspendUser = async () => {
    if (!suspendConfirmDialog.userId) return;
    
    setIsSuspending(true);
    try {
      await usersApi.suspendUser(suspendConfirmDialog.userId);
      toast.success(`User ${suspendConfirmDialog.userName} suspended successfully`);
      setSuspendConfirmDialog({ open: false, userId: '', userName: '' });
      reload();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to suspend user');
    } finally {
      setIsSuspending(false);
    }
  };

  const handleReactivateUser = async () => {
    if (!reactivateConfirmDialog.userId) return;
    
    setIsSuspending(true);
    try {
      await usersApi.reactivateUser(reactivateConfirmDialog.userId);
      toast.success(`User ${reactivateConfirmDialog.userName} reactivated successfully`);
      setReactivateConfirmDialog({ open: false, userId: '', userName: '' });
      reload();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to reactivate user');
    } finally {
      setIsSuspending(false);
    }
  };

  const openSuspendDialog = (userId: string, userName: string) => {
    setSuspendConfirmDialog({ open: true, userId, userName });
  };

  const openReactivateDialog = (userId: string, userName: string) => {
    setReactivateConfirmDialog({ open: true, userId, userName });
  };

  const roleFilters = [
    { value: undefined, label: 'All Users', count: users.length },
    { value: 'holder', label: 'Holders' },
    { value: 'issuer', label: 'Issuers' },
    { value: 'verifier', label: 'Verifiers' },
    { value: 'admin', label: 'Admins' },
  ];

  const filteredUsers = users.filter(user => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      user.username?.toLowerCase().includes(query) ||
      user.email?.toLowerCase().includes(query) ||
      user.national_id?.toLowerCase().includes(query) ||
      user.phone_number?.toLowerCase().includes(query)
    );
  });

  if (isLoading) {
    return <Loader fullScreen />;
  }

  return (
    <div className="p-6 sm:p-8 lg:p-10">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">User Management</h1>
        <p className="text-slate-600 mt-1 sm:mt-2 text-sm sm:text-base">View, search, and manage system users</p>
      </div>

      {/* Search and Filters */}
      <Card className="mb-6 border border-slate-200 shadow-sm bg-white">
        <CardHeader className="border-b border-slate-100 bg-slate-50">
          <CardTitle className="flex items-center gap-2 text-lg sm:text-xl text-slate-900">
            <Filter size={20} />
            Search & Filter
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 flex gap-2">
              <Input
                placeholder="Search by National ID, email, phone, or username..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="flex-1"
              />
              <Button onClick={handleSearch} disabled={isSearching} className="w-full md:w-auto">
                {isSearching ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </Button>
            </div>
            <Button variant="outline" onClick={reload} className="w-full md:w-auto">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>

          {/* Role Filters */}
          <div className="flex flex-wrap gap-2 mt-4">
            {roleFilters.map((filter) => (
              <Button
                key={filter.label}
                variant={selectedRole === filter.value ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedRole(filter.value)}
              >
                {filter.label}
                {filter.count !== undefined && (
                  <Badge variant="secondary" className="ml-2">
                    {filter.count}
                  </Badge>
                )}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card className="border border-slate-200 shadow-sm bg-white">
        <CardHeader className="border-b border-slate-100 bg-slate-50">
          <CardTitle className="flex items-center gap-2 text-lg sm:text-xl text-slate-900">
            <UsersIcon size={20} />
            Users ({filteredUsers.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredUsers.length === 0 ? (
            <div className="text-center py-8 sm:py-12 text-slate-500">
              <UsersIcon className="h-10 sm:h-12 w-10 sm:w-12 mx-auto mb-4 text-slate-300" />
              <p>No users found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-2 sm:px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase">User</th>
                    <th className="px-2 sm:px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase hidden md:table-cell">National ID</th>
                    <th className="px-2 sm:px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase hidden lg:table-cell">Phone</th>
                    <th className="px-2 sm:px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase">Role</th>
                    <th className="px-2 sm:px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase">Status</th>
                    <th className="px-2 sm:px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-50">
                      <td className="px-2 sm:px-4 py-4">
                        <div>
                          <p className="font-medium text-slate-900 text-sm sm:text-base">
                            {user.identity?.full_name || user.username}
                          </p>
                          <p className="text-xs sm:text-sm text-slate-500">{user.email}</p>
                        </div>
                      </td>
                      <td className="px-2 sm:px-4 py-4 text-sm text-slate-900 hidden md:table-cell">
                        {user.national_id || '-'}
                      </td>
                      <td className="px-2 sm:px-4 py-4 text-sm text-slate-900 hidden lg:table-cell">
                        {user.phone_number || '-'}
                      </td>
                      <td className="px-2 sm:px-4 py-4">
                        <Badge
                          variant={
                            user.role === 'admin'
                              ? 'destructive'
                              : user.role === 'issuer'
                              ? 'default'
                              : 'secondary'
                          }
                        >
                          {user.role}
                        </Badge>
                      </td>
                      <td className="px-2 sm:px-4 py-4">
                        <Badge variant={user.is_active ? 'default' : 'secondary'}>
                          {user.is_active ? 'Active' : 'Suspended'}
                        </Badge>
                      </td>
                      <td className="px-2 sm:px-4 py-4">
                        <div className="flex gap-1 sm:gap-2 flex-wrap">
                          {user.role === 'holder' && (
                            <>
                              {user.is_active ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-xs px-2"
                                  onClick={() => handleDeactivate(user.id, user.national_id || '')}
                                >
                                  <UserX className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                                  <span className="hidden sm:inline">Deactivate</span>
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-xs px-2"
                                  onClick={() => handleActivate(user.id, user.national_id || '')}
                                >
                                  <UserCheck className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                                  <span className="hidden sm:inline">Activate</span>
                                </Button>
                              )}
                            </>
                          )}
                          {user.role !== 'holder' && (
                            <>
                              {user.is_active ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-xs px-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                                  onClick={() => openSuspendDialog(user.id, user.username || user.email || '')}
                                >
                                  <UserX className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                                  <span className="hidden sm:inline">Suspend</span>
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-xs px-2 text-green-600 hover:text-green-700 hover:bg-green-50"
                                  onClick={() => openReactivateDialog(user.id, user.username || user.email || '')}
                                >
                                  <UserCheck className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                                  <span className="hidden sm:inline">Reactivate</span>
                                </Button>
                              )}
                            </>
                          )}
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

      {/* Suspend Confirmation Dialog */}
      <AlertDialog open={suspendConfirmDialog.open} onOpenChange={(open) => setSuspendConfirmDialog({ ...suspendConfirmDialog, open })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Suspend User</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to suspend <span className="font-semibold">{suspendConfirmDialog.userName}</span>? This user will not be able to access the system until reactivated.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
            <p className="font-medium mb-1">This action will:</p>
            <ul className="list-disc list-inside space-y-1 ml-1">
              <li>Invalidate all active sessions</li>
              <li>Prevent future logins</li>
              <li>Preserve all historical data</li>
            </ul>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <AlertDialogCancel disabled={isSuspending}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleSuspendUser} 
              disabled={isSuspending}
              className="bg-red-600 hover:bg-red-700"
            >
              {isSuspending ? 'Suspending...' : 'Suspend User'}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reactivate Confirmation Dialog */}
      <AlertDialog open={reactivateConfirmDialog.open} onOpenChange={(open) => setReactivateConfirmDialog({ ...reactivateConfirmDialog, open })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reactivate User</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to reactivate <span className="font-semibold">{reactivateConfirmDialog.userName}</span>? This user will be able to access the system again.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-800">
            <p className="font-medium mb-1">This action will:</p>
            <ul className="list-disc list-inside space-y-1 ml-1">
              <li>Enable user login</li>
              <li>Restore system access</li>
              <li>Keep all existing data intact</li>
            </ul>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <AlertDialogCancel disabled={isSuspending}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleReactivateUser} 
              disabled={isSuspending}
              className="bg-green-600 hover:bg-green-700"
            >
              {isSuspending ? 'Reactivating...' : 'Reactivate User'}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
        <Card className="border border-slate-200 shadow-sm bg-white">
          <CardContent className="pt-4 sm:pt-6">
            <div className="text-center">
              <p className="text-xl sm:text-2xl font-bold text-slate-900">{users.length}</p>
              <p className="text-xs sm:text-sm text-slate-600">Total Users</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border border-emerald-200 shadow-sm bg-white">
          <CardContent className="pt-4 sm:pt-6">
            <div className="text-center">
              <p className="text-xl sm:text-2xl font-bold text-emerald-600">
                {users.filter(u => u.is_active).length}
              </p>
              <p className="text-xs sm:text-sm text-slate-600">Active</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border border-rose-200 shadow-sm bg-white">
          <CardContent className="pt-4 sm:pt-6">
            <div className="text-center">
              <p className="text-xl sm:text-2xl font-bold text-rose-600">
                {users.filter(u => !u.is_active).length}
              </p>
              <p className="text-xs sm:text-sm text-slate-600">Suspended</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border border-indigo-200 shadow-sm bg-white">
          <CardContent className="pt-4 sm:pt-6">
            <div className="text-center">
              <p className="text-xl sm:text-2xl font-bold text-indigo-600">
                {users.filter(u => u.role === 'holder').length}
              </p>
              <p className="text-xs sm:text-sm text-slate-600">Holders</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
