import React, { useState } from 'react';
import { User, Mail, Hash, Shield, Edit2, Check } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Avatar } from '../../components/ui/Avatar';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

export const ProfilePage = () => {
  const { user } = useAuth();
  const [editing] = useState(false);

  return (
    <DashboardLayout>
      <div className="max-w-2xl space-y-5">
        {/* Profile card */}
        <div className="card p-6">
          <div className="flex items-start gap-5">
            <Avatar name={user?.name || 'U'} size="lg" />
            <div className="flex-1">
              <h2 className="text-xl font-bold text-[#f0f2f8]">{user?.name}</h2>
              <p className="text-sm text-[#8b92a8]">{user?.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="badge-info capitalize">{user?.role}</span>
                {user?.approved && <span className="badge-success"><Check size={11} /> Approved</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="card p-6 space-y-4">
          <h3 className="text-sm font-semibold text-[#f0f2f8]">Account Details</h3>
          {[
            { icon: User, label: 'Full Name', value: user?.name },
            { icon: Mail, label: 'Email Address', value: user?.email },
            { icon: Hash, label: 'Roll Number', value: user?.rollNumber || '—' },
            { icon: Shield, label: 'Role', value: user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : '—' },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-4 py-3 border-b border-white/[0.04] last:border-0">
              <div className="w-8 h-8 rounded-lg bg-white/[0.04] flex items-center justify-center flex-shrink-0">
                <Icon size={14} className="text-[#8b92a8]" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-[#4a5168]">{label}</p>
                <p className="text-sm font-medium text-[#f0f2f8] mt-0.5">{value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="card p-5 border-red-500/20 bg-red-500/5">
          <h4 className="text-sm font-semibold text-red-400 mb-1">Account Status</h4>
          <p className="text-xs text-[#8b92a8]">
            {user?.approved ? 'Your account is active and you can borrow books.' : 'Your account is pending approval from a librarian.'}
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
};
