import React from 'react';
import { Outlet } from 'react-router-dom';
import { LayoutDashboard, BookOpen, Scan, Users, UserCheck, AlertCircle } from 'lucide-react';
import { SidebarLayout } from '../../components/layout/SidebarLayout';

const navItems = [
  { label: 'Dashboard', path: '/librarian', icon: LayoutDashboard },
  { label: 'Books', path: '/librarian/books', icon: BookOpen },
  { label: 'Issue / Return', path: '/librarian/issue', icon: Scan },
  { label: 'Students', path: '/librarian/students', icon: Users },
  { label: 'Approvals', path: '/librarian/approvals', icon: UserCheck },
  { label: 'Fines', path: '/librarian/fines', icon: AlertCircle },
];

export const LibrarianLayout = () => (
  <SidebarLayout navItems={navItems} title="Librarian Portal">
    <Outlet />
  </SidebarLayout>
);
