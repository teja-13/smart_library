import React, { useEffect, useState } from 'react';
import { ShieldCheck, Plus, Mail, User, Lock } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Modal } from '../../components/ui/Modal';
import { Avatar } from '../../components/ui/Avatar';
import { EmptyState } from '../../components/ui/EmptyState';
import { SectionLoader } from '../../components/ui/Spinner';
import { adminsAPI } from '../../api';
import { Admin } from '../../types';
import { getErrorMessage } from '../../utils';
import toast from 'react-hot-toast';

export const AdminManagementPage = () => {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [saving, setSaving] = useState(false);

  const fetchAdmins = () => {
    setLoading(true);
    adminsAPI.getAll()
      .then(res => setAdmins(Array.isArray(res.data) ? res.data : []))
      .catch(() => toast.error('Failed to load admins'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAdmins(); }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminsAPI.add(form);
      toast.success('Admin added!');
      setAddOpen(false);
      setForm({ name: '', email: '', password: '' });
      fetchAdmins();
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setSaving(false); }
  };

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#f0f2f8]">Administrators</h2>
            <p className="text-xs text-[#8b92a8] mt-0.5">{admins.length} admin{admins.length !== 1 ? 's' : ''} registered</p>
          </div>
          <button onClick={() => setAddOpen(true)} className="btn-primary text-sm"><Plus size={15} /> Add Admin</button>
        </div>

        <div className="card overflow-hidden">
          {loading ? <SectionLoader /> : admins.length === 0 ? (
            <EmptyState icon={ShieldCheck} title="No admins found" />
          ) : (
            <div className="divide-y divide-white/[0.04]">
              {admins.map(admin => (
                <div key={admin._id} className="flex items-center justify-between p-4 hover:bg-white/[0.02] transition-colors">
                  <div className="flex items-center gap-3">
                    <Avatar name={admin.name} size="sm" />
                    <div>
                      <p className="text-sm font-medium text-[#f0f2f8]">{admin.name}</p>
                      <p className="text-xs text-[#8b92a8]">{admin.email}</p>
                    </div>
                  </div>
                  <span className="badge-danger"><ShieldCheck size={11} /> Admin</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal open={addOpen} onClose={() => { setAddOpen(false); setForm({ name: '', email: '', password: '' }); }} title="Add Administrator" size="sm">
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400">
            ⚠ Admins have full system access. Add with caution.
          </div>
          {[
            { key: 'name', label: 'Full Name', icon: User, type: 'text', placeholder: 'Admin name' },
            { key: 'email', label: 'Email', icon: Mail, type: 'email', placeholder: 'admin@example.com' },
            { key: 'password', label: 'Password', icon: Lock, type: 'password', placeholder: '••••••••' },
          ].map(({ key, label, icon: Icon, type, placeholder }) => (
            <div key={key}>
              <label className="label">{label}</label>
              <div className="relative">
                <Icon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4a5168]" />
                <input type={type} required className="input pl-10" placeholder={placeholder}
                  value={(form as Record<string, string>)[key]}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} />
              </div>
            </div>
          ))}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setAddOpen(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center disabled:opacity-60">
              {saving ? <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <><Plus size={15} /> Add Admin</>}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};
