import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useHolderCredential } from '@/modules/holder';
import { CredentialDetail } from '@/modules/holder/features/credentials/components';
import { useToast } from '@/components/ui/use-toast';

export const CredentialDetailPageNew: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: credential, isLoading } = useHolderCredential(id || '');

  const handleBack = () => {
    navigate('/holder/credentials');
  };

  const handleShare = () => {
    navigate(`/holder/shares?credential=${id}`);
  };

  const handleDownload = () => {
    if (credential?.rendered_svg) {
      const element = document.createElement('a');
      const file = new Blob([credential.rendered_svg], { type: 'image/svg+xml' });
      element.href = URL.createObjectURL(file);
      element.download = `credential-${id}.svg`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      
      toast({
        title: 'Success',
        description: 'Credential downloaded successfully',
      });
    }
  };

  if (isLoading) {
    return <div className="text-center py-12">Loading credential...</div>;
  }

  if (!credential) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 mb-4">Credential not found</p>
        <button
          onClick={handleBack}
          className="text-blue-600 hover:underline"
        >
          Go back to credentials
        </button>
      </div>
    );
  }

  return (
    <CredentialDetail
      credential={credential}
      onBack={handleBack}
      onShare={handleShare}
      onDownload={handleDownload}
      isLoading={isLoading}
    />
  );
};
