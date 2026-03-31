import React, { useEffect, useState } from 'react';
import { DollarSign, CheckCircle, AlertCircle } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Table } from '../../components/ui/Table';
import { EmptyState } from '../../components/ui/EmptyState';
import { finesAPI } from '../../api';
import { Fine } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { formatDate, formatCurrency, getErrorMessage } from '../../utils';
import { SectionLoader } from '../../components/ui/Spinner';
import toast from 'react-hot-toast';

export const FinesPage = () => {
  const { user } = useAuth();
  const [fines, setFines] = useState<Fine[]>([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState<string | null>(null);

  const fetchFines = () => {
    if (!user?._id) return;
    finesAPI.getByStudent(user._id)
      .then(res => setFines(res.data || []))
      .catch(() => toast.error('Failed to load fines'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchFines(); }, [user]);

  const handlePay = async (id: string) => {
    setPaying(id);
    try {
      await finesAPI.pay(id);
      toast.success('Fine marked as paid!');
      fetchFines();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setPaying(null);
    }
  };

  const unpaidTotal = fines.filter(f => !f.paid).reduce((s, f) => s + f.amount, 0);

  const columns = [
    {
      key: 'book', header: 'Book',
      render: (row: Fine) => (
        <div>
          <p className="font-medium text-[#f0f2f8] text-sm">{row.issuedBook?.book?.title || '—'}</p>
          <p className="text-xs text-[#8b92a8]">{formatDate(row.createdAt)}</p>
        </div>
      )
    },
    { key: 'amount', header: 'Amount', render: (row: Fine) => <span className="font-mono font-semibold text-amber-400">{formatCurrency(row.amount)}</span> },
    {
      key: 'status', header: 'Status',
      render: (row: Fine) => row.paid
        ? <span className="badge-success"><CheckCircle size={11} /> Paid</span>
        : <span className="badge-warning"><AlertCircle size={11} /> Unpaid</span>
    },
    {
      key: 'action', header: '',
      render: (row: Fine) => !row.paid ? (
        <button onClick={() => handlePay(row._id)} disabled={paying === row._id}
          className="btn-primary text-xs py-1.5 px-3 disabled:opacity-60">
          {paying === row._id ? <span className="w-3 h-3 border border-white/20 border-t-white rounded-full animate-spin" /> : 'Pay'}
        </button>
      ) : <span className="text-xs text-[#4a5168]">{row.paidAt ? formatDate(row.paidAt) : '—'}</span>
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-5">
        {unpaidTotal > 0 && (
          <div className="card p-5 border-amber-500/20 bg-amber-500/5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                <AlertCircle size={18} className="text-amber-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#f0f2f8]">Outstanding Balance</p>
                <p className="text-xs text-[#8b92a8]">Please clear your fines to continue borrowing</p>
              </div>
            </div>
            <span className="text-2xl font-bold text-amber-400 font-mono">{formatCurrency(unpaidTotal)}</span>
          </div>
        )}

        <div className="card overflow-hidden">
          <div className="p-5 border-b border-white/[0.06] flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#f0f2f8]">Fine History</h3>
            <span className="badge-neutral">{fines.length} records</span>
          </div>
          {loading ? <SectionLoader /> : fines.length === 0 ? (
            <EmptyState icon={DollarSign} title="No fines!" description="Great job — you have no library fines." />
          ) : (
            <Table columns={columns} data={fines} keyExtractor={r => r._id} />
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};
