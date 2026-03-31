import React, { useEffect, useState } from 'react';
import { DollarSign, CheckCircle, AlertCircle, Search } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Table } from '../../components/ui/Table';
import { EmptyState } from '../../components/ui/EmptyState';
import { SectionLoader } from '../../components/ui/Spinner';
import { finesAPI, studentsAPI } from '../../api';
import { Fine, User } from '../../types';
import { formatDate, formatCurrency, getErrorMessage } from '../../utils';
import toast from 'react-hot-toast';

export const AdminFinesPage = () => {
  const [students, setStudents] = useState<User[]>([]);
  const [fines, setFines] = useState<Fine[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [search, setSearch] = useState('');
  const [paying, setPaying] = useState<string | null>(null);

  useEffect(() => {
    studentsAPI.getAll()
      .then(res => setStudents(Array.isArray(res.data) ? res.data : []))
      .catch(() => {})
      .finally(() => setLoadingStudents(false));
  }, []);

  const fetchFines = (studentId: string) => {
    if (!studentId) return;
    setLoading(true);
    finesAPI.getByStudent(studentId)
      .then(res => setFines(Array.isArray(res.data) ? res.data : []))
      .catch(() => toast.error('Failed to load fines'))
      .finally(() => setLoading(false));
  };

  const handleStudentChange = (id: string) => {
    setSelectedStudent(id);
    setFines([]);
    if (id) fetchFines(id);
  };

  const handlePay = async (id: string) => {
    setPaying(id);
    try {
      await finesAPI.pay(id);
      toast.success('Fine marked as paid!');
      if (selectedStudent) fetchFines(selectedStudent);
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setPaying(null); }
  };

  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase())
  );
  const unpaidTotal = fines.filter(f => !f.paid).reduce((s, f) => s + f.amount, 0);

  const columns = [
    {
      key: 'book', header: 'Book',
      render: (row: Fine) => (
        <div>
          <p className="text-sm font-medium text-[#f0f2f8]">{row.issuedBook?.book?.title || '—'}</p>
          <p className="text-xs text-[#8b92a8]">{formatDate(row.createdAt)}</p>
        </div>
      )
    },
    { key: 'amount', header: 'Amount', render: (r: Fine) => <span className="font-mono font-semibold text-amber-400">{formatCurrency(r.amount)}</span> },
    {
      key: 'status', header: 'Status',
      render: (r: Fine) => r.paid
        ? <span className="badge-success"><CheckCircle size={11} /> Paid</span>
        : <span className="badge-warning"><AlertCircle size={11} /> Unpaid</span>
    },
    {
      key: 'action', header: '',
      render: (r: Fine) => !r.paid ? (
        <button onClick={() => handlePay(r._id)} disabled={paying === r._id} className="btn-primary text-xs py-1.5 px-3 disabled:opacity-60">
          {paying === r._id ? <span className="w-3 h-3 border border-white/20 border-t-white rounded-full animate-spin" /> : 'Mark Paid'}
        </button>
      ) : <span className="text-xs text-[#4a5168]">Cleared</span>
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div className="card p-5 space-y-4">
          <h3 className="text-sm font-semibold text-[#f0f2f8]">Select Student</h3>
          <div className="relative">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4a5168]" />
            <input className="input pl-10" placeholder="Filter students…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="input" value={selectedStudent} onChange={e => handleStudentChange(e.target.value)}>
            <option value="">— Select a student —</option>
            {filteredStudents.map(s => (
              <option key={s._id} value={s._id}>{s.name} ({s.email})</option>
            ))}
          </select>
        </div>

        {selectedStudent && unpaidTotal > 0 && (
          <div className="card p-4 border-amber-500/20 bg-amber-500/5 flex items-center justify-between">
            <span className="text-sm text-[#f0f2f8]">Outstanding Balance</span>
            <span className="text-xl font-bold text-amber-400 font-mono">{formatCurrency(unpaidTotal)}</span>
          </div>
        )}

        {selectedStudent && (
          <div className="card overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.06]">
              <h3 className="text-sm font-semibold text-[#f0f2f8]">Fine Records</h3>
            </div>
            {loading ? <SectionLoader /> : fines.length === 0 ? (
              <EmptyState icon={DollarSign} title="No fines for this student" />
            ) : (
              <Table columns={columns} data={fines} keyExtractor={r => r._id} />
            )}
          </div>
        )}

        {!selectedStudent && (
          <EmptyState icon={DollarSign} title="Select a student" description="Choose a student above to view their fine history." />
        )}
      </div>
    </DashboardLayout>
  );
};
