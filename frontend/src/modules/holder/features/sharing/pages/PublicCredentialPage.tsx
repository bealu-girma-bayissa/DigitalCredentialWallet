/**
 * Public Credential Page
 * Displays shared credentials without authentication
 */

import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { PublicCredentialView } from '../components/PublicCredentialView';

export const PublicCredentialPage: React.FC = () => {
  const { shareToken } = useParams<{ shareToken: string }>();

  if (!shareToken) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600">Invalid Share Link</h1>
          <p className="text-gray-600 mt-2">The credential share link is invalid or expired.</p>
        </div>
      </div>
    );
  }

  return <PublicCredentialView shareToken={shareToken} />;
};
