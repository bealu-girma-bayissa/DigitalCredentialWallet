import React from 'react';
import { Outlet } from 'react-router-dom';

interface BaseLayoutProps {
  children?: React.ReactNode;
}

/**
 * BaseLayout - Minimal layout wrapper
 */
export const BaseLayout: React.FC<BaseLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-background">
      {children || <Outlet />}
    </div>
  );
};
