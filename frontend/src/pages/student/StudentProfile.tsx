import React from 'react';
import { User, Mail, Hash, Shield } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Avatar } from '../../components/ui/Avatar';
import { formatDate } from '../../utils';

export const StudentProfile = () => {
  const { user } = useAuth();
  if (!user) return null;

  const fields = [
    { icon: User, label: 'Full Name', value: user.name },
    { icon: Mail, label: 'Email Address', value: user.email },
    { icon: Hash, label: 'Roll Number', value: user.rollNumber || '—' },
    { icon: Shield, label: 'Role', value: 'Student' },
  ];

  return (
    <div className="space-y-6 animate-fade-in max-w-xl">
      <div>
        <h1 className="text-2xl font-bold font-display text-[#f0f2f8]">Profile</h1>
        <p className="text-sm text-[#8b92a8] mt-1">Your account information</p>
      </div>

      <div className="card p-6 flex items-center gap-5">
        <Avatar name={user.name} size="lg" />
        <div>
          <h2 className="text-base font-bold text-[#f0f2f8]">{user.name}</h2>
          <p className="text-sm text-[#8b92a8]">{user.email}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="badge-success">Approved</span>
            <span className="badge-info">Student</span>
          </div>
        </div>
      </div>

      <div className="card p-6 space-y-5">
        <h3 className="text-sm font-semibold text-[#f0f2f8]">Account Details</h3>
        {fields.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center flex-shrink-0">
              <Icon size={14} className="text-[#8b92a8]" />
            </div>
            <div>
              <p className="text-[10px] text-[#4a5168] uppercase tracking-wider font-medium">{label}</p>
              <p className="text-sm text-[#f0f2f8] font-medium">{value}</p>
            </div>
          </div>
        ))}
        {user.createdAt && (
          <div className="pt-4 border-t border-white/[0.04]">
            <p className="text-xs text-[#4a5168]">Member since {formatDate(user.createdAt)}</p>
          </div>
        )}
      </div>
    </div>
  );
};
