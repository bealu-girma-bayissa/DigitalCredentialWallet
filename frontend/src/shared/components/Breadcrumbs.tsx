import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  // Don't show breadcrumbs on home/dashboard
  if (pathnames.length <= 1) {
    return null;
  }

  const formatBreadcrumb = (str: string) => {
    return str
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <nav className="flex items-center space-x-2 text-sm mb-6 px-6 sm:px-8 lg:px-10 pt-6">
      <Link
        to={`/${pathnames[0]}/dashboard`}
        className="flex items-center gap-1 text-slate-600 hover:text-indigo-600 transition-colors"
      >
        <Home className="h-4 w-4" />
        <span>Dashboard</span>
      </Link>

      {pathnames.slice(1).map((name, index) => {
        const routeTo = `/${pathnames.slice(0, index + 2).join('/')}`;
        const isLast = index === pathnames.length - 2;

        return (
          <React.Fragment key={name}>
            <ChevronRight className="h-4 w-4 text-slate-400" />
            {isLast ? (
              <span className="text-slate-900 font-medium">{formatBreadcrumb(name)}</span>
            ) : (
              <Link
                to={routeTo}
                className="text-slate-600 hover:text-indigo-600 transition-colors"
              >
                {formatBreadcrumb(name)}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
