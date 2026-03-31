import React, { useState, ReactNode } from 'react';
import { Sidebar } from '../components/layout/Sidebar';
import { Topbar } from '../components/layout/Topbar';
import { useLocation } from 'react-router-dom';

const routeTitles: Record<string, string> = {
  '/student': 'Dashboard', '/student/books': 'Browse Books', '/student/my-books': 'My Books',
  '/student/fines': 'My Fines', '/student/reservations': 'Reservations', '/student/profile': 'Profile',
  '/librarian': 'Dashboard', '/librarian/books': 'Book Management', '/librarian/issue': 'Issue & Return',
  '/librarian/students': 'Students',
  '/librarian/reservations': 'Reservations',
  '/admin': 'Dashboard', '/admin/books': 'Book Management', '/admin/students': 'Student Management',
  '/admin/librarians': 'Librarian Management', '/admin/admins': 'Admin Management', '/admin/fines': 'Fine Management',
  '/admin/reservations': 'Reservations',
};

export const DashboardLayout = ({ children, title }: { children: ReactNode; title?: string }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const pageTitle = title || routeTitles[pathname] || 'LibraryOS';
  return (
    <div className="min-h-screen bg-[#0d1117]">
      <Sidebar mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />
      <div className="lg:ml-64 flex flex-col min-h-screen">
        <Topbar title={pageTitle} onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 p-6 animate-fade-in">{children}</main>
      </div>
    </div>
  );
};
