import React, { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}

export const EmptyState = ({ icon: Icon, title, description, action }: EmptyStateProps) => (
  <div className="flex flex-col items-center justify-center py-20 text-center">
    <div className="w-16 h-16 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center mb-4">
      <Icon size={24} className="text-[#4a5168]" />
    </div>
    <h3 className="text-sm font-semibold text-[#8b92a8] mb-1">{title}</h3>
    {description && <p className="text-xs text-[#4a5168] max-w-xs">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);
