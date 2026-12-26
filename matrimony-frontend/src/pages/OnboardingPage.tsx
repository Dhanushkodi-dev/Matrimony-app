import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Heart, CheckCircle2, Phone, Mail, Lock } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { authService } from '@/features/auth/api/authService';
import { profilesService } from '@/features/profiles/api/profilesService';

interface OnboardingFormInputs {
  phone: string;
  email: string;
  password: string;
  profileFor: string;
  fullName: string;
  gender: 'male' | 'female';
  dob: string;
  religion: string;
  caste: string;
  motherTongue: string;
  education: string;
  occupation: string;
  annualIncome: string;
  city: string;
}

export const OnboardingPage: React.FC = () => {
  const [step, setStep] = useState(1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OnboardingFormInputs>({
    defaultValues: {
      profileFor: 'self',
      gender: 'female',
      religion: 'Hindu',
      caste: 'Maravar',
      motherTongue: 'Tamil',
      city: 'Madurai',
      annualIncome: '1200000',
    },
  });

  const onSubmit = async (data: OnboardingFormInputs) => {
    setErrorMsg(null);
    try {
      // 1. Register User in MongoDB backend
      const authRes = await authService.register({
        phone: data.phone.trim(),
        email: data.email ? data.email.trim() : undefined,
        password: data.password,
        fullName: data.fullName,
      });

      // 2. Create Profile in MongoDB backend
      try {
        await profilesService.saveMyProfile({
          profileFor: data.profileFor,
          fullName: data.fullName,
          gender: data.gender,
          dateOfBirth: new Date(data.dob || '1998-05-15'),
          religion: data.religion || 'Hindu',
          caste: data.caste || 'Maravar',
          motherTongue: data.motherTongue || 'Tamil',
          education: data.education,
          occupation: data.occupation,
          annualIncome: Number(data.annualIncome.replace(/\D/g, '')) || 1200000,
          city: data.city,
          state: 'Tamil Nadu',
        });
      } catch {
        // Profile creation failure non-blocking for login
      }

      // 3. Update client Auth store
      login(
        {
          id: authRes.user.id,
          name: data.fullName,
          email: data.email,
          gender: data.gender,
          age: 26,
          religion: data.religion || 'Hindu',
          caste: data.caste || 'Maravar',
          occupation: data.occupation,
          location: data.city,
          isVerified: true,
          membershipPlan: 'free',
        },
        authRes.accessToken,
      );

      navigate('/dashboard');
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        'Registration failed. Please check if your phone number or email is already registered.';
      setErrorMsg(msg);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-xl shadow-red-950/5">
        <div className="flex items-center justify-between pb-6 border-b border-slate-100 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B22222] uppercase tracking-wider mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Step {step} of 2</span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {step === 1 ? 'Account & Personal Basics' : 'Community, Career & Location'}
            </h1>
          </div>
          <div className="flex items-center space-x-2">
            <span
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                step === 1 ? 'bg-[#B22222] text-white' : 'bg-emerald-500 text-white'
              }`}
            >
              {step === 2 ? <CheckCircle2 className="w-4 h-4" /> : '1'}
            </span>
            <div className="w-6 h-0.5 bg-slate-200" />
            <span
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                step === 2 ? 'bg-[#B22222] text-white' : 'bg-slate-100 text-slate-400'
              }`}
            >
              2
            </span>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 text-red-700 text-xs border border-red-200">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mobile Number (Required)
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="tel"
                      placeholder="+91 9876543210"
                      {...register('phone', { required: 'Mobile number is required' })}
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-[#B22222] focus:bg-white"
                    />
                  </div>
                  {errors.phone && (
                    <p className="text-[11px] text-red-500 mt-1">{errors.phone.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      placeholder="you@example.com"
                      {...register('email')}
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-[#B22222] focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Create Password (min 6 chars)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    {...register('password', {
                      required: 'Password is required',
                      minLength: { value: 6, message: 'Minimum 6 characters' },
                    })}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-[#B22222] focus:bg-white"
                  />
                </div>
                {errors.password && (
                  <p className="text-[11px] text-red-500 mt-1">{errors.password.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    This Profile is for
                  </label>
                  <select
                    {...register('profileFor')}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#B22222]"
                  >
                    <option value="self">Myself</option>
                    <option value="son">My Son</option>
                    <option value="daughter">My Daughter</option>
                    <option value="brother">My Brother</option>
                    <option value="sister">My Sister</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Radhika Thevar"
                    {...register('fullName', { required: 'Name is required' })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#B22222]"
                  />
                  {errors.fullName && (
                    <p className="text-[11px] text-red-500 mt-1">{errors.fullName.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Gender
                  </label>
                  <select
                    {...register('gender')}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#B22222]"
                  >
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    {...register('dob', { required: 'Date of birth is required' })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#B22222]"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-6 py-2.5 bg-gradient-to-r from-[#B22222] to-red-700 hover:brightness-110 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-red-950/10 cursor-pointer"
                >
                  Continue to Step 2
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Religion
                  </label>
                  <input
                    type="text"
                    placeholder="Hindu"
                    {...register('religion')}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#B22222]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Caste / Community
                  </label>
                  <input
                    type="text"
                    placeholder="Maravar"
                    {...register('caste')}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#B22222]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mother Tongue
                  </label>
                  <input
                    type="text"
                    placeholder="Tamil"
                    {...register('motherTongue')}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#B22222]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Highest Education
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. B.E. / MBA / MBBS"
                    {...register('education')}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#B22222]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Occupation
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Senior Software Engineer"
                    {...register('occupation')}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#B22222]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Current City
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Madurai, Chennai"
                    {...register('city')}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#B22222]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Annual Income (₹)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 1400000"
                    {...register('annualIncome')}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#B22222]"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-2.5 bg-gradient-to-r from-[#B22222] to-red-700 hover:brightness-110 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-red-950/10 flex items-center gap-2 cursor-pointer disabled:opacity-70"
                >
                  <Heart className="w-4 h-4 fill-white" />
                  <span>{isSubmitting ? 'Registering...' : 'Complete Registration'}</span>
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
