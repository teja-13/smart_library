import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { AuthLayout } from '../../layouts/AuthLayout';
import { authAPI } from '../../api';
import { useAuth } from '../../contexts/AuthContext';
import { getErrorMessage } from '../../utils';
import toast from 'react-hot-toast';

export const LoginPage = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authAPI.login(form.email, form.password);
      const { token, user } = res.data;
      login(user, token);
      toast.success(`Welcome back, ${user.name}!`);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'librarian') navigate('/librarian');
      else navigate('/student');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="card border-white/[0.08] p-8">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-[#f0f2f8]">Sign in</h2>
          <p className="text-sm text-[#8b92a8] mt-1">Enter your credentials to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Email Address</label>
            <div className="relative">
              <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4a5168]" />
              <input
                type="email" required
                className="input pl-10"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              />
            </div>
          </div>

          <div>
            <label className="label">Password</label>
            <div className="relative">
              <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4a5168]" />
              <input
                type={showPwd ? 'text' : 'password'} required
                className="input pl-10 pr-10"
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              />
              <button type="button" onClick={() => setShowPwd(!showPwd)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#4a5168] hover:text-[#8b92a8]">
                {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading}
            className="btn-primary w-full justify-center mt-2 disabled:opacity-60 disabled:cursor-not-allowed">
            {loading ? (
              <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> Signing in…</span>
            ) : (
              <><span>Sign In</span><ArrowRight size={15} /></>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-[#8b92a8] mt-5">
          New student?{' '}
          <Link to="/signup" className="text-ink-400 hover:text-ink-300 font-medium transition-colors">Request access</Link>
        </p>
      </div>

      <div className="mt-4 text-center">
        <Link to="/" className="text-xs text-[#4a5168] hover:text-[#8b92a8] transition-colors">← Back to home</Link>
      </div>
    </AuthLayout>
  );
};
