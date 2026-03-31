import React, { useEffect, useState } from 'react';
import { UserCog, Plus, Trash2, RefreshCw, Mail, User, Lock } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Table } from '../../components/ui/Table';
import { Modal } from '../../components/ui/Modal';
import { Avatar } from '../../components/ui/Avatar';
import { EmptyState } from '../../components/ui/EmptyState';
import { SectionLoader } from '../../components/ui/Spinner';
import { librariansAPI } from '../../api';
import { Librarian } from '../../types';
import { formatDate, getErrorMessage } from '../../utils';
import toast from 'react-hot-toast';

export const LibrarianManagementPage = () => {
  const [librarians, setLibrarians] = useState<Librarian[]>([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchLibrarians = () => {
    setLoading(true);
    librariansAPI.getAll()
      .then(res => setLibrarians(Array.isArray(res.data) ? res.data : []))
      .catch(() => toast.error('Failed to load librarians'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchLibrarians(); }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await librariansAPI.add(form);
      toast.success('Librarian added!');
      setAddOpen(false);
      setForm({ name: '', email: '', password: '' });
      fetchLibrarians();
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Remove this librarian?')) return;
    setDeleting(id);
    try {
      await librariansAPI.delete(id);
      toast.success('Librarian removed');
      fetchLibrarians();
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setDeleting(null); }
  };

  const columns = [
    {
      key: 'name', header: 'Librarian',
      render: (row: Librarian) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} size="sm" />
          <div>
            <p className="text-sm font-medium text-[#f0f2f8]">{row.name}</p>
            <p className="text-xs text-[#8b92a8]">{row.email}</p>
          </div>
        </div>
      )
    },
    { key: 'createdAt', header: 'Added', render: (r: Librarian) => <span className="text-xs">{r.createdAt ? formatDate(r.createdAt) : '—'}</span> },
    { key: 'role', header: 'Role', render: () => <span className="badge-warning">Librarian</span> },
    {
      key: 'actions', header: '',
      render: (r: Librarian) => (
        <button onClick={() => handleDelete(r._id)} disabled={deleting === r._id} className="btn-danger text-xs py-1.5 px-3">
          {deleting === r._id ? <span className="w-3 h-3 border border-red-400/30 border-t-red-400 rounded-full animate-spin" /> : <Trash2 size={13} />}
        </button>
      )
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#f0f2f8]">Librarians</h2>
            <p className="text-xs text-[#8b92a8] mt-0.5">{librarians.length} librarian{librarians.length !== 1 ? 's' : ''} registered</p>
          </div>
          <div className="flex gap-2">
            <button onClick={fetchLibrarians} className="btn-secondary text-sm"><RefreshCw size={14} /></button>
            <button onClick={() => setAddOpen(true)} className="btn-primary text-sm"><Plus size={15} /> Add Librarian</button>
          </div>
        </div>

        <div className="card overflow-hidden">
          {loading ? <SectionLoader /> : librarians.length === 0 ? (
            <EmptyState icon={UserCog} title="No librarians yet" description="Add a librarian to manage the library." action={<button onClick={() => setAddOpen(true)} className="btn-primary text-sm"><Plus size={14} /> Add Librarian</button>} />
          ) : (
            <Table columns={columns} data={librarians} keyExtractor={r => r._id} />
          )}
        </div>
      </div>

      <Modal open={addOpen} onClose={() => { setAddOpen(false); setForm({ name: '', email: '', password: '' }); }} title="Add Librarian" size="sm">
        <form onSubmit={handleAdd} className="space-y-4">
          {[
            { key: 'name', label: 'Full Name', icon: User, type: 'text', placeholder: 'Librarian name' },
            { key: 'email', label: 'Email', icon: Mail, type: 'email', placeholder: 'email@example.com' },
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
              {saving ? <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <><Plus size={15} /> Add</>}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};
