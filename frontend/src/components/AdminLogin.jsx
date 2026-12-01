import React, { useState } from 'react';
import axios from 'axios';
import { LogIn, Shield, Loader2, Mail, Lock, AlertTriangle, CheckCircle } from 'lucide-react';

import API_URL from '../config';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleLogin = async () => {
    if (!email || !password) return showToast('Please enter both email and password', 'error');

    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/api/admin/login`, { email, password });

      if (res.data.success) {
        showToast('Login Successful! Redirecting...');
        localStorage.setItem('adminToken', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user)); // Save full user profile

        setTimeout(() => {
          if (res.data.user.role === 'ADMIN' || res.data.user.role === 'MASTER' || res.data.user.role === 'STAFF') {
            window.location.href = '/admin';
          }
        }, 1000);
      }
    } catch (err) {
      console.error(err);
      showToast('Login failed - Invalid Credentials', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        {/* Logo & Header */}
        <div className="text-center mb-12">
          <Shield className="w-16 h-16 text-indigo-600 mx-auto mb-6" />
          <h1 className="text-5xl font-black text-slate-900 mb-3">Admin Portal</h1>
          <p className="text-slate-600 text-lg">Complaint Management System</p>
        </div>

        {/* Login Card */}
        <div className="glass-card p-10">
          <h2 className="text-2xl font-black text-slate-900 mb-8 text-center">Sign In</h2>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 uppercase tracking-wide mb-2">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="email"
                  className="input-premium !pl-14"
                  placeholder="admin@ilc.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 uppercase tracking-wide mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="password"
                  className="input-premium !pl-14"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                />
              </div>
            </div>

            <button
              onClick={handleLogin}
              disabled={loading}
              className="btn-primary w-full py-4 text-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Sign In
                </>
              )}
            </button>
          </div>

          {/* Toast Notification */}
          {toast && (
            <div className={`fixed top-4 right-4 z-[110] px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 animate-slide-in-right ${toast.type === 'error' ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
              {toast.type === 'error' ? <AlertTriangle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
              <div>
                <h4 className="text-sm font-bold">{toast.type === 'error' ? 'Error' : 'Success'}</h4>
                <p className="text-xs opacity-90">{toast.message}</p>
              </div>
            </div>
          )}



        </div>

        {/* Student Portal Link */}
        <div className="text-center mt-8">
          <a href="/" className="text-indigo-600 hover:text-indigo-700 font-bold text-sm transition-colors">
            ← Back to Student Portal
          </a>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;