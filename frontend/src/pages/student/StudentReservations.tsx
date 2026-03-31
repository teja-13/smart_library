import React, { useEffect, useState } from 'react';
import { Bookmark, BookOpen } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Reservation } from '../../types';
import { formatDate } from '../../utils';
import { SectionLoader } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { api } from '../../api';

export const StudentReservations = () => {
  const { user } = useAuth();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!user?._id) return;
      try {
        const res = await api.get(`/reservations/student/${user._id}`).catch(() => ({ data: [] }));
        setReservations(Array.isArray(res.data) ? res.data : res.data?.data || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  if (loading) return <SectionLoader />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold font-display text-[#f0f2f8]">My Reservations</h1>
        <p className="text-sm text-[#8b92a8] mt-1">Books you've reserved — you'll be notified when available</p>
      </div>

      {reservations.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No reservations"
          description="Browse books and reserve any that are currently unavailable."
          action={<a href="/student/books" className="btn-primary text-sm">Browse Books</a>}
        />
      ) : (
        <div className="space-y-3">
          {reservations.map(r => (
            <div key={r._id} className="card p-5 flex items-center gap-4">
              <div className="w-10 h-14 rounded-lg bg-gradient-to-br from-ink-700/60 to-ink-900/60 border border-ink-500/20 flex items-center justify-center flex-shrink-0">
                <BookOpen size={14} className="text-ink-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#f0f2f8] truncate">{r.book?.title || 'Book'}</p>
                <p className="text-xs text-[#8b92a8]">{r.book?.author}</p>
                <p className="text-[10px] text-[#4a5168] mt-1">Reserved on {formatDate(r.createdAt)}</p>
              </div>
              <div className="text-right">
                {r.position && <p className="text-xs text-[#8b92a8] mb-1">Queue position: <span className="text-ink-400 font-bold">#{r.position}</span></p>}
                <span className={
                  r.status === 'fulfilled' ? 'badge-success' :
                  r.status === 'cancelled' ? 'badge-danger' : 'badge-info'
                }>{r.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
