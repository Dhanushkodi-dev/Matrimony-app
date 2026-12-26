import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { User, Eye, Check } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

interface ProfileSettingsInputs {
  name: string;
  email: string;
  location: string;
  occupation: string;
  bio: string;
  phonePrivacy: string;
  emailAlerts: boolean;
}

export const SettingsPage: React.FC = () => {
  const { user, updateUser } = useAuthStore();
  const [savedSuccess, setSavedSuccess] = useState(false);

  const { register, handleSubmit } = useForm<ProfileSettingsInputs>({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      location: user?.location || '',
      occupation: user?.occupation || '',
      bio: user?.bio || 'Looking for an understanding life partner.',
      phonePrivacy: 'verified_only',
      emailAlerts: true,
    },
  });

  const onSubmit = (data: ProfileSettingsInputs) => {
    updateUser({
      name: data.name,
      location: data.location,
      occupation: data.occupation,
      bio: data.bio,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Account & Privacy Settings</h1>
        <p className="text-xs text-slate-500">Manage your profile visibility, notification preferences, and security</p>
      </div>

      {savedSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>Your settings have been saved successfully!</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Profile Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-800 pb-2 border-b border-slate-100">
            <User className="w-4 h-4 text-rose-600" />
            <span>Profile Details</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Display Name</label>
              <input
                type="text"
                {...register('name')}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-rose-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                disabled
                {...register('email')}
                className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-500 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Current City / Location</label>
              <input
                type="text"
                {...register('location')}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-rose-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Occupation</label>
              <input
                type="text"
                {...register('occupation')}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-rose-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">About Me / Bio</label>
            <textarea
              rows={3}
              {...register('bio')}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-rose-500"
            />
          </div>
        </div>

        {/* Privacy & Phone Visibility */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-800 pb-2 border-b border-slate-100">
            <Eye className="w-4 h-4 text-rose-600" />
            <span>Privacy & Contact Visibility</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Who can view my phone number?</label>
            <select
              {...register('phonePrivacy')}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-rose-500"
            >
              <option value="verified_only">Only Members with Verified Premium Plans</option>
              <option value="accepted_only">Only Members whose Interest I have Accepted</option>
              <option value="hidden">Hide from all members (Request on chat)</option>
            </select>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div>
              <p className="text-xs font-semibold text-slate-700">Email Match Alerts</p>
              <p className="text-[11px] text-slate-500">Receive daily curated profile digests in your inbox</p>
            </div>
            <input
              type="checkbox"
              {...register('emailAlerts')}
              className="rounded border-slate-300 text-rose-600 focus:ring-rose-500 w-4 h-4"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors"
          >
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
};
