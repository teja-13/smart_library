import React, { useEffect, useState } from 'react';
import { BookOpen, Users, UserCog, ShieldCheck, TrendingUp, Activity } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatCard } from '../../components/ui/StatCard';
import { booksAPI, studentsAPI, librariansAPI, adminsAPI } from '../../api';
import { SectionLoader } from '../../components/ui/Spinner';
import { Link } from 'react-router-dom';

export const AdminDashboard = () => {
  const [stats, setStats] = useState({ books: 0, students: 0, librarians: 0, admins: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      booksAPI.getAll().catch(() => ({ data: [] })),
      studentsAPI.getAll().catch(() => ({ data: [] })),
      librariansAPI.getAll().catch(() => ({ data: [] })),
      adminsAPI.getAll().catch(() => ({ data: [] })),
    ]).then(([b, s, l, a]) => {
      const books = Array.isArray(b.data) ? b.data : (b.data?.books || []);
      setStats({
        books: books.length,
        students: Array.isArray(s.data) ? s.data.length : (s.data?.students?.length ?? 0),
        librarians: Array.isArray(l.data) ? l.data.length : 0,
        admins: Array.isArray(a.data) ? a.data.length : 0,
      });
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardLayout><SectionLoader /></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="card p-6 bg-gradient-to-br from-rose-900/20 to-[#1c2333] border-rose-500/20">
          <div className="text-xs text-rose-400 font-medium mb-1">Administrator</div>
          <h2 className="text-2xl font-bold text-[#f0f2f8]">System Overview</h2>
          <p className="text-sm text-[#8b92a8] mt-1">Full control over all library operations and user management</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Books" value={stats.books} icon={BookOpen} color="violet" />
          <StatCard label="Students" value={stats.students} icon={Users} color="blue" />
          <StatCard label="Librarians" value={stats.librarians} icon={UserCog} color="amber" />
          <StatCard label="Admins" value={stats.admins} icon={ShieldCheck} color="rose" />
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { to: '/admin/books', icon: BookOpen, label: 'Book Management', desc: 'Add, edit, delete books from catalog', color: 'text-ink-400 bg-ink-500/10 border-ink-500/20' },
            { to: '/admin/students', icon: Users, label: 'Student Management', desc: 'Approve, manage all student accounts', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
            { to: '/admin/librarians', icon: UserCog, label: 'Librarian Management', desc: 'Add and remove librarians', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
            { to: '/admin/admins', icon: ShieldCheck, label: 'Admin Management', desc: 'Manage administrator accounts', color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' },
            { to: '/admin/fines', icon: TrendingUp, label: 'Fine Management', desc: 'View and clear student fines', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
            { to: '/admin/books', icon: Activity, label: 'Reports', desc: 'View library activity and analytics', color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
          ].map(({ to, icon: Icon, label, desc, color }) => (
            <Link key={label} to={to} className="card card-hover p-5 flex gap-4">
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
