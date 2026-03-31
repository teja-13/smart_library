import React, { useState, useEffect } from 'react';
import { Users, CheckCircle, Trash2, Clock, RefreshCw, Search } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Table } from '../../components/ui/Table';
import { Avatar } from '../../components/ui/Avatar';
import { EmptyState } from '../../components/ui/EmptyState';
import { SectionLoader } from '../../components/ui/Spinner';
import { studentsAPI } from '../../api';
import { User } from '../../types';
import { formatDate, getErrorMessage } from '../../utils';
import toast from 'react-hot-toast';

export const StudentManagementPage = () => {
  const [students, setStudents] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [approving, setApproving] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchStudents = () => {
    setLoading(true);
    studentsAPI.getAll()
      .then(res => {
        // Backend returns { students: [...], total: N }
        const data = res.data;
        const list = Array.isArray(data) ? data : (data.students ?? []);
        setStudents(list);
      })
      .catch(() => toast.error('Failed to load students'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchStudents(); }, []);

  const handleApprove = async (id: string) => {
    setApproving(id);
    try {
      await studentsAPI.approve(id);
      toast.success('Student approved!');
      fetchStudents();
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setApproving(null); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Remove this student?')) return;
    setDeleting(id);
    try {
      await studentsAPI.delete(id);
      toast.success('Student removed');
      fetchStudents();
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setDeleting(null); }
  };

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase()) ||
    (s.rollNumber || '').toLowerCase().includes(search.toLowerCase())
  );
  const pending = filtered.filter(s => !s.approved);
  const approved = filtered.filter(s => s.approved);

  const columns = [
    {
      key: 'name', header: 'Student',
      render: (row: User) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} size="sm" />
          <div>
            <p className="text-sm font-medium text-[#f0f2f8]">{row.name}</p>
            <p className="text-xs text-[#8b92a8]">{row.email}</p>
          </div>
        </div>
      )
    },
    { key: 'rollNumber', header: 'Roll No', render: (r: User) => <span className="font-mono text-xs text-[#8b92a8]">{r.rollNumber || '—'}</span> },
    { key: 'createdAt', header: 'Joined', render: (r: User) => <span className="text-xs">{r.createdAt ? formatDate(r.createdAt) : '—'}</span> },
    {
      key: 'status', header: 'Status',
      render: (r: User) => r.approved
        ? <span className="badge-success"><CheckCircle size={11} /> Approved</span>
        : <span className="badge-warning"><Clock size={11} /> Pending</span>
    },
    {
      key: 'actions', header: '',
      render: (r: User) => (
        <div className="flex items-center gap-2">
          {!r.approved && (
            <button onClick={() => handleApprove(r._id)} disabled={approving === r._id}
              className="btn-primary text-xs py-1.5 px-3 disabled:opacity-60">
              {approving === r._id ? <span className="w-3 h-3 border border-white/20 border-t-white rounded-full animate-spin" /> : <><CheckCircle size={12} /> Approve</>}
            </button>
          )}
          <button onClick={() => handleDelete(r._id)} disabled={deleting === r._id}
            className="btn-danger text-xs py-1.5 px-3">
            {deleting === r._id ? <span className="w-3 h-3 border border-red-400/30 border-t-red-400 rounded-full animate-spin" /> : <Trash2 size={13} />}
          </button>
        </div>
      )
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4a5168]" />
            <input className="input pl-10" placeholder="Search students…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button onClick={fetchStudents} className="btn-secondary text-sm"><RefreshCw size={14} /> Refresh</button>
        </div>

        {/* Pending approvals */}
        {pending.length > 0 && (
          <div className="card overflow-hidden border-amber-500/20">
            <div className="px-5 py-4 border-b border-amber-500/20 bg-amber-500/5 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-amber-400">⏳ Pending Approvals</h3>
              <span className="badge-warning">{pending.length}</span>
            </div>
            <Table columns={columns} data={pending} keyExtractor={r => r._id} loading={loading} />
          </div>
        )}

        {/* All students */}
        <div className="card overflow-hidden">
          <div className="px-5 py-4 border-b border-white/[0.06] flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#f0f2f8]">All Students</h3>
            <span className="badge-neutral">{filtered.length} total</span>
          </div>
          {loading ? <SectionLoader /> : filtered.length === 0 ? (
            <EmptyState icon={Users} title="No students found" />
          ) : (
            <Table columns={columns} data={approved} keyExtractor={r => r._id} />
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};
