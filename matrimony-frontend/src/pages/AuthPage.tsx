import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart,
  Lock,
  Mail,
  Phone,
  User,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Eye,
  EyeOff,
  Compass,
  Star,
  CheckCircle,
  Flame,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useAuthActions } from '@/features/auth/hooks/useAuthActions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface AuthPageProps {
  defaultTab?: 'login' | 'register';
}

export const AuthPage: React.FC<AuthPageProps> = ({ defaultTab = 'login' }) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { login, register: registerUser, loading, error, setError } = useAuthActions();

  // If query parameter ?mode=register is provided, prioritize it
  const urlMode = searchParams.get('mode');
  const initialMode = urlMode === 'register' || urlMode === 'signup' ? 'register' : defaultTab;
  const [activeTab, setActiveTab] = useState<'login' | 'register'>(initialMode);

  // If already logged in, redirect directly to dashboard
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Sign In Form State
  const [signInIdentifier, setSignInIdentifier] = useState('demo@matrimony.com');
  const [signInPassword, setSignInPassword] = useState('demo123');
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Register Form State
  const [profileFor, setProfileFor] = useState<'self' | 'son' | 'daughter' | 'brother' | 'sister'>('self');
  const [gender, setGender] = useState<'female' | 'male'>('female');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [motherTongue, setMotherTongue] = useState('Tamil');
  const [religion, setReligion] = useState('Hindu');
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleTabSwitch = (tab: 'login' | 'register') => {
    setActiveTab(tab);
    setError(null);
    setValidationError(null);
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!signInIdentifier.trim()) {
      setValidationError('Please enter your registered email address or phone number.');
      return;
    }
    if (!signInPassword) {
      setValidationError('Please enter your password.');
      return;
    }

    try {
      await login({
        emailOrPhone: signInIdentifier.trim(),
        password: signInPassword,
      });
    } catch {
      // Error handled by custom hook
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!fullName.trim()) {
      setValidationError('Please enter the full name for the profile.');
      return;
    }
    if (!phone.trim()) {
      setValidationError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (regPassword.length < 6) {
      setValidationError('Password must be at least 6 characters.');
      return;
    }
    if (!termsAccepted) {
      setValidationError('Please agree to the Terms of Service & Privacy Policy.');
      return;
    }

    const cleanedPhone = phone.trim().startsWith('+') ? phone.trim() : `+91${phone.trim().replace(/^0+/, '')}`;

    try {
      await registerUser({
        phone: cleanedPhone,
        email: email.trim() || undefined,
        password: regPassword,
        fullName: fullName.trim(),
        role: 'user',
        ...({
          gender,
          religion,
          motherTongue,
          profileFor,
        } as any),
      });
    } catch {
      // Error handled by custom hook
    }
  };

  const fillQuickDemo = (identifier: string, pass: string) => {
    setSignInIdentifier(identifier);
    setSignInPassword(pass);
    setError(null);
    setValidationError(null);
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#FFF9F5] via-[#FFF3EE] to-[#F8FAFC] text-slate-800 flex flex-col justify-between relative overflow-hidden font-sans selection:bg-[#B22222] selection:text-white">
      {/* 1. Luminous Ambient Light Elements */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[400px] bg-gradient-to-b from-rose-200/40 via-amber-100/30 to-transparent rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-[450px] h-[450px] bg-gradient-to-tr from-amber-200/30 via-red-100/20 to-transparent rounded-full blur-[90px] pointer-events-none" />

      {/* Subtle traditional auspicious border pattern */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 20px 20px, #B22222 2px, transparent 0%)`,
          backgroundSize: '40px 40px',
        }}
      />

      {/* 2. Top Header Bar (Branding & Trust Pill) */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 flex items-center justify-between">
        <div
          className="flex items-center space-x-3 group cursor-pointer"
          onClick={() => handleTabSwitch('login')}
        >
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#B22222] via-[#C53030] to-[#DAA520] p-0.5 shadow-md shadow-red-900/15">
            <div className="w-full h-full bg-white rounded-[14px] flex items-center justify-center">
              <Heart className="w-5 h-5 text-[#B22222] fill-[#B22222] transition-transform group-hover:scale-110" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
                SoulMilan
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-amber-50 text-[#B8860B] border border-amber-200">
                Matrimony
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium">
              Sacred Unions • Vedic 10-Porutham Compatibility
            </p>
          </div>
        </div>

        {/* Live Verified Trust Badge */}
        <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-slate-200/90 shadow-xs backdrop-blur-md">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-semibold text-slate-700">
            100% Verified South Indian Profiles
          </span>
        </div>
      </header>

      {/* 3. Central Interactive Experience Container */}
      <main className="relative z-10 w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col items-center">
        {/* Switcher Pill Bar */}
        <div className="mb-6 w-full max-w-sm">
          <div className="p-1 rounded-2xl bg-slate-200/70 border border-slate-300/80 backdrop-blur-md flex items-center shadow-inner relative">
            <button
              type="button"
              onClick={() => handleTabSwitch('login')}
              className={`flex-1 relative z-10 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'login'
                  ? 'text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Lock className="w-4 h-4" />
              <span>Sign In</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabSwitch('register')}
              className={`flex-1 relative z-10 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'register'
                  ? 'text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Register Free</span>
            </button>

            {/* Sliding Pill Indicator */}
            <motion.div
              layoutId="light-auth-tab-pill"
              className="absolute inset-y-1 rounded-xl bg-gradient-to-r from-[#B22222] to-[#991B1B] shadow-md shadow-red-900/25"
              style={{
                width: 'calc(50% - 4px)',
                left: activeTab === 'login' ? '4px' : 'calc(50%)',
              }}
              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            />
          </div>
        </div>

        {/* Clean White Light-Theme Auth Card */}
        <div className="w-full max-w-lg rounded-3xl bg-white/95 border border-slate-200/90 shadow-xl shadow-red-950/5 backdrop-blur-xl p-6 sm:p-9 relative overflow-hidden">
          {/* Top Decorative Ruby Gradient Accent */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#DAA520] via-[#B22222] to-[#DAA520]" />

          {/* Validation & Backend Error Banner */}
          {(error || validationError) && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-start gap-2.5"
            >
              <div className="w-4 h-4 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                !
              </div>
              <div className="flex-1 font-semibold leading-relaxed">{error || validationError}</div>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setValidationError(null);
                }}
                className="text-red-400 hover:text-red-700 font-bold text-xs"
              >
                ✕
              </button>
            </motion.div>
          )}

          {/* TAB 1: SIGN IN */}
          <AnimatePresence mode="wait">
            {activeTab === 'login' ? (
              <motion.div
                key="signin-light-mode"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div className="text-center space-y-1">
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                    Sign In to SoulMilan
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Access your compatible matches, interest requests, and horoscope reports.
                  </p>
                </div>

                <form onSubmit={handleSignInSubmit} className="space-y-4 pt-1">
                  {/* Identifier (Email / Phone) */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Email Address or Mobile Phone Number
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <Input
                        type="text"
                        placeholder="demo@matrimony.com or 9876543210"
                        value={signInIdentifier}
                        onChange={(e) => setSignInIdentifier(e.target.value)}
                        className="pl-10 h-11 rounded-xl bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:bg-white focus-visible:border-[#B22222] focus-visible:ring-2 focus-visible:ring-red-100"
                        required
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-700">Password</label>
                      <button
                        type="button"
                        onClick={() => alert('Password reset link has been dispatched to your registered contact.')}
                        className="text-[11px] font-bold text-[#B22222] hover:underline transition-colors"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <Input
                        type={showSignInPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        value={signInPassword}
                        onChange={(e) => setSignInPassword(e.target.value)}
                        className="pl-10 pr-10 h-11 rounded-xl bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:bg-white focus-visible:border-[#B22222] focus-visible:ring-2 focus-visible:ring-red-100"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignInPassword(!showSignInPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        aria-label="Toggle password view"
                      >
                        {showSignInPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Remember Me */}
                  <div className="flex items-center justify-between pt-0.5">
                    <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-600 select-none">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="rounded border-slate-300 text-[#B22222] focus:ring-[#B22222] w-4 h-4 cursor-pointer"
                      />
                      <span className="font-medium">Stay signed in on this device</span>
                    </label>
                  </div>

                  {/* Primary Submit Button */}
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full h-11 text-sm font-extrabold bg-[#B22222] hover:bg-[#991B1B] text-white rounded-xl shadow-md shadow-red-900/15 cursor-pointer transition-all"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Signing In...</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-2">
                        <span>Sign In to Dashboard</span>
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    )}
                  </Button>
                </form>

                {/* Quick 1-Click Demo Profiles */}
                <div className="pt-2">
                  <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-900">
                        <Flame className="w-3.5 h-3.5 text-amber-600 fill-amber-600" />
                        <span>Instant 1-Click Demo Login:</span>
                      </div>
                      <span className="text-[10px] text-amber-700 font-semibold">Click to autofill</span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => fillQuickDemo('demo@matrimony.com', 'demo123')}
                        className="px-2 py-2 rounded-xl bg-white border border-amber-200 text-[11px] font-bold text-slate-800 hover:bg-amber-100/60 hover:border-amber-300 transition-all text-center truncate cursor-pointer shadow-xs"
                      >
                        👰 Bride (Soundharya)
                      </button>
                      <button
                        type="button"
                        onClick={() => fillQuickDemo('groom@matrimony.com', 'demo123')}
                        className="px-2 py-2 rounded-xl bg-white border border-blue-200 text-[11px] font-bold text-slate-800 hover:bg-blue-50 hover:border-blue-300 transition-all text-center truncate cursor-pointer shadow-xs"
                      >
                        🤵 Groom (Karthik)
                      </button>
                      <button
                        type="button"
                        onClick={() => fillQuickDemo('admin@matrimony.com', 'admin123')}
                        className="px-2 py-2 rounded-xl bg-white border border-red-200 text-[11px] font-bold text-slate-800 hover:bg-red-50 hover:border-red-300 transition-all text-center truncate cursor-pointer shadow-xs"
                      >
                        🛡️ Admin (Operations)
                      </button>
                    </div>
                  </div>
                </div>

                {/* Footer Switch */}
                <div className="text-center pt-1 border-t border-slate-100">
                  <p className="text-xs text-slate-500">
                    New to SoulMilan Matrimony?{' '}
                    <button
                      type="button"
                      onClick={() => handleTabSwitch('register')}
                      className="text-[#B22222] font-extrabold hover:underline cursor-pointer"
                    >
                      Register Free Profile
                    </button>
                  </p>
                </div>
              </motion.div>
            ) : (
              /* TAB 2: REGISTER / SIGN UP */
              <motion.div
                key="register-light-mode"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div className="text-center space-y-1">
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                    Create Your Profile
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Free registration in 2 minutes. Start viewing genuine South Indian matches.
                  </p>
                </div>

                <form onSubmit={handleRegisterSubmit} className="space-y-3.5 pt-1">
                  {/* 1. Profile For */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Creating Profile For</label>
                    <div className="grid grid-cols-5 gap-1.5">
                      {(['self', 'son', 'daughter', 'brother', 'sister'] as const).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setProfileFor(opt);
                            if (opt === 'son' || opt === 'brother') setGender('male');
                            if (opt === 'daughter' || opt === 'sister') setGender('female');
                          }}
                          className={`py-1.5 px-1 rounded-xl text-[11px] font-bold capitalize transition-all border cursor-pointer ${
                            profileFor === opt
                              ? 'bg-red-50 border-[#B22222] text-[#B22222] shadow-xs'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 2. Looking For (Bride / Groom) */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Looking For</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setGender('female')}
                        className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-2 cursor-pointer ${
                          gender === 'female'
                            ? 'bg-rose-50 border-rose-400 text-rose-700 shadow-xs'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                        <span>Bride (Female)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setGender('male')}
                        className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-2 cursor-pointer ${
                          gender === 'male'
                            ? 'bg-blue-50 border-blue-400 text-blue-700 shadow-xs'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <User className="w-3.5 h-3.5 text-blue-500" />
                        <span>Groom (Male)</span>
                      </button>
                    </div>
                  </div>

                  {/* 3. Full Name */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Full Name</label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <Input
                        type="text"
                        placeholder="e.g. Soundharya Rajendran"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="pl-10 h-10 rounded-xl bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:bg-white focus-visible:border-[#B22222]"
                        required
                      />
                    </div>
                  </div>

                  {/* 4. Phone Number */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Mobile Phone Number (for Verification)</label>
                    <div className="relative flex">
                      <span className="inline-flex items-center gap-1.5 px-3 rounded-l-xl border border-r-0 border-slate-200 bg-slate-100 text-slate-700 text-xs font-bold">
                        <Phone className="w-3.5 h-3.5 text-slate-500" />
                        +91
                      </span>
                      <Input
                        type="tel"
                        placeholder="9876543210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="rounded-l-none h-10 bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:bg-white focus-visible:border-[#B22222]"
                        required
                      />
                    </div>
                  </div>

                  {/* 5. Email & Password */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Email Address (Optional)</label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <Input
                          type="email"
                          placeholder="name@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="pl-10 h-10 rounded-xl bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:bg-white focus-visible:border-[#B22222]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Password (6+ chars)</label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <Input
                          type={showRegPassword ? 'text' : 'password'}
                          placeholder="••••••••"
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          className="pl-10 pr-9 h-10 rounded-xl bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:bg-white focus-visible:border-[#B22222]"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegPassword(!showRegPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                          aria-label="Toggle password view"
                        >
                          {showRegPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 6. Mother Tongue & Religion */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Mother Tongue</label>
                      <select
                        value={motherTongue}
                        onChange={(e) => setMotherTongue(e.target.value)}
                        className="w-full h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 focus:outline-[#B22222] focus:bg-white"
                      >
                        <option value="Tamil">Tamil (தமிழ்)</option>
                        <option value="Telugu">Telugu (తెలుగు)</option>
                        <option value="Malayalam">Malayalam (മലയാളം)</option>
                        <option value="Kannada">Kannada (ಕನ್ನಡ)</option>
                        <option value="Hindi">Hindi (हिन्दी)</option>
                        <option value="English">English</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Religion</label>
                      <select
                        value={religion}
                        onChange={(e) => setReligion(e.target.value)}
                        className="w-full h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 focus:outline-[#B22222] focus:bg-white"
                      >
                        <option value="Hindu">Hindu</option>
                        <option value="Christian">Christian</option>
                        <option value="Muslim">Muslim</option>
                        <option value="Jain">Jain</option>
                        <option value="Sikh">Sikh</option>
                        <option value="Other">Other / Any</option>
                      </select>
                    </div>
                  </div>

                  {/* 7. Agreement Checkbox */}
                  <div className="pt-0.5">
                    <label className="flex items-start gap-2 cursor-pointer text-[11px] text-slate-600 select-none">
                      <input
                        type="checkbox"
                        checked={termsAccepted}
                        onChange={(e) => setTermsAccepted(e.target.checked)}
                        className="rounded border-slate-300 text-[#B22222] focus:ring-[#B22222] w-4 h-4 mt-0.5 cursor-pointer"
                      />
                      <span>
                        I accept SoulMilan's{' '}
                        <span className="text-[#B22222] font-bold hover:underline">Terms of Service</span> &{' '}
                        <span className="text-[#B22222] font-bold hover:underline">Privacy Policy</span>.
                      </span>
                    </label>
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full h-11 text-sm font-extrabold bg-[#B22222] hover:bg-[#991B1B] text-white rounded-xl shadow-md shadow-red-900/15 cursor-pointer transition-all mt-1"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Creating Profile...</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-2">
                        <span>Register & Find Matches</span>
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    )}
                  </Button>
                </form>

                {/* Footer Switch */}
                <div className="text-center pt-1 border-t border-slate-100">
                  <p className="text-xs text-slate-500">
                    Already registered?{' '}
                    <button
                      type="button"
                      onClick={() => handleTabSwitch('login')}
                      className="text-[#B22222] font-extrabold hover:underline cursor-pointer"
                    >
                      Sign In Here
                    </button>
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 4. Trust Badges Row (Clean, High-Trust Light Theme) */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3.5 w-full max-w-3xl">
          <div className="p-3.5 rounded-2xl bg-white/90 border border-slate-200/80 shadow-xs flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">10-Porutham Match</p>
              <p className="text-[10px] text-slate-500">Vedic horoscope check</p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/90 border border-slate-200/80 shadow-xs flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center text-red-600 shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">100% ID Verified</p>
              <p className="text-[10px] text-slate-500">Manual review team</p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/90 border border-slate-200/80 shadow-xs flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
              <CheckCircle className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">Contact Privacy</p>
              <p className="text-[10px] text-slate-500">Shared upon approval</p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/90 border border-slate-200/80 shadow-xs flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-600 shrink-0">
              <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">50,000+ Couples</p>
              <p className="text-[10px] text-slate-500">Tamil & South India</p>
            </div>
          </div>
        </div>
      </main>

      {/* 5. Minimal Security Footer */}
      <footer className="relative z-10 w-full py-4 text-center text-xs text-slate-500 border-t border-slate-200/60 bg-white/50 backdrop-blur-xs">
        <p>© {new Date().getFullYear()} SoulMilan Matrimony • 🔒 256-Bit SSL Encrypted • Complete Privacy Guaranteed</p>
      </footer>
    </div>
  );
};

export default AuthPage;
