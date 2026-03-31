import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { SignupPage } from './pages/auth/SignupPage';

// Student
import { StudentDashboard } from './pages/student/StudentDashboard';
import { BrowseBooksPage } from './pages/student/BrowseBooksPage';
import { MyBooksPage } from './pages/student/MyBooksPage';
import { FinesPage } from './pages/student/FinesPage';
import { ReservationsPage } from './pages/student/ReservationsPage';
import { ProfilePage } from './pages/student/ProfilePage';

// Librarian
import { LibrarianDashboard } from './pages/librarian/LibrarianDashboard';
import { BookManagementPage } from './pages/librarian/BookManagementPage';
import { IssueReturnPage } from './pages/librarian/IssueReturnPage';
import { StudentManagementPage } from './pages/librarian/StudentManagementPage';
import { ReservationsManagementPage } from './pages/librarian/ReservationsManagementPage';

// Admin
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { LibrarianManagementPage } from './pages/admin/LibrarianManagementPage';
import { AdminManagementPage } from './pages/admin/AdminManagementPage';
import { AdminFinesPage } from './pages/admin/AdminFinesPage';

import { PageLoader } from './components/ui/Spinner';
import { Role } from './types';

// Protected route wrapper
const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode; allowedRoles: Role[] }) => {
  const { isAuthenticated, role } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role && !allowedRoles.includes(role)) {
    if (role === 'admin') return <Navigate to="/admin" replace />;
    if (role === 'librarian') return <Navigate to="/librarian" replace />;
    return <Navigate to="/student" replace />;
  }
  return <>{children}</>;
};

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, role } = useAuth();
  if (isAuthenticated) {
    if (role === 'admin') return <Navigate to="/admin" replace />;
    if (role === 'librarian') return <Navigate to="/librarian" replace />;
    return <Navigate to="/student" replace />;
  }
  return <>{children}</>;
};

const AppRoutes = () => (
  <Routes>
    {/* Public */}
    <Route path="/" element={<LandingPage />} />
    <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
    <Route path="/signup" element={<PublicRoute><SignupPage /></PublicRoute>} />

    {/* Student routes */}
    <Route path="/student" element={<ProtectedRoute allowedRoles={['student']}><StudentDashboard /></ProtectedRoute>} />
    <Route path="/student/books" element={<ProtectedRoute allowedRoles={['student']}><BrowseBooksPage /></ProtectedRoute>} />
    <Route path="/student/my-books" element={<ProtectedRoute allowedRoles={['student']}><MyBooksPage /></ProtectedRoute>} />
    <Route path="/student/fines" element={<ProtectedRoute allowedRoles={['student']}><FinesPage /></ProtectedRoute>} />
    <Route path="/student/reservations" element={<ProtectedRoute allowedRoles={['student']}><ReservationsPage /></ProtectedRoute>} />
    <Route path="/student/profile" element={<ProtectedRoute allowedRoles={['student']}><ProfilePage /></ProtectedRoute>} />

    {/* Librarian routes */}
    <Route path="/librarian" element={<ProtectedRoute allowedRoles={['librarian']}><LibrarianDashboard /></ProtectedRoute>} />
    <Route path="/librarian/books" element={<ProtectedRoute allowedRoles={['librarian']}><BookManagementPage /></ProtectedRoute>} />
    <Route path="/librarian/issue" element={<ProtectedRoute allowedRoles={['librarian']}><IssueReturnPage /></ProtectedRoute>} />
    <Route path="/librarian/students" element={<ProtectedRoute allowedRoles={['librarian']}><StudentManagementPage /></ProtectedRoute>} />
    <Route path="/librarian/reservations" element={<ProtectedRoute allowedRoles={['librarian']}><ReservationsManagementPage /></ProtectedRoute>} />

    {/* Admin routes */}
    <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
    <Route path="/admin/books" element={<ProtectedRoute allowedRoles={['admin']}><BookManagementPage /></ProtectedRoute>} />
    <Route path="/admin/students" element={<ProtectedRoute allowedRoles={['admin']}><StudentManagementPage /></ProtectedRoute>} />
    <Route path="/admin/librarians" element={<ProtectedRoute allowedRoles={['admin']}><LibrarianManagementPage /></ProtectedRoute>} />
    <Route path="/admin/admins" element={<ProtectedRoute allowedRoles={['admin']}><AdminManagementPage /></ProtectedRoute>} />
    <Route path="/admin/fines" element={<ProtectedRoute allowedRoles={['admin']}><AdminFinesPage /></ProtectedRoute>} />
    <Route path="/admin/reservations" element={<ProtectedRoute allowedRoles={['admin']}><ReservationsManagementPage /></ProtectedRoute>} />

    {/* Fallback */}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1c2333',
              color: '#f0f2f8',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '12px',
              fontSize: '13px',
              fontFamily: 'Sora, sans-serif',
            },
            success: { iconTheme: { primary: '#34d399', secondary: '#1c2333' } },
            error: { iconTheme: { primary: '#f87171', secondary: '#1c2333' } },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
