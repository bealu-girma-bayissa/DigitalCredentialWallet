import React from 'react';

interface VerifierPageShellProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: 'md' | 'lg' | 'xl' | 'full';
}

const widthClass = {
  md: 'max-w-3xl',
  lg: 'max-w-4xl',
  xl: 'max-w-[1280px]',
  full: 'max-w-[1400px]',
};

export function VerifierPageShell({
  title,
  description,
  children,
  maxWidth = 'xl',
}: VerifierPageShellProps) {
  return (
    <div className="min-h-full bg-[#F7F5F0] pb-16 font-sans text-[#1A2820]">
      <div className={`mx-auto px-4 sm:px-6 lg:px-10 py-8 ${widthClass[maxWidth]}`}>
        <div className="mb-8">
          <p className="text-[#D4A953] text-xs font-bold uppercase tracking-widest mb-1">
            Verifier Portal
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1A2820] tracking-tight">{title}</h1>
          {description && (
            <p className="text-[#7A8580] text-sm sm:text-base mt-2 max-w-2xl">{description}</p>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
