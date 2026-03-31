import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle, CreditCard } from 'lucide-react';
import { finesAPI } from '../../api';
import { Fine } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { formatDate, formatCurrency, getErrorMessage } from '../../utils';
import { SectionLoader } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import toast from 'react-hot-toast';

export const StudentFines = () => {
  const { user } = useAuth();
  const [fines, setFines] = useState<Fine[]>([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState<string | null>(null);

  const load = async () => {
    if (!user?._id) return;
    try {
      const res = await finesAPI.getByStudent(user._id);
      setFines(Array.isArray(res.data) ? res.data : res.data?.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [user]);

  const handlePay = async (fine: Fine) => {
    setPaying(fine._id);
    try {
      await finesAPI.pay(fine._id);
      toast.success('Fine paid successfully!');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setPaying(null);
    }
  };

  if (loading) return <SectionLoader />;

  const unpaid = fines.filter(f => !f.paid);
  const paid = fines.filter(f => f.paid);
  const totalUnpaid = unpaid.reduce((s, f) => s + f.amount, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold font-display text-[#f0f2f8]">My Fines</h1>
        <p className="text-sm text-[#8b92a8] mt-1">Track and pay your library fines</p>
      </div>

      {totalUnpaid > 0 && (
        <div className="card p-5 border-amber-500/20 bg-amber-500/5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
            <AlertCircle size={18} className="text-amber-400" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-amber-400">Outstanding Balance</p>
            <p className="text-xs text-[#8b92a8]">{unpaid.length} unpaid fine{unpaid.length !== 1 ? 's' : ''}</p>
          </div>
          <p className="text-2xl font-bold font-display text-amber-400">{formatCurrency(totalUnpaid)}</p>
        </div>
      )}

      {fines.length === 0 ? (
        <EmptyState icon={CheckCircle} title="No fines!" description="You have no library fines. Keep returning books on time." />
      ) : (
        <div className="space-y-3">
          {[...unpaid, ...paid].map(fine => (
            <div key={fine._id} className={`card p-5 flex items-center gap-4 ${!fine.paid ? 'border-amber-500/10' : ''}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${fine.paid ? 'bg-emerald-500/10' : 'bg-amber-500/10'}`}>
                {fine.paid
                  ? <CheckCircle size={18} className="text-emerald-400" />
                  : <CreditCard size={18} className="text-amber-400" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#f0f2f8] truncate">
                  {fine.issuedBook?.book?.title || 'Library Fine'}
                </p>
                <p className="text-xs text-[#8b92a8] mt-0.5">
                  {fine.paid ? `Paid on ${formatDate(fine.paidAt!)}` : `Issued ${formatDate(fine.createdAt)}`}
                </p>
              </div>
              <div className="text-right">
                <p className={`text-base font-bold font-display ${fine.paid ? 'text-[#8b92a8] line-through' : 'text-amber-400'}`}>
                  {formatCurrency(fine.amount)}
                </p>
                {!fine.paid && (
                  <button
                    onClick={() => handlePay(fine)}
                    disabled={paying === fine._id}
                    className="mt-2 btn-primary text-xs py-1.5 px-3 disabled:opacity-50"
                  >
                    {paying === fine._id ? 'Processing...' : 'Pay Now'}
                  </button>
                )}
                {fine.paid && <span className="badge-success text-[10px]">Paid</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
