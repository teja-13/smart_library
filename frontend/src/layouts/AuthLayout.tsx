import React, { ReactNode } from 'react';
import { Library } from 'lucide-react';

export const AuthLayout = ({ children }: { children: ReactNode }) => (
  <div className="min-h-screen bg-[#0d1117] bg-grid flex items-center justify-center p-4 relative overflow-hidden">
    {/* Background orbs */}
    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-ink-600/10 rounded-full blur-3xl pointer-events-none" />
    <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-ink-800/10 rounded-full blur-3xl pointer-events-none" />

    <div className="w-full max-w-md relative z-10 animate-slide-up">
      {/* Logo */}
      <div className="flex items-center justify-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-2xl bg-ink-600 flex items-center justify-center shadow-glow">
          <Library size={20} className="text-white" />
        </div>
        <div>
          <div className="text-xl font-bold text-[#f0f2f8] tracking-tight">LibraryOS</div>
          <div className="text-xs text-[#4a5168]">Smart Library Management</div>
        </div>
      </div>
      {children}
    </div>
  </div>
);
