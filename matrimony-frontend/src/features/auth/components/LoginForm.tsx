import React from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { Heart, Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuthActions } from '../hooks/useAuthActions';
import type { LoginPayload } from '../types';

interface LoginFormInputs {
  email: string;
  password: string;
  rememberMe: boolean;
}

export const LoginForm: React.FC = () => {
  const { login, loading, error, setError } = useAuthActions();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormInputs>({
    defaultValues: {
      email: 'demo@matrimony.com',
      password: 'demo123',
      rememberMe: true,
    },
  });

  const onSubmit = async (data: LoginFormInputs) => {
    try {
      await login({
        emailOrPhone: data.email,
        password: data.password,
      });
    } catch {
      // Error handled by custom hook
    }
  };

  const fillCredentials = (email: string, pass: string) => {
    setValue('email', email);
    setValue('password', pass);
    setError(null);
  };

  return (
    <Card className="w-full max-w-md bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-red-950/5 overflow-hidden">
      <CardHeader className="text-center space-y-2 pb-4">
        <div className="mx-auto inline-flex p-3 rounded-2xl bg-red-50 text-[#B22222] mb-1">
          <Heart className="w-7 h-7 fill-[#B22222]" />
        </div>
        <CardTitle className="text-2xl font-black text-slate-900 tracking-tight">
          Welcome to Matrimony
        </CardTitle>
        <CardDescription className="text-xs text-slate-500 max-w-xs mx-auto">
          Sign in to connect with verified South Indian profiles and explore Porutham compatibility
        </CardDescription>
      </CardHeader>

      <CardContent>
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Email Address or Phone</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <Input
                type="text"
                placeholder="name@example.com or 9876543210"
                className="pl-10"
                {...register('email', { required: 'Email or Phone is required' })}
              />
            </div>
            {errors.email && (
              <p className="text-[11px] text-red-600 font-medium">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">Password</label>
              <a href="#" className="text-[11px] text-[#B22222] hover:underline font-medium">
                Forgot?
              </a>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <Input
                type="password"
                placeholder="••••••••"
                className="pl-10"
                {...register('password', { required: 'Password is required' })}
              />
            </div>
            {errors.password && (
              <p className="text-[11px] text-red-600 font-medium">{errors.password.message}</p>
            )}
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-600">
              <input
                type="checkbox"
                className="rounded border-slate-300 text-[#B22222] focus:ring-[#B22222]"
                {...register('rememberMe')}
              />
              <span>Remember me</span>
            </label>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full h-11 text-sm font-bold bg-[#B22222] hover:bg-[#991B1B] text-white shadow-md shadow-red-950/20"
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

        {/* Demo Fast Logins */}
        <div className="mt-5 p-3 rounded-2xl bg-amber-50/70 border border-amber-200/60 space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-900">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
            <span>Fast One-Click Demo Credentials:</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillCredentials('demo@matrimony.com', 'demo123')}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-amber-200 text-[11px] font-medium text-slate-700 hover:bg-amber-100/50 text-left transition-colors truncate"
            >
              👩 Bride: Soundharya
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('admin@matrimony.com', 'admin123')}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-amber-200 text-[11px] font-medium text-slate-700 hover:bg-amber-100/50 text-left transition-colors truncate"
            >
              🛡️ Admin: Operations
            </button>
          </div>
        </div>
      </CardContent>

      <CardFooter className="bg-slate-50/80 px-6 py-4 border-t border-slate-100 flex items-center justify-center">
        <p className="text-xs text-slate-600">
          New here?{' '}
          <Link to="/onboarding" className="text-[#B22222] font-bold hover:underline">
            Register Free Profile
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
};

export default LoginForm;
