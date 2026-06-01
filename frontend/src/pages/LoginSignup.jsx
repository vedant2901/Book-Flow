import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { motion } from 'framer-motion';
import { Lock, Mail, User, ShieldCheck } from 'lucide-react';
import GlassCard from '../components/GlassCard';

const LoginSignup = () => {
  const { login, register, isAuthenticated } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  // Switch tabs between 'login' and 'register'
  const isRegisterPage = location.pathname === '/register';
  const [isLogin, setIsLogin] = useState(!isRegisterPage);

  useEffect(() => {
    setIsLogin(!isRegisterPage);
  }, [isRegisterPage]);

  // Form States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user'); // user or admin
  const [loading, setLoading] = useState(false);

  // If already logged in, redirect to dashboard
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password || (!isLogin && !name)) {
      addToast('Please fill out all required fields', 'error');
      return;
    }

    if (password.length < 6) {
      addToast('Password must be at least 6 characters long', 'error');
      return;
    }

    setLoading(true);
    let result;

    if (isLogin) {
      result = await login(email, password);
    } else {
      result = await register(name, email, password, role);
    }

    setLoading(false);

    if (result.success) {
      addToast(isLogin ? 'Logged in successfully!' : 'Account registered successfully!', 'success');
      navigate('/dashboard');
    } else {
      addToast(result.message || 'Authentication failed', 'error');
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-76px)] overflow-hidden bg-background-light dark:bg-background-dark text-slate-800 dark:text-white flex items-center justify-center py-12 px-6">
      
      {/* Background Blobs */}
      <div className="absolute top-1/4 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-blob-purple filter blur-[100px] pointer-events-none opacity-50 dark:opacity-30" />
      <div className="absolute bottom-1/4 right-1/3 translate-x-1/2 translate-y-1/2 w-[400px] h-[400px] rounded-full bg-blob-cyan filter blur-[100px] pointer-events-none opacity-40 dark:opacity-20" />

      <div className="max-w-md w-full relative z-10">
        <GlassCard hoverGlow="purple" className="w-full">
          <div className="flex flex-col gap-6">
            
            {/* Page Header */}
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-purple to-brand-cyan">
                {isLogin ? 'Welcome Back' : 'Create Account'}
              </h2>
              <p className="text-sm text-slate-400">
                {isLogin ? 'Enter your details to access QueueFlow' : 'Sign up to manage and join queues'}
              </p>
            </div>

            {/* Tab Switches */}
            <div className="grid grid-cols-2 p-1.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800/50">
              <button
                onClick={() => {
                  setIsLogin(true);
                  navigate('/login');
                }}
                className={`py-2 rounded-lg text-sm font-semibold transition-all relative ${
                  isLogin
                    ? 'bg-white dark:bg-slate-800 text-brand-purple dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                Log In
              </button>
              <button
                onClick={() => {
                  setIsLogin(false);
                  navigate('/register');
                }}
                className={`py-2 rounded-lg text-sm font-semibold transition-all relative ${
                  !isLogin
                    ? 'bg-white dark:bg-slate-800 text-brand-purple dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                Sign Up
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Name Field (Only Signup) */}
              {!isLogin && (
                <div className="space-y-1.5 text-left">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Jane Doe"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-black/5 dark:border-white/5 bg-slate-100/40 dark:bg-slate-900/30 text-sm focus:outline-none focus:border-brand-purple/50 focus:ring-2 focus:ring-brand-purple/20 transition-all dark:text-white"
                    />
                  </div>
                </div>
              )}

              {/* Email Field */}
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    placeholder="jane@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-black/5 dark:border-white/5 bg-slate-100/40 dark:bg-slate-900/30 text-sm focus:outline-none focus:border-brand-purple/50 focus:ring-2 focus:ring-brand-purple/20 transition-all dark:text-white"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-black/5 dark:border-white/5 bg-slate-100/40 dark:bg-slate-900/30 text-sm focus:outline-none focus:border-brand-purple/50 focus:ring-2 focus:ring-brand-purple/20 transition-all dark:text-white"
                  />
                </div>
              </div>

              {/* Role Field (Only Signup) */}
              {!isLogin && (
                <div className="space-y-1.5 text-left">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1">Sign up as</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setRole('user')}
                      className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                        role === 'user'
                          ? 'border-brand-purple bg-brand-purple/10 text-brand-purple dark:text-brand-purple-light'
                          : 'border-black/5 dark:border-white/5 bg-slate-100/20 dark:bg-slate-900/10 text-slate-500'
                      }`}
                    >
                      Customer (User)
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('admin')}
                      className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                        role === 'admin'
                          ? 'border-brand-cyan bg-brand-cyan/10 text-brand-cyan dark:text-brand-cyan-light'
                          : 'border-black/5 dark:border-white/5 bg-slate-100/20 dark:bg-slate-900/10 text-slate-500'
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4" />
                      Manager (Admin)
                    </button>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 mt-2 bg-gradient-to-r from-brand-purple to-brand-purple-dark text-white rounded-xl font-bold shadow-lg shadow-brand-purple/10 hover:shadow-glow-purple disabled:opacity-50 transition-all duration-300 flex items-center justify-center"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : isLogin ? (
                  'Log In'
                ) : (
                  'Create Account'
                )}
              </button>
            </form>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default LoginSignup;
