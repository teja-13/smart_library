import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Mail, Lock, User, Hash, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { authAPI } from '../../api';
import { Spinner } from '../../components/ui/Spinner';
import { getErrorMessage } from '../../utils';
import toast from 'react-hot-toast';

export const RegisterPage = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', rollNumber: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const navigate = useNavigate();

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.register({ ...form, role: 'student' } as Parameters<typeof authAPI.register>[0]);
      setDone(true);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (done) return (
    <div className="min-h-screen bg-[#0d1117] flex items-center justify-center p-4">
      <div className="card p-10 max-w-sm w-full text-center animate-slide-up border-white/[0.08]">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-5">
          <CheckCircle size={32} className="text-emerald-400" />
        </div>
        <h2 className="text-xl font-bold font-display text-[#f0f2f8] mb-2">Request submitted!</h2>
        <p className="text-sm text-[#8b92a8] mb-6">Your student registration is pending librarian approval. You'll be able to log in once approved.</p>
        <Link to="/login" className="btn-primary w-full justify-center">Go to Login</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0d1117] bg-grid flex flex-col items-center justify-center p-4">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-ink-600/8 blur-[100px] pointer-events-none" />

      <div className="relative w-full max-w-sm animate-slide-up">
        <div className="flex justify-center mb-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-ink-500 to-ink-700 flex items-center justify-center shadow-glow">
              <BookOpen size={18} className="text-white" />
            </div>
            <span className="font-bold text-[#f0f2f8] font-display text-lg">LibraryOS</span>
          </Link>
        </div>

        <div className="card border-white/[0.08] p-8">
          <div className="mb-6">
            <h1 className="text-xl font-bold text-[#f0f2f8] font-display mb-1">Create account</h1>
            <p className="text-sm text-[#8b92a8]">Student registration — pending approval</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4a5168]" />
                <input type="text" value={form.name} onChange={set('name')} placeholder="Jane Smith" required className="input pl-10" />
              </div>
            </div>

            <div>
              <label className="label">Roll Number</label>
              <div className="relative">
                <Hash size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4a5168]" />
                <input type="text" value={form.rollNumber} onChange={set('rollNumber')} placeholder="CS2024001" required className="input pl-10" />
              </div>
            </div>

            <div>
              <label className="label">Email address</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4a5168]" />
                <input type="email" value={form.email} onChange={set('email')} placeholder="you@college.edu" required className="input pl-10" />
              </div>
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4a5168]" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={set('password')}
                  placeholder="Min. 8 characters"
                  required minLength={8}
                  className="input pl-10 pr-10"
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4a5168] hover:text-[#8b92a8] transition-colors">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 mt-2 disabled:opacity-50 disabled:cursor-not-allowed">
              {loading ? <Spinner size="sm" /> : 'Submit Registration Request'}
            </button>
          </form>

          <p className="text-center text-xs text-[#4a5168] mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-ink-400 hover:text-ink-300 font-medium transition-colors">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};
