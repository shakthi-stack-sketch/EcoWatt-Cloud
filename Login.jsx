import React, { useState } from 'react';
import { Zap, Lock, Mail, AlertCircle, Eye, EyeOff } from 'lucide-react';
import firebaseService from '../services/firebaseService';

export default function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('admin@ecowatt.com');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const user = await firebaseService.login(email, password);
      onLoginSuccess(user);
    } catch (err) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12 relative overflow-hidden">
      {/* Abstract decorative glowing circles */}
      <div className="absolute top-1/4 left-1/4 h-72 w-72 rounded-full bg-teal-500/10 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl" />

      <div className="z-10 w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl backdrop-blur-md">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-500 text-slate-950 font-bold shadow-lg shadow-teal-500/30">
            <Zap size={30} className="fill-current text-slate-950 animate-pulse" />
          </div>
          <h2 className="mt-4 text-2xl font-extrabold text-white tracking-tight">
            EcoWatt Cloud
          </h2>
          <p className="mt-1.5 text-sm text-slate-400 font-medium">
            Smart Hostel Electricity Monitoring System
          </p>
          <span className="mt-2.5 rounded-full bg-teal-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-teal-400 uppercase tracking-widest border border-teal-500/20">
            Cloud Computing Demonstration
          </span>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          {error && (
            <div className="flex items-start gap-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 p-3.5 text-xs text-rose-400">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Login failed:</span> {error}
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Administrator Email
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                <Mail size={16} />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950/70 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 transition-colors"
                placeholder="admin@ecowatt.com"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                Password
              </label>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                <Lock size={16} />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950/70 py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 transition-colors"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-slate-300"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-teal-500 hover:bg-teal-600 active:scale-[0.99] py-3 text-sm font-bold text-slate-950 shadow-lg shadow-teal-500/20 transition-all disabled:opacity-75 disabled:cursor-not-allowed mt-2"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="h-4 w-4 animate-spin text-slate-950" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Authenticating...
              </span>
            ) : 'Sign In to Dashboard'}
          </button>
        </form>

        {/* Demo Credentials Panel */}
        <div className="mt-8 border-t border-slate-800 pt-6">
          <div className="rounded-lg bg-slate-950/40 p-4 border border-slate-800/60">
            <span className="text-[10px] font-bold text-teal-400 uppercase tracking-widest">
              Demo Credentials
            </span>
            <div className="mt-2 space-y-1 text-xs text-slate-400">
              <p className="flex justify-between">
                <span>Username:</span>
                <code className="text-slate-300">admin@ecowatt.com</code>
              </p>
              <p className="flex justify-between">
                <span>Password:</span>
                <code className="text-slate-300">admin123</code>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
