import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { ArrowLeft, Lock, Mail, User, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { navigate, login, user, isAdmin } = useShop();

  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [message, setMessage] = useState('');

  // If already logged in, show quick redirect option
  if (user) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-16 bg-[#FAF8F5]">
        <div className="max-w-md w-full bg-white p-8 border border-stone-200 shadow-xl text-center">
          <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h2 className="font-serif text-2xl font-medium text-stone-900 mb-2">
            Welcome back, {user.name}!
          </h2>
          <p className="text-xs text-stone-600 mb-6">
            Signed in as <strong className="font-mono text-stone-900">{user.email}</strong>
            {isAdmin ? (
              <span className="block mt-1 font-semibold text-emerald-700 font-mono">
                🔒 Security Level: Authenticated Store Admin
              </span>
            ) : (
              <span className="block mt-1 text-stone-500 font-mono">
                Standard Customer Profile
              </span>
            )}
          </p>
          <div className="space-y-3">
            {isAdmin && (
              <button
                onClick={() => navigate('/admin')}
                className="w-full py-3 bg-amber-800 text-white text-xs font-semibold uppercase tracking-wider hover:bg-amber-900 transition-colors shadow-sm cursor-pointer"
              >
                Open Admin Storefront Control Panel
              </button>
            )}
            <button
              onClick={() => navigate('/account')}
              className="w-full py-3 bg-stone-900 text-white text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 transition-colors cursor-pointer"
            >
              Go to My Account & Orders
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full py-2.5 bg-stone-100 text-stone-700 text-xs font-medium hover:bg-stone-200 transition-colors cursor-pointer"
            >
              Return to Jewelry Boutique
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (!email.trim()) return;

    const res = login(email, password, name || undefined);
    if (!res.success) {
      setErrorMessage(res.message || 'Login failed. Please verify credentials.');
      return;
    }

    setMessage(res.message || 'Signing in...');
    setTimeout(() => {
      if (email.toLowerCase().includes('admin') || email.toLowerCase() === 'shezilancer@gmail.com') {
        navigate('/admin');
      } else {
        navigate('/account');
      }
    }, 400);
  };

  const handleAdminDemoLogin = () => {
    setErrorMessage('');
    setEmail('shezilancer@gmail.com');
    setName('Shezi ZS Admin');
    setPassword('Shezi@ZS2026');
    const res = login('shezilancer@gmail.com', 'Shezi@ZS2026', 'Shezi ZS Admin', true);
    if (res.success) {
      setTimeout(() => {
        navigate('/admin');
      }, 300);
    }
  };

  const handleCustomerDemoLogin = () => {
    setErrorMessage('');
    setEmail('ayesha.malik@example.com');
    setName('Ayesha Malik');
    setPassword('buyer1234');
    login('ayesha.malik@example.com', 'buyer1234', 'Ayesha Malik', false);
    setTimeout(() => {
      navigate('/account');
    }, 300);
  };

  return (
    <div className="min-h-[85vh] flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-[#FAF8F5]">
      
      {/* Return to store top link */}
      <div className="max-w-md w-full mx-auto px-4 mb-4">
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-950 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Jewelry Boutique</span>
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4">
        {/* Brand Crest */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-full bg-stone-950 border border-amber-500/50 flex items-center justify-center text-amber-300 font-serif font-bold text-xl shadow-md mb-3">
            <span className="font-display">ZS</span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-[0.16em] text-stone-950 uppercase">
            Premium Jewels by ZS
          </h1>
          <p className="font-serif italic text-xs tracking-widest text-amber-800 font-medium mt-1">
            VIP Collector Portal · Dedicated Login
          </p>
        </div>

        {/* Card */}
        <div className="bg-white py-8 px-6 shadow-xl border border-stone-200/90 sm:px-10">
          
          {/* Mode Switcher Tabs */}
          <div className="flex border-b border-stone-200 mb-6">
            <button
              onClick={() => setMode('signin')}
              className={`flex-1 pb-3 text-xs font-semibold uppercase tracking-wider text-center cursor-pointer transition-colors relative ${
                mode === 'signin'
                  ? 'text-stone-950 font-bold after:content-[\'\'] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-amber-700'
                  : 'text-stone-400 hover:text-stone-700'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setMode('register')}
              className={`flex-1 pb-3 text-xs font-semibold uppercase tracking-wider text-center cursor-pointer transition-colors relative ${
                mode === 'register'
                  ? 'text-stone-950 font-bold after:content-[\'\'] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-amber-700'
                  : 'text-stone-400 hover:text-stone-700'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Quick Demo Fill Helper */}
          <div className="mb-6 p-3 bg-stone-900 text-stone-100 rounded space-y-2 text-xs border border-amber-500/40">
            <div className="flex items-center justify-between">
              <span className="text-amber-300 font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                Store Admin Credentials
              </span>
              <button
                type="button"
                onClick={handleAdminDemoLogin}
                className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-[11px] rounded transition-colors shadow-xs cursor-pointer"
              >
                Auto Fill & Log In
              </button>
            </div>
            <div className="text-[11px] text-stone-300 font-mono space-y-0.5 pt-1 border-t border-stone-800">
              <div>Email: <strong className="text-amber-200">shezilancer@gmail.com</strong></div>
              <div>Password: <strong className="text-amber-200">Shezi@ZS2026</strong></div>
            </div>
            <div className="flex items-center justify-between pt-1 border-t border-stone-800">
              <span className="text-stone-400 text-[10px]">Testing buyer view?</span>
              <button
                type="button"
                onClick={handleCustomerDemoLogin}
                className="px-2 py-0.5 bg-stone-800 hover:bg-stone-700 text-stone-300 font-medium text-[10px] rounded transition-colors"
              >
                Switch to Customer Mode
              </button>
            </div>
          </div>

          {/* Error Message Box */}
          {errorMessage && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ayesha Malik"
                    className="w-full text-xs pl-9 pr-3 py-2.5 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  className="w-full text-xs pl-9 pr-3 py-2.5 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-stone-700">
                  Password
                </label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => alert('Password reset link sent to your registered email.')}
                    className="text-[11px] text-amber-800 hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full text-xs pl-9 pr-3 py-2.5 border border-stone-300 rounded focus:ring-1 focus:ring-amber-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center text-xs text-stone-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-stone-300 text-amber-600 focus:ring-amber-500 mr-2"
                />
                Remember my session
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-stone-950 hover:bg-stone-800 text-white text-xs font-semibold uppercase tracking-widest transition-colors shadow-md mt-2 cursor-pointer"
            >
              {mode === 'signin' ? 'Sign In to Portal' : 'Create Collector Account'}
            </button>
          </form>

          {/* Social Sign-in simulation */}
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-stone-200" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="px-2 bg-white text-stone-500">Or continue with</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleAdminDemoLogin}
                className="w-full py-2 px-3 border border-stone-300 rounded text-xs font-medium text-stone-700 hover:bg-stone-50 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Google</span>
              </button>
              <button
                type="button"
                onClick={handleAdminDemoLogin}
                className="w-full py-2 px-3 border border-stone-300 rounded text-xs font-medium text-stone-700 hover:bg-stone-50 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Apple ID</span>
              </button>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-center gap-2 text-stone-400 text-xs text-center">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>256-bit encrypted secure atelier portal</span>
          </div>

        </div>

      </div>
    </div>
  );
};
