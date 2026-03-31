import React, { useEffect, useState } from 'react';
import { Library, Clock, CheckCircle, XCircle } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { EmptyState } from '../../components/ui/EmptyState';
import { SectionLoader } from '../../components/ui/Spinner';
import { formatDate } from '../../utils';

export const ReservationsPage = () => {
  const [loading] = useState(false);
  const reservations: unknown[] = [];

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div>
          <h2 className="text-base font-semibold text-[#f0f2f8]">My Reservations</h2>
          <p className="text-xs text-[#8b92a8] mt-0.5">Books you've reserved or are in queue for</p>
        </div>

        {loading ? <SectionLoader /> : reservations.length === 0 ? (
          <EmptyState
            icon={Library}
            title="No reservations"
            description="Browse books and reserve any title you'd like to borrow."
          />
        ) : (
          <div className="grid gap-3">
            {reservations.map((res: any) => (
              <div key={res._id} className="card p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-ink-500/10 border border-ink-500/20 flex items-center justify-center">
                    <Library size={16} className="text-ink-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#f0f2f8]">{res.book?.title}</p>
                    <p className="text-xs text-[#8b92a8]">Reserved on {formatDate(res.createdAt)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {res.position && <span className="text-xs text-[#8b92a8]">Queue #{res.position}</span>}
                  {res.status === 'pending' && <span className="badge-warning"><Clock size={11} /> Pending</span>}
                  {res.status === 'fulfilled' && <span className="badge-success"><CheckCircle size={11} /> Fulfilled</span>}
                  {res.status === 'cancelled' && <span className="badge-danger"><XCircle size={11} /> Cancelled</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
