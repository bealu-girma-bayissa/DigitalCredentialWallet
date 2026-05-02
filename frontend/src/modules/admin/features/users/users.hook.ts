import { useState, useEffect } from 'react';
import { usersApi } from './users.api';
import { User } from './users.types';
import { toast } from 'sonner';

export function useUsers(role?: string) {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 25;

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const response = await usersApi.listUsers(currentPage, pageSize, role);
      setUsers(response.results || []);
      setTotalCount(response.count || 0);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load users');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [currentPage, role]);

  const updateUser = async (userId: string, updates: any) => {
    try {
      await usersApi.updateUser(userId, updates);
      toast.success('User updated successfully');
      await loadUsers();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update user');
      throw error;
    }
  };

  const deleteUser = async (userId: string) => {
    try {
      await usersApi.deleteUser(userId);
      toast.success('User deleted successfully');
      await loadUsers();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete user');
      throw error;
    }
  };

  return {
    users,
    isLoading,
    currentPage,
    totalCount,
    pageSize,
    setCurrentPage,
    reload: loadUsers,
    updateUser,
    deleteUser,
  };
}
