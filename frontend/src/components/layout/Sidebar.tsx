import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen, LayoutDashboard, Users, UserCog, LogOut,
  Library, BookMarked, DollarSign, ScanLine, Settings,
  ShieldCheck, Bell, ChevronRight
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Avatar } from '../ui/Avatar';
import { clsx } from 'clsx';

const studentNav = [
  { to: '/student', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/student/books', icon: BookOpen, label: 'Browse Books' },
  { to: '/student/my-books', icon: BookMarked, label: 'My Books' },
  { to: '/student/fines', icon: DollarSign, label: 'Fines' },
  { to: '/student/reservations', icon: Library, label: 'Reservations' },
  { to: '/student/profile', icon: Settings, label: 'Profile' },
];

const librarianNav = [
  { to: '/librarian', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/librarian/books', icon: BookOpen, label: 'Books' },
  { to: '/librarian/issue', icon: ScanLine, label: 'Issue / Return' },
  { to: '/librarian/students', icon: Users, label: 'Students' },
  { to: '/librarian/reservations', icon: BookMarked, label: 'Reservations' },
];

const adminNav = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/books', icon: BookOpen, label: 'Books' },
  { to: '/admin/students', icon: Users, label: 'Students' },
  { to: '/admin/librarians', icon: UserCog, label: 'Librarians' },
  { to: '/admin/admins', icon: ShieldCheck, label: 'Admins' },
  { to: '/admin/fines', icon: DollarSign, label: 'Fines' },
  { to: '/admin/reservations', icon: BookMarked, label: 'Reservations' },
];

interface SidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export const Sidebar = ({ mobileOpen, onMobileClose }: SidebarProps) => {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = role === 'student' ? studentNav : role === 'librarian' ? librarianNav : adminNav;

  const roleLabel = role === 'admin' ? 'Administrator' : role === 'librarian' ? 'Librarian' : 'Student';
  const roleBadgeClass = role === 'admin' ? 'badge-danger' : role === 'librarian' ? 'badge-warning' : 'badge-info';

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm lg:hidden" onClick={onMobileClose} />
      )}

      <aside className={clsx(
        'fixed top-0 left-0 h-full w-64 z-30 flex flex-col',
        'bg-[#161b27] border-r border-white/[0.06]',
        'transition-transform duration-300 ease-out',
        mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-white/[0.06]">
          <div className="w-8 h-8 rounded-xl bg-ink-600 flex items-center justify-center shadow-glow-sm">
            <Library size={16} className="text-white" />
          </div>
          <div>
            <div className="text-sm font-bold text-[#f0f2f8] tracking-tight">LibraryOS</div>
            <div className="text-[10px] text-[#4a5168] font-mono">v2.0</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          <div className="px-3 mb-3">
            <span className="text-[10px] font-semibold text-[#4a5168] uppercase tracking-widest">Navigation</span>
          </div>
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to.split('/').length === 2}
              onClick={onMobileClose}
              className={({ isActive }) =>
                clsx('sidebar-link', isActive && 'sidebar-link-active')
              }
            >
              <Icon size={16} />
              <span>{label}</span>
              <ChevronRight size={13} className="ml-auto opacity-30" />
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div className="p-4 border-t border-white/[0.06]">
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/[0.04] transition-all">
            <Avatar name={user?.name || 'U'} size="sm" />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-[#f0f2f8] truncate">{user?.name}</div>
              <div className={`${roleBadgeClass} mt-0.5 w-fit`} style={{ fontSize: '9px', padding: '1px 6px' }}>
                {roleLabel}
              </div>
            </div>
            <button onClick={handleLogout} className="p-1.5 rounded-lg hover:bg-red-500/10 text-[#4a5168] hover:text-red-400 transition-all" title="Logout">
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
