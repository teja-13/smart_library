import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Hash, ArrowRight } from 'lucide-react';
import { AuthLayout } from '../../layouts/AuthLayout';
import { authAPI } from '../../api';
import { getErrorMessage } from '../../utils';
import toast from 'react-hot-toast';

export const SignupPage = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', rollNumber: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.register({ ...form, role: 'student' } as Parameters<typeof authAPI.register>[0]);
      toast.success('Registration submitted! Await librarian approval.');
      navigate('/login');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { key: 'name', label: 'Full Name', icon: User, type: 'text', placeholder: 'Your full name' },
    { key: 'email', label: 'Email Address', icon: Mail, type: 'email', placeholder: 'you@example.com' },
    { key: 'rollNumber', label: 'Roll Number', icon: Hash, type: 'text', placeholder: 'e.g. CS2024001' },
    { key: 'password', label: 'Password', icon: Lock, type: 'password', placeholder: '••••••••' },
  ] as const;

  return (
    <AuthLayout>
      <div className="card border-white/[0.08] p-8">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-[#f0f2f8]">Student Sign Up</h2>
          <p className="text-sm text-[#8b92a8] mt-1">Submit a request for library access</p>
        </div>

        <div className="mb-5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-400">
          ⚠ Your account will require librarian approval before you can log in.
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {fields.map(({ key, label, icon: Icon, type, placeholder }) => (
            <div key={key}>
              <label className="label">{label}</label>
              <div className="relative">
                <Icon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4a5168]" />
                <input
                  type={type} required={key !== 'rollNumber'}
                  className="input pl-10"
                  placeholder={placeholder}
                  value={form[key]}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                />
              </div>
            </div>
          ))}

          <button type="submit" disabled={loading}
            className="btn-primary w-full justify-center mt-2 disabled:opacity-60">
            {loading
              ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> Submitting…</span>
              : <><span>Submit Request</span><ArrowRight size={15} /></>}
          </button>
        </form>

        <p className="text-center text-sm text-[#8b92a8] mt-5">
          Already have access?{' '}
          <Link to="/login" className="text-ink-400 hover:text-ink-300 font-medium">Sign in</Link>
        </p>
      </div>
    </AuthLayout>
  );
};
