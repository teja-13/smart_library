import React, { useEffect, useState } from 'react';
import { BookOpen, Users, Clock, CheckSquare, TrendingUp, AlertTriangle } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatCard } from '../../components/ui/StatCard';
import { booksAPI, studentsAPI } from '../../api';
import { SectionLoader } from '../../components/ui/Spinner';
import { Link } from 'react-router-dom';

export const LibrarianDashboard = () => {
  const [stats, setStats] = useState({ books: 0, students: 0, pending: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      booksAPI.getAll().catch(() => ({ data: [] })),
      studentsAPI.getAll().catch(() => ({ data: [] })),
    ]).then(([booksRes, studentsRes]) => {
      const books = Array.isArray(booksRes.data) ? booksRes.data : (booksRes.data?.books || []);
      const studentsData = studentsRes.data;
      const students = Array.isArray(studentsData) ? studentsData : (studentsData?.students ?? []);
      const pending = students.filter((s: { approved?: boolean }) => !s.approved).length;
      setStats({ books: books.length, students: students.length, pending });
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardLayout><SectionLoader /></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="card p-6 bg-gradient-to-br from-amber-900/20 to-[#1c2333] border-amber-500/20">
          <div className="text-xs text-amber-400 font-medium mb-1">Librarian Portal</div>
          <h2 className="text-2xl font-bold text-[#f0f2f8]">Library Overview</h2>
          <p className="text-sm text-[#8b92a8] mt-1">Manage books, students, and daily operations</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Books" value={stats.books} icon={BookOpen} color="violet" />
          <StatCard label="Students" value={stats.students} icon={Users} color="blue" />
          <StatCard label="Pending Approvals" value={stats.pending} icon={Clock} color={stats.pending > 0 ? 'amber' : 'emerald'} />
          <StatCard label="Active Today" value="—" icon={TrendingUp} color="emerald" />
        </div>

        {stats.pending > 0 && (
          <div className="card p-5 border-amber-500/20 bg-amber-500/5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertTriangle size={18} className="text-amber-400" />
                <div>
                  <p className="text-sm font-semibold text-[#f0f2f8]">{stats.pending} student{stats.pending > 1 ? 's' : ''} awaiting approval</p>
                  <p className="text-xs text-[#8b92a8]">Review and approve student signups</p>
                </div>
              </div>
              <Link to="/librarian/students" className="btn-primary text-xs py-2 px-4">Review →</Link>
            </div>
          </div>
        )}

        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { to: '/librarian/books', icon: BookOpen, label: 'Manage Books', desc: 'Add, edit, and remove books', color: 'text-ink-400 bg-ink-500/10 border-ink-500/20' },
            { to: '/librarian/issue', icon: CheckSquare, label: 'Issue / Return', desc: 'Barcode or manual issue', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
            { to: '/librarian/students', icon: Users, label: 'Students', desc: 'Manage student accounts', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
          ].map(({ to, icon: Icon, label, desc, color }) => (
            <Link key={to} to={to} className="card card-hover p-5 flex gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center border flex-shrink-0 ${color}`}>
                <Icon size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#f0f2f8]">{label}</p>
                <p className="text-xs text-[#8b92a8] mt-0.5">{desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};
