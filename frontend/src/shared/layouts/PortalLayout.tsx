import React from 'react';
import { Outlet } from 'react-router-dom';

/**
 * PortalLayout - Generic layout wrapper for all portals
 * Each portal can have its own specific layout, but this provides a base
 */
export const PortalLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      <Outlet />
    </div>
  );
};
