import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Camera,
  User,
  GraduationCap,
  Users,
  FileText,
  Heart,
  ChevronRight,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  Edit3,
  Eye,
  Check,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '../store/useAuthStore';
import { profilesService } from '@/features/profiles/api/profilesService';
import { useProfileCompletion } from '@/features/profiles/hooks/useProfileCompletion';

export const ProfileCompletionPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { percentage, tips, missingFields, breakdown, loading, refetch } = useProfileCompletion();

  const [savingQuickFill, setSavingQuickFill] = useState(false);
  const [quickFillSuccess, setQuickFillSuccess] = useState(false);

  // Quick fill state for immediately resolving missing items
  const [quickAboutMe, setQuickAboutMe] = useState('');
  const [quickEducation, setQuickEducation] = useState('');
  const [quickOccupation, setQuickOccupation] = useState('');
  const [quickAnnualIncome, setQuickAnnualIncome] = useState('');
  const [quickPhotoUrl, setQuickPhotoUrl] = useState('');

  // Fetch current profile to prefill quick actions
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await profilesService.getMyProfile();
        if (res?.profile) {
          setQuickAboutMe(res.profile.aboutMe || '');
          setQuickEducation(res.profile.education || '');
          setQuickOccupation(res.profile.occupation || '');
          setQuickAnnualIncome(res.profile.annualIncome ? String(res.profile.annualIncome) : '');
        }
      } catch (err) {
        console.error('Failed to load profile for quick completion', err);
      }
    };
    loadProfile();
  }, []);

  const handleQuickSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingQuickFill(true);
    setQuickFillSuccess(false);

    try {
      const updatePayload: Record<string, any> = {};
      if (quickAboutMe) updatePayload.aboutMe = quickAboutMe;
      if (quickEducation) updatePayload.education = quickEducation;
      if (quickOccupation) updatePayload.occupation = quickOccupation;
      if (quickAnnualIncome) updatePayload.annualIncome = Number(quickAnnualIncome.replace(/\D/g, ''));
      if (quickPhotoUrl) {
        const currentProfile = await profilesService.getMyProfile();
        const existingPhotos = currentProfile?.profile?.photos || [];
        updatePayload.photos = [...existingPhotos, quickPhotoUrl];
      }

      await profilesService.saveMyProfile(updatePayload);
      await refetch();
      setQuickFillSuccess(true);
      setQuickPhotoUrl('');
      setTimeout(() => setQuickFillSuccess(false), 4000);
    } catch (err) {
      console.error('Failed to save quick updates', err);
    } finally {
      setSavingQuickFill(false);
    }
  };

  const milestones = [
    {
      id: 'basicInfo',
      title: 'Personal & Basic Details',
      weight: '20%',
      icon: User,
      score: breakdown?.basicInfo?.score ?? 20,
      maxScore: breakdown?.basicInfo?.maxScore ?? 20,
      completed: breakdown?.basicInfo?.completed ?? true,
      description: 'Full name, gender, date of birth, height, mother tongue, and sub-caste.',
      linkTab: 'personal',
    },
    {
      id: 'photos',
      title: 'Profile Photos & Gallery',
      weight: '20%',
      icon: Camera,
      score: breakdown?.photos?.score ?? (user?.photoUrl ? 20 : 0),
      maxScore: breakdown?.photos?.maxScore ?? 20,
      completed: breakdown?.photos?.completed ?? !!user?.photoUrl,
      description: 'At least 1-3 high quality recent photos showing your face clearly.',
      linkTab: 'photos',
    },
    {
      id: 'educationCareer',
      title: 'Education & Profession',
      weight: '20%',
      icon: GraduationCap,
      score: breakdown?.educationCareer?.score ?? 15,
      maxScore: breakdown?.educationCareer?.maxScore ?? 20,
      completed: breakdown?.educationCareer?.completed ?? false,
      description: 'Highest educational qualification, occupation/designation, and annual income.',
      linkTab: 'career',
    },
    {
      id: 'family',
      title: 'Family Background & Lineage',
      weight: '15%',
      icon: Users,
      score: breakdown?.family?.score ?? 10,
      maxScore: breakdown?.family?.maxScore ?? 15,
      completed: breakdown?.family?.completed ?? false,
      description: 'Parents background, siblings, joint/nuclear family status, and native town.',
      linkTab: 'family',
    },
    {
      id: 'aboutMe',
      title: 'About Me & Lifestyle',
      weight: '10%',
      icon: FileText,
      score: breakdown?.aboutMe?.score ?? 5,
      maxScore: breakdown?.aboutMe?.maxScore ?? 10,
      completed: breakdown?.aboutMe?.completed ?? false,
      description: 'A genuine 2-3 sentence bio describing your personality, values, and passions.',
      linkTab: 'about',
    },
    {
      id: 'partnerPreferences',
      title: 'Partner Expectations',
      weight: '15%',
      icon: Heart,
      score: breakdown?.partnerPreferences?.score ?? 10,
      maxScore: breakdown?.partnerPreferences?.maxScore ?? 15,
      completed: breakdown?.partnerPreferences?.completed ?? false,
      description: 'Age range, preferred height, education level, and expected community match.',
      linkTab: 'partner',
    },
  ];

  const getTier = (pct: number) => {
    if (pct >= 90) return { name: 'Platinum Verified', color: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
    if (pct >= 70) return { name: 'Gold Trust Level', color: 'bg-amber-100 text-amber-800 border-amber-300' };
    if (pct >= 50) return { name: 'Silver Verified', color: 'bg-sky-100 text-sky-800 border-sky-300' };
    return { name: 'Basic Profile', color: 'bg-rose-100 text-rose-800 border-rose-300' };
  };

  const tier = getTier(percentage);

  return (
    <div className="min-h-screen bg-[#FFF9F5]/70 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header Breadcrumb & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
              <Link to="/dashboard" className="hover:text-[#B22222]">Dashboard</Link>
              <span>/</span>
              <span className="text-slate-800">Profile Completion</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
              <span>Profile Strength & Completion</span>
              <ShieldCheck className="w-6 h-6 text-emerald-600" />
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Higher profile scores receive up to <strong>5x more matchmaking proposals</strong> and prominent placement in search results.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link to="/profile/edit">
              <Button variant="royal" className="gap-2 text-xs shadow-md shadow-red-900/15">
                <Edit3 className="w-4 h-4" />
                <span>Full Profile Editor</span>
              </Button>
            </Link>
            {user?.id && (
              <Link to={`/profile/${user.id}`}>
                <Button variant="outline" className="gap-2 text-xs bg-white">
                  <Eye className="w-4 h-4 text-slate-500" />
                  <span>View Public Profile</span>
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Hero Score Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-white to-amber-50/40 border border-amber-200/60 shadow-lg p-6 sm:p-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Left Score Gauge */}
            <div className="md:col-span-4 flex flex-col items-center justify-center p-4 border-b md:border-b-0 md:border-r border-slate-100 text-center">
              <div className="relative flex items-center justify-center w-36 h-36 rounded-full bg-slate-50 border-4 border-amber-400/40 shadow-inner">
                <div className="flex flex-col items-center">
                  <span className="text-4xl font-black text-slate-900 tracking-tighter">
                    {percentage}%
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                    Completed
                  </span>
                </div>
              </div>
              <div className="mt-3">
                <Badge className={`text-xs px-3 py-1 font-bold border ${tier.color}`}>
                  {tier.name}
                </Badge>
              </div>
            </div>

            {/* Right Information & Tips */}
            <div className="md:col-span-8 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">
                  {percentage >= 90
                    ? '🎉 Outstanding! Your profile is almost fully complete.'
                    : percentage >= 70
                    ? '👍 Good progress! Complete the remaining milestones for 100% trust.'
                    : '⚡ Complete your profile to unlock premium matches.'}
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => refetch()}
                  disabled={loading}
                  className="text-xs text-slate-500 hover:text-slate-800"
                >
                  <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
                  Refresh Score
                </Button>
              </div>

              {/* Progress bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>Profile Trust Score</span>
                  <span className="text-[#B22222] font-bold">{percentage} / 100</span>
                </div>
                <Progress value={percentage} className="h-3 bg-slate-100" />
              </div>

              {/* Recommendation Badges */}
              {tips.length > 0 && (
                <div className="bg-amber-50/70 border border-amber-200/60 rounded-2xl p-4 space-y-2">
                  <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    Recommended Actions for You:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {tips.map((tip, idx) => (
                      <span
                        key={idx}
                        className="text-xs font-medium bg-white text-slate-700 px-3 py-1.5 rounded-xl border border-amber-200/80 shadow-2xs flex items-center gap-1.5"
                      >
                        <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                        {tip}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Section Milestones Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">6 Key Profile Milestones</h2>
              <p className="text-xs text-slate-500">Each milestone contributes to your overall profile strength and visibility.</p>
            </div>
            <span className="text-xs font-bold text-slate-600">
              {milestones.filter(m => m.completed).length} of 6 Completed
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {milestones.map((m) => {
              const Icon = m.icon;
              return (
                <Card
                  key={m.id}
                  className={`rounded-2xl transition-all duration-200 hover:shadow-md ${
                    m.completed
                      ? 'border-emerald-200/80 bg-white'
                      : 'border-slate-200/80 bg-white'
                  }`}
                >
                  <CardContent className="p-5 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          m.completed
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100/80 text-amber-800'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-900">{m.title}</h4>
                          <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                            Weight: {m.weight}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">{m.description}</p>
                        <div className="pt-1 flex items-center gap-2">
                          {m.completed ? (
                            <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Section Complete ({m.score}/{m.maxScore} pts)
                            </span>
                          ) : (
                            <span className="text-xs font-semibold text-amber-700 flex items-center gap-1">
                              <AlertCircle className="w-3.5 h-3.5" />
                              Incomplete ({m.score}/{m.maxScore} pts)
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <Link to={`/profile/edit?tab=${m.linkTab}`} className="shrink-0 pt-1">
                      <Button
                        variant={m.completed ? 'outline' : 'royal'}
                        size="sm"
                        className="text-xs gap-1"
                      >
                        <span>{m.completed ? 'Update' : 'Complete'}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Quick-Fill Drawer / Box for Immediate Boost */}
        <Card className="rounded-3xl border border-slate-200/90 shadow-sm bg-white overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-red-50/60 to-amber-50/40 border-b border-slate-100 p-6">
            <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#B22222]" />
              Quick-Fill Express: Boost Score in 2 Minutes
            </CardTitle>
            <CardDescription className="text-xs text-slate-600">
              Fill in the high-impact missing fields below without navigating away. Changes save instantly to your active profile.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-6">
            <form onSubmit={handleQuickSave} className="space-y-4">
              {quickFillSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-semibold flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" />
                  Profile updated successfully! Your completeness score has increased.
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Highest Education
                  </label>
                  <Input
                    placeholder="e.g. B.E. Computer Science, MBA, MBBS"
                    value={quickEducation}
                    onChange={(e) => setQuickEducation(e.target.value)}
                    className="text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Profession / Job Title
                  </label>
                  <Input
                    placeholder="e.g. Senior Software Engineer, Bank Manager"
                    value={quickOccupation}
                    onChange={(e) => setQuickOccupation(e.target.value)}
                    className="text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Annual Income (₹ INR)
                  </label>
                  <Input
                    placeholder="e.g. 1500000"
                    value={quickAnnualIncome}
                    onChange={(e) => setQuickAnnualIncome(e.target.value)}
                    className="text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Add Photo (Image URL)
                  </label>
                  <Input
                    placeholder="https://images.unsplash.com/..."
                    value={quickPhotoUrl}
                    onChange={(e) => setQuickPhotoUrl(e.target.value)}
                    className="text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  About Me / Personal Bio (2-3 Sentences)
                </label>
                <textarea
                  rows={3}
                  placeholder="Tell potential matches about your values, personality, upbringing, and the kind of life partner you are looking for..."
                  value={quickAboutMe}
                  onChange={(e) => setQuickAboutMe(e.target.value)}
                  className="w-full text-xs rounded-xl border border-slate-200 p-3 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B22222]"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <Link to="/profile/edit" className="text-xs font-bold text-[#B22222] hover:underline flex items-center gap-1">
                  <span>Go to Comprehensive Multi-tab Editor</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                <Button
                  type="submit"
                  variant="royal"
                  disabled={savingQuickFill}
                  className="text-xs gap-1.5 shadow-md shadow-red-900/15"
                >
                  {savingQuickFill ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  <span>Save & Recalculate Score</span>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ProfileCompletionPage;
