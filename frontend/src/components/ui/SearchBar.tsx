import React from 'react';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}

export const SearchBar = ({ value, onChange, placeholder = 'Search...', className = '' }: SearchBarProps) => (
  <div className={`relative ${className}`}>
    <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4a5168]" />
    <input
      type="text"
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className="input pl-10 pr-10"
    />
    {value && (
      <button
        onClick={() => onChange('')}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4a5168] hover:text-[#8b92a8] transition-colors"
      >
        <X size={14} />
      </button>
    )}
  </div>
);
