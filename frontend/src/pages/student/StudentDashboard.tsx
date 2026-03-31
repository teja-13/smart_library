import React, { useEffect, useState } from 'react';
import { BookOpen, BookMarked, DollarSign, Clock, TrendingUp, Library } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatCard } from '../../components/ui/StatCard';
import { useAuth } from '../../contexts/AuthContext';
import { booksAPI, finesAPI } from '../../api';
import { IssuedBook, Fine } from '../../types';
import { formatDate, isOverdue } from '../../utils';
import { SectionLoader } from '../../components/ui/Spinner';
import { Link } from 'react-router-dom';

export const StudentDashboard = () => {
  const { user } = useAuth();
  const [issuedBooks, setIssuedBooks] = useState<IssuedBook[]>([]);
  const [fines, setFines] = useState<Fine[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?._id) return;
    Promise.all([
      booksAPI.getAll().catch(() => ({ data: [] })),
      finesAPI.getByStudent(user._id).catch(() => ({ data: [] })),
    ]).then(([, finesRes]) => {
      setFines(finesRes.data || []);
    }).finally(() => setLoading(false));
  }, [user]);

  const unpaidFines = fines.filter(f => !f.paid);
  const totalFine = unpaidFines.reduce((s, f) => s + f.amount, 0);
  const overdueCount = issuedBooks.filter(b => isOverdue(b.dueDate) && b.status !== 'returned').length;

  if (loading) return <DashboardLayout><SectionLoader /></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome */}
        <div className="card p-6 bg-gradient-to-br from-ink-900/60 to-[#1c2333] border-ink-500/20 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-48 h-48 bg-ink-500/5 rounded-full blur-2xl pointer-events-none" />
          <div className="relative z-10">
            <div className="text-xs text-ink-400 font-medium mb-1">Welcome back 👋</div>
            <h2 className="text-2xl font-bold text-[#f0f2f8]">{user?.name}</h2>
            <p className="text-sm text-[#8b92a8] mt-1">Roll No: <span className="font-mono text-[#f0f2f8]">{user?.rollNumber || '—'}</span></p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Books Issued" value={issuedBooks.filter(b => b.status === 'issued').length} icon={BookMarked} color="violet" />
          <StatCard label="Overdue" value={overdueCount} icon={Clock} color={overdueCount > 0 ? 'rose' : 'emerald'} />
          <StatCard label="Pending Fines" value={`₹${totalFine}`} icon={DollarSign} color={totalFine > 0 ? 'amber' : 'emerald'} />
          <StatCard label="Total Borrowed" value={issuedBooks.length} icon={TrendingUp} color="blue" />
        </div>

        {/* Quick actions */}
        <div>
          <h3 className="text-sm font-semibold text-[#f0f2f8] mb-3">Quick Actions</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { to: '/student/books', icon: BookOpen, label: 'Browse Books', color: 'text-ink-400 bg-ink-500/10 border-ink-500/20' },
              { to: '/student/my-books', icon: BookMarked, label: 'My Books', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
              { to: '/student/fines', icon: DollarSign, label: 'View Fines', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
              { to: '/student/reservations', icon: Library, label: 'Reservations', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
            ].map(({ to, icon: Icon, label, color }) => (
              <Link key={to} to={to} className="card card-hover p-4 flex flex-col items-center gap-3 text-center">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${color}`}>
                  <Icon size={18} />
                </div>
                <span className="text-xs font-medium text-[#f0f2f8]">{label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent fines */}
        {unpaidFines.length > 0 && (
          <div className="card p-5 border-amber-500/20 bg-amber-500/5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-amber-400">⚠ Pending Fines</h3>
              <Link to="/student/fines" className="text-xs text-[#8b92a8] hover:text-[#f0f2f8]">View all →</Link>
            </div>
            <div className="space-y-2">
              {unpaidFines.slice(0, 3).map(fine => (
                <div key={fine._id} className="flex items-center justify-between py-2 border-b border-white/[0.04] last:border-0">
                  <div>
                    <p className="text-xs font-medium text-[#f0f2f8]">{fine.issuedBook?.book?.title || 'Book'}</p>
                    <p className="text-xs text-[#8b92a8]">{formatDate(fine.createdAt)}</p>
                  </div>
                  <span className="badge-warning">₹{fine.amount}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
