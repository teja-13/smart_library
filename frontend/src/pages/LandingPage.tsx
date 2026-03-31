import React from 'react';
import { Link } from 'react-router-dom';
import { Library, BookOpen, Users, Shield, Zap, ScanLine, BarChart3, ArrowRight, CheckCircle } from 'lucide-react';

const features = [
  { icon: ScanLine, title: 'Barcode Scanning', desc: 'Issue and return books instantly with built-in camera barcode scanning.' },
  { icon: BarChart3, title: 'Smart Analytics', desc: 'Track library metrics, overdue books, and fine collection in real-time.' },
  { icon: Shield, title: 'Role-Based Access', desc: 'Separate dashboards for students, librarians, and administrators.' },
  { icon: Zap, title: 'Instant Notifications', desc: 'Real-time alerts for due dates, approvals, and fine reminders.' },
  { icon: BookOpen, title: 'Google Books API', desc: 'Auto-fetch book metadata by scanning or entering ISBN.' },
  { icon: Users, title: 'Student Management', desc: 'Approve signups, manage profiles, and track borrow history.' },
];

const stats = [
  { value: '10K+', label: 'Books Managed' },
  { value: '500+', label: 'Students Enrolled' },
  { value: '99.9%', label: 'Uptime' },
  { value: '<1s', label: 'Scan Speed' },
];

export const LandingPage = () => (
  <div className="min-h-screen bg-[#0d1117] bg-grid text-[#f0f2f8] overflow-hidden">
    {/* Background orbs */}
    <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-ink-600/8 rounded-full blur-3xl pointer-events-none" />
    <div className="fixed bottom-0 right-0 w-96 h-96 bg-ink-800/6 rounded-full blur-3xl pointer-events-none" />

    {/* Navbar */}
    <nav className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#0d1117]/80 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-ink-600 flex items-center justify-center shadow-glow-sm">
            <Library size={15} className="text-white" />
          </div>
          <span className="text-base font-bold tracking-tight">LibraryOS</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="btn-secondary text-sm px-4 py-2">Sign In</Link>
          <Link to="/signup" className="btn-primary text-sm px-4 py-2">Get Started</Link>
        </div>
      </div>
    </nav>

    {/* Hero */}
    <section className="max-w-6xl mx-auto px-6 pt-24 pb-20 text-center">
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-ink-500/30 bg-ink-500/10 text-ink-400 text-xs font-medium mb-8 animate-fade-in">
        <span className="w-1.5 h-1.5 bg-ink-400 rounded-full animate-pulse"></span>
        Smart Library Management System
      </div>

      <h1 className="text-5xl sm:text-6xl font-bold leading-tight mb-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        The modern way to{' '}
        <span className="text-gradient">manage your library</span>
      </h1>

      <p className="text-lg text-[#8b92a8] max-w-2xl mx-auto mb-10 leading-relaxed animate-slide-up" style={{ animationDelay: '0.2s' }}>
        A complete library management platform with barcode scanning, real-time tracking,
        fine management, and role-based dashboards — built for the digital age.
      </p>

      <div className="flex items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '0.3s' }}>
        <Link to="/signup" className="btn-primary text-base px-7 py-3">
          Start Free <ArrowRight size={16} />
        </Link>
        <Link to="/login" className="btn-secondary text-base px-7 py-3">
          Sign In
        </Link>
      </div>
    </section>

    {/* Stats */}
    <section className="max-w-6xl mx-auto px-6 pb-20">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map(({ value, label }) => (
          <div key={label} className="card p-6 text-center">
            <div className="text-3xl font-bold text-gradient mb-1">{value}</div>
            <div className="text-xs text-[#8b92a8]">{label}</div>
          </div>
        ))}
      </div>
    </section>

    {/* Features */}
    <section className="max-w-6xl mx-auto px-6 pb-24">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-[#f0f2f8] mb-3">Everything you need</h2>
        <p className="text-[#8b92a8] text-sm max-w-xl mx-auto">A complete suite of tools designed for modern libraries — from student onboarding to fine collection.</p>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {features.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="card card-hover p-6 group">
            <div className="w-10 h-10 rounded-xl bg-ink-500/10 border border-ink-500/20 flex items-center justify-center mb-4 group-hover:bg-ink-500/20 transition-colors">
              <Icon size={18} className="text-ink-400" />
            </div>
            <h3 className="text-sm font-semibold text-[#f0f2f8] mb-2">{title}</h3>
            <p className="text-xs text-[#8b92a8] leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>
    </section>

    {/* CTA */}
    <section className="max-w-6xl mx-auto px-6 pb-24">
      <div className="card border-ink-500/20 bg-gradient-to-br from-ink-900/40 to-[#1c2333] p-12 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-50 pointer-events-none" />
        <div className="relative z-10">
          <h2 className="text-3xl font-bold text-[#f0f2f8] mb-3">Ready to get started?</h2>
          <p className="text-[#8b92a8] text-sm mb-8 max-w-md mx-auto">Sign up as a student or contact your institution to set up admin access.</p>
          <Link to="/signup" className="btn-primary text-base px-8 py-3 inline-flex">
            Register as Student <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>

    {/* Footer */}
    <footer className="border-t border-white/[0.06] py-8 text-center text-xs text-[#4a5168]">
      <div className="flex items-center justify-center gap-2 mb-2">
        <Library size={13} className="text-ink-500" />
        <span className="font-semibold text-[#8b92a8]">LibraryOS</span>
      </div>
      <p>© {new Date().getFullYear()} LibraryOS. All rights reserved.</p>
    </footer>
  </div>
);
