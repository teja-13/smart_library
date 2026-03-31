import React from 'react';
import { clsx } from 'clsx';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' };

export const Spinner = ({ size = 'md', className }: SpinnerProps) => (
  <div className={clsx('animate-spin rounded-full border-2 border-white/10 border-t-ink-500', sizes[size], className)} />
);

export const PageLoader = () => (
  <div className="flex flex-col items-center justify-center min-h-screen gap-4">
    <Spinner size="lg" />
    <p className="text-sm text-[#8b92a8] animate-pulse-soft">Loading...</p>
  </div>
);

export const SectionLoader = () => (
  <div className="flex items-center justify-center py-20">
    <Spinner size="md" />
  </div>
);
