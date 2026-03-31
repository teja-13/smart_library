import React from 'react';
import { Outlet } from 'react-router-dom';
import { LayoutDashboard, BookOpen, AlertCircle, Bookmark, User } from 'lucide-react';
import { SidebarLayout } from '../../components/layout/SidebarLayout';

const navItems = [
  { label: 'Dashboard', path: '/student', icon: LayoutDashboard },
  { label: 'Browse Books', path: '/student/books', icon: BookOpen },
  { label: 'My Fines', path: '/student/fines', icon: AlertCircle },
  { label: 'Reservations', path: '/student/reservations', icon: Bookmark },
  { label: 'Profile', path: '/student/profile', icon: User },
];

export const StudentLayout = () => (
  <SidebarLayout navItems={navItems} title="Student Portal">
    <Outlet />
  </SidebarLayout>
);
