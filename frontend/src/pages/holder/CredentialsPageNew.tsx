import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useListHolderCredentials, useDeleteCredential, useArchiveCredential } from '@/modules/holder';
import { CredentialsList } from '@/modules/holder/features/credentials/components';
import { useToast } from '@/components/ui/use-toast';

export const CredentialsPageNew: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: credentials = [], isLoading } = useListHolderCredentials();
  const { mutate: deleteCredential, isPending: isDeleting } = useDeleteCredential();
  const { mutate: archiveCredential, isPending: isArchiving } = useArchiveCredential();

  const handleView = (id: string) => {
    navigate(`/holder/credentials/${id}`);
  };

  const handleShare = (id: string) => {
    navigate(`/holder/shares?credential=${id}`);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this credential?')) {
      deleteCredential(id, {
        onSuccess: () => {
          toast({
            title: 'Success',
            description: 'Credential deleted successfully',
          });
        },
        onError: (error) => {
          toast({
            title: 'Error',
            description: error.message || 'Failed to delete credential',
            variant: 'destructive',
          });
        },
      });
    }
  };

  const handleArchive = (id: string) => {
    archiveCredential(id, {
      onSuccess: () => {
        toast({
          title: 'Success',
          description: 'Credential archived successfully',
        });
      },
      onError: (error) => {
        toast({
          title: 'Error',
          description: error.message || 'Failed to archive credential',
          variant: 'destructive',
        });
      },
    });
  };

  const handleAddNew = () => {
    navigate('/holder/request-credential');
  };

  return (
    <CredentialsList
      credentials={credentials}
      isLoading={isLoading || isDeleting || isArchiving}
      onView={handleView}
      onShare={handleShare}
      onDelete={handleDelete}
      onArchive={handleArchive}
      onAddNew={handleAddNew}
    />
  );
};
