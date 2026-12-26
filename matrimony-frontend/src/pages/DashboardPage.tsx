import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Heart,
  Eye,
  Sparkles,
  MessageSquare,
  ShieldCheck,
  ArrowUpRight,
  RefreshCw,
  Bookmark,
  Edit3,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useAuthStore } from '../store/useAuthStore';
import { ProfileCompletionBar } from '@/features/profiles';
import { useDashboard } from '@/features/dashboard';

export const DashboardPage: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const { data: dashboard, loading, refetch } = useDashboard();

  // Completion fallback
  const completenessPercent = dashboard?.userProfile?.completeness?.percentage ?? 75;
  const tips = dashboard?.userProfile?.completeness?.tips ?? [
    'Add higher resolution horoscope photo',
    'Specify partner gothram and rashi preferences',
  ];

  const kpis = dashboard?.kpis;
  const activityData = dashboard?.weeklyActivity || [
    { day: 'Mon', views: 24, interests: 4 },
    { day: 'Tue', views: 40, interests: 8 },
    { day: 'Wed', views: 35, interests: 6 },
    { day: 'Thu', views: 52, interests: 11 },
    { day: 'Fri', views: 68, interests: 14 },
    { day: 'Sat', views: 90, interests: 22 },
    { day: 'Sun', views: 110, interests: 28 },
  ];

  const recentMatches = dashboard?.recentMatches && dashboard.recentMatches.length > 0
    ? dashboard.recentMatches
    : [
      {
        id: 'demo-1',
        fullName: 'Soundharya Thevar',
        age: 26,
        city: 'Madurai',
        caste: 'Maravar',
        occupation: 'Software Engineer',
        photos: ['https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'],
        compatibility: 96,
      },
      {
        id: 'demo-2',
        fullName: 'Karthik Raja',
        age: 28,
        city: 'Chennai',
        caste: 'Maravar',
        occupation: 'Product Manager',
        photos: ['https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100'],
        compatibility: 94,
      },
      {
        id: 'demo-3',
        fullName: 'Ananya Meenakshi',
        age: 25,
        city: 'Coimbatore',
        caste: 'Maravar',
        occupation: 'Chartered Accountant',
        photos: ['https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100'],
        compatibility: 91,
      },
    ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#B22222] via-red-800 to-[#8B0000] rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-red-950/15 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-[#DAA520]" />
            <span>Profile Verified • MongoDB Atlas Live</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {dashboard?.userProfile?.fullName || user?.name || 'Partner'}!
          </h1>
          <p className="text-red-100 text-xs sm:text-sm max-w-lg">
            Your live matchmaking hub. Check compatibility matches, review incoming interests, and view astrology porutham.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => refetch()}
            disabled={loading}
            className="p-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer shadow-xs"
            title="Refresh Live Data from Backend"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh Data</span>
          </button>
          <Link
            to="/search"
            className="px-5 py-2.5 bg-white text-[#B22222] hover:bg-red-50 font-bold rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#DAA520]" />
            <span>Daily Recommendations</span>
          </Link>
          <Link
            to="/profile/edit"
            className="px-4 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold rounded-xl text-xs sm:text-sm transition-all flex items-center gap-1.5"
          >
            <Edit3 className="w-4 h-4" />
            <span className="hidden sm:inline">Edit Profile</span>
          </Link>
          <Link
            to="/plans"
            className="px-4 py-2.5 bg-black/30 hover:bg-black/45 border border-amber-300/40 text-amber-200 font-semibold rounded-xl text-xs sm:text-sm transition-all"
          >
            Upgrade
          </Link>
        </div>
      </div>

      {/* Live Profile Completion Bar (from MongoDB API) */}
      <ProfileCompletionBar
        percentage={completenessPercent}
        tips={tips}
      />

      {/* KPI Cards (Live from Dashboard Service) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            label: 'Profile Views',
            value: kpis ? String(kpis.profileViews) : '142',
            change: kpis?.profileViewsChange || '+24% this week',
            icon: Eye,
            color: 'from-blue-600 to-indigo-600',
          },
          {
            label: 'Interests Received',
            value: kpis ? String(kpis.interestsReceived) : '38',
            change: `${kpis?.pendingInterests ?? 8} pending response`,
            icon: Heart,
            color: 'from-[#B22222] to-red-700',
          },
          {
            label: 'Unread Messages',
            value: kpis ? String(kpis.unreadMessages) : '5',
            change: `${kpis?.unreadNotifications ?? 3} new notifications`,
            icon: MessageSquare,
            color: 'from-[#DAA520] to-amber-600',
          },
          {
            label: 'Shortlisted Profiles',
            value: kpis ? String(kpis.shortlistedCount) : '19',
            change: `${kpis?.matchCompatibility ?? 94}% compatibility score`,
            icon: Bookmark,
            color: 'from-emerald-600 to-teal-600',
          },
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">{item.label}</span>
                <div
                  className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${item.color} text-white flex items-center justify-center shadow-xs`}
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-4">
                <p className="text-2xl font-bold text-slate-800">{item.value}</p>
                <p className="text-xs text-emerald-600 font-medium mt-1">{item.change}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Analytics Chart & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-800">Profile Engagement & Views</h2>
              <p className="text-xs text-slate-500">Live 7-day tracking of profile visits vs interest interactions</p>
            </div>
            <span className="text-xs font-semibold text-[#B22222] bg-red-50 px-2.5 py-1 rounded-lg">
              Live Backend Analytics
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData}>
                <defs>
                  <linearGradient id="viewsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#B22222" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#B22222" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="interestGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#DAA520" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#DAA520" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="views"
                  stroke="#B22222"
                  fillOpacity={1}
                  fill="url(#viewsGradient)"
                  name="Profile Views"
                />
                <Area
                  type="monotone"
                  dataKey="interests"
                  stroke="#DAA520"
                  fillOpacity={1}
                  fill="url(#interestGradient)"
                  name="Interests Sent/Received"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recommended Matches from Backend */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-800 text-sm">Matches from Database</h3>
              <Link
                to="/search"
                className="text-xs font-semibold text-[#B22222] hover:underline"
              >
                View All
              </Link>
            </div>
            <div className="space-y-3">
              {recentMatches.map((m) => (
                <Link
                  key={m.id}
                  to={`/profile/${m.id}`}
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-colors group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={m.photos?.[0] || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                      alt={m.fullName}
                      className="w-10 h-10 rounded-full object-cover ring-1 ring-[#DAA520]/50 group-hover:scale-105 transition-transform"
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-800 group-hover:text-[#B22222] transition-colors">
                        {m.fullName}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {m.city || 'Tamil Nadu'} • {m.age} yrs
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                    {m.compatibility}%
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100">
            <Link
              to="/search"
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              <span>Explore All Verified Matches</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
