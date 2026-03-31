import React, { useState, useEffect } from 'react';
import { BookMarked, CheckCircle, XCircle, RefreshCw, Filter } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Table } from '../../components/ui/Table';
import { Avatar } from '../../components/ui/Avatar';
import { EmptyState } from '../../components/ui/EmptyState';
import { SectionLoader } from '../../components/ui/Spinner';
import { reservationsAPI } from '../../api';
import { Reservation } from '../../types';
import { formatDate, getErrorMessage } from '../../utils';
import toast from 'react-hot-toast';

type StatusFilter = 'all' | 'pending' | 'fulfilled' | 'cancelled';

export const ReservationsManagementPage = () => {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('pending');
  const [accepting, setAccepting] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState<string | null>(null);

  const fetchReservations = () => {
    setLoading(true);
    const statusParam = statusFilter === 'all' ? undefined : statusFilter;
    reservationsAPI.getAll(statusParam)
      .then(res => setReservations(Array.isArray(res.data) ? res.data : []))
      .catch(() => toast.error('Failed to load reservations'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchReservations(); }, [statusFilter]);

  const handleAccept = async (id: string) => {
    setAccepting(id);
    try {
      await reservationsAPI.accept(id);
      toast.success('Reservation accepted!');
      fetchReservations();
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setAccepting(null); }
  };

  const handleCancel = async (id: string) => {
    if (!confirm('Cancel this reservation?')) return;
    setCancelling(id);
    try {
      await reservationsAPI.cancel(id);
      toast.success('Reservation cancelled');
      fetchReservations();
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setCancelling(null); }
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'pending':    return <span className="badge-warning">⏳ Pending</span>;
      case 'fulfilled':  return <span className="badge-success"><CheckCircle size={11} /> Fulfilled</span>;
      case 'cancelled':  return <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20 flex items-center gap-1 w-fit"><XCircle size={11} /> Cancelled</span>;
      default:           return <span className="badge-neutral">{status}</span>;
    }
  };

  const columns = [
    {
      key: 'student', header: 'Student',
      render: (row: Reservation) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.student?.name ?? '?'} size="sm" />
          <div>
            <p className="text-sm font-medium text-[#f0f2f8]">{row.student?.name}</p>
            <p className="text-xs text-[#8b92a8]">{row.student?.email}</p>
            {row.student?.rollNumber && (
              <p className="text-xs text-[#8b92a8] font-mono">{row.student.rollNumber}</p>
            )}
          </div>
        </div>
      )
    },
    {
      key: 'book', header: 'Book',
      render: (row: Reservation) => (
        <div>
          <p className="text-sm font-medium text-[#f0f2f8]">{row.book?.title}</p>
          <p className="text-xs text-[#8b92a8]">{row.book?.author}</p>
          <p className="text-xs text-[#8b92a8] font-mono">{row.book?.isbn}</p>
        </div>
      )
    },
    {
      key: 'createdAt', header: 'Requested',
      render: (r: Reservation) => <span className="text-xs text-[#8b92a8]">{formatDate(r.createdAt)}</span>
    },
    {
      key: 'status', header: 'Status',
      render: (r: Reservation) => statusBadge(r.status)
    },
    {
      key: 'actions', header: '',
      render: (r: Reservation) => r.status === 'pending' ? (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleAccept(r._id)}
            disabled={accepting === r._id}
            className="btn-primary text-xs py-1.5 px-3 disabled:opacity-60"
          >
            {accepting === r._id
              ? <span className="w-3 h-3 border border-white/20 border-t-white rounded-full animate-spin" />
              : <><CheckCircle size={12} /> Accept</>}
          </button>
          <button
            onClick={() => handleCancel(r._id)}
            disabled={cancelling === r._id}
            className="btn-danger text-xs py-1.5 px-3"
          >
            {cancelling === r._id
              ? <span className="w-3 h-3 border border-red-400/30 border-t-red-400 rounded-full animate-spin" />
              : <XCircle size={13} />}
          </button>
        </div>
      ) : null
    },
  ];

  const filterOptions: { label: string; value: StatusFilter }[] = [
    { label: 'Pending', value: 'pending' },
    { label: 'All', value: 'all' },
    { label: 'Fulfilled', value: 'fulfilled' },
    { label: 'Cancelled', value: 'cancelled' },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-[#8b92a8]" />
            <span className="text-sm text-[#8b92a8]">Filter:</span>
            <div className="flex gap-1">
              {filterOptions.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setStatusFilter(opt.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                    statusFilter === opt.value
                      ? 'border-ink-500/40 bg-ink-500/10 text-ink-400'
                      : 'border-white/[0.06] text-[#8b92a8] hover:text-[#f0f2f8]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
          <button onClick={fetchReservations} className="btn-secondary text-sm">
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        <div className="card overflow-hidden">
          <div className="px-5 py-4 border-b border-white/[0.06] flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#f0f2f8]">
              {statusFilter === 'all' ? 'All Reservations' : `${statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)} Reservations`}
            </h3>
            <span className="badge-neutral">{reservations.length} total</span>
          </div>

          {loading ? (
            <SectionLoader />
          ) : reservations.length === 0 ? (
            <EmptyState icon={BookMarked} title="No reservations found" />
          ) : (
            <Table columns={columns} data={reservations} keyExtractor={r => r._id} />
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};
