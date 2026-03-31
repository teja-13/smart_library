import React from 'react';
import { Menu, Bell, Search, Moon } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Avatar } from '../ui/Avatar';

interface TopbarProps {
  title: string;
  onMenuClick: () => void;
}

export const Topbar = ({ title, onMenuClick }: TopbarProps) => {
  const { user } = useAuth();

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-white/[0.06] bg-[#0d1117]/80 backdrop-blur-xl sticky top-0 z-10">
      <div className="flex items-center gap-4">
        <button onClick={onMenuClick} className="p-2 rounded-xl hover:bg-white/[0.06] text-[#8b92a8] hover:text-[#f0f2f8] transition-all lg:hidden">
          <Menu size={18} />
        </button>
        <h1 className="text-sm font-semibold text-[#f0f2f8]">{title}</h1>
      </div>

      <div className="flex items-center gap-2">
        <button className="p-2 rounded-xl hover:bg-white/[0.06] text-[#8b92a8] hover:text-[#f0f2f8] transition-all relative">
          <Bell size={17} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-ink-500 rounded-full"></span>
        </button>
        <div className="flex items-center gap-2 pl-2 border-l border-white/[0.06]">
          <Avatar name={user?.name || 'U'} size="sm" />
          <div className="hidden sm:block">
            <div className="text-xs font-medium text-[#f0f2f8]">{user?.name}</div>
            <div className="text-[10px] text-[#4a5168] truncate max-w-[120px]">{user?.email}</div>
          </div>
        </div>
      </div>
    </header>
  );
};
