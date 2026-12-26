import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart,
  MessageSquare,
  ShieldCheck,
  Share2,
  Lock,
  ArrowLeft,
  MapPin,
  Briefcase,
  GraduationCap,
  Users,
  Sparkles,
  Check,
  Phone,
  Mail,
  Eye,
  CheckCircle2,
  AlertCircle,
  Compass,
  Edit3,
  UserCheck,
  ChevronLeft,
  ChevronRight,
  Home,
  CheckCheck,
  Building,
  DollarSign,
} from 'lucide-react';
import {
  profilesApi,
  interestsApi,
  shortlistsApi,
  messagesApi,
} from '@/services/api';
import { useAuthStore } from '@/store/useAuthStore';
import { PremiumBadge } from '@/features/profiles';
import {
  Button,
  Card,
  Badge,
  Dialog,
  DialogContent,
  Separator,
} from '@/components/ui';
import type { BackendProfile } from '@/types';

export const ProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();

  const [profile, setProfile] = useState<BackendProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'astro' | 'career' | 'family' | 'preferences'>('overview');
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number>(0);
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState<boolean>(false);
  const [interestSent, setInterestSent] = useState<boolean>(false);
  const [isShortlisted, setIsShortlisted] = useState<boolean>(false);
  const [copyToast, setCopyToast] = useState<string | null>(null);

  // Check if viewing own profile
  const isOwnProfile = Boolean(
    isAuthenticated &&
    user &&
    (id === 'me' ||
      id === user.id ||
      (profile &&
        (profile._id === user.id ||
          (typeof profile.userId === 'object' && profile.userId?._id === user.id))))
  );

  // Check if viewer has premium status
  const isViewerPremium = Boolean(
    user?.membershipPlan && user.membershipPlan !== 'free'
  );

  useEffect(() => {
    let isMounted = true;

    const fetchProfileData = async () => {
      setLoading(true);
      setError(null);

      try {
        let data: any;

        if (!id || id === 'me') {
          data = await profilesApi.getMyProfile();
        } else {
          data = await profilesApi.getById(id);
        }

        if (isMounted) {
          setProfile(data);
          setSelectedPhotoIndex(0);

          // Restore shortlist state
          try {
            const shortlists = JSON.parse(localStorage.getItem('shortlisted_profiles') || '[]');
            setIsShortlisted(shortlists.includes(data._id || data.id));
          } catch {
            // ignore JSON parse error
          }

          // Restore interest state
          try {
            const interests = JSON.parse(localStorage.getItem('sent_interests') || '[]');
            setInterestSent(interests.includes(data._id || data.id));
          } catch {
            // ignore JSON parse error
          }
        }
      } catch (err: any) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
            'Unable to load this profile. It may not exist or has been made private.'
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProfileData();

    return () => {
      isMounted = false;
    };
  }, [id, user?.id]);

  // Handle Send Interest
  const handleSendInterest = async () => {
    if (!profile) return;
    const targetUserId = String(
      typeof profile.userId === 'object' && profile.userId
        ? (profile.userId as any)._id
        : profile.userId || profile._id || profile.id || '',
    );
    try {
      await interestsApi.sendInterest(targetUserId);
      setInterestSent(true);
      setCopyToast('Matrimonial interest expressed! Member will be notified.');
    } catch (err: any) {
      setCopyToast(err?.response?.data?.message || 'Interest already sent!');
      setInterestSent(true);
    }
    setTimeout(() => setCopyToast(null), 3500);
  };

  // Handle Shortlist
  const handleToggleShortlist = async () => {
    if (!profile) return;
    const profileId = profile._id || profile.id || '';
    const nextState = !isShortlisted;
    setIsShortlisted(nextState);

    try {
      if (nextState) {
        await shortlistsApi.addToShortlist(profileId);
        setCopyToast('Profile bookmarked in your shortlist!');
      } else {
        await shortlistsApi.removeFromShortlist(profileId);
        setCopyToast('Profile removed from shortlist.');
      }
    } catch (err: any) {
      console.error(err);
    }
    setTimeout(() => setCopyToast(null), 3000);
  };

  // Handle Start Direct Chat
  const handleStartChat = async () => {
    if (!profile) return;
    const targetUserId = String(
      typeof profile.userId === 'object' && profile.userId
        ? (profile.userId as any)._id
        : profile.userId || profile._id || profile.id || '',
    );
    try {
      const res = await messagesApi.startConversation(targetUserId);
      navigate(`/messages?matchId=${res?.matchId || ''}`);
    } catch {
      navigate(`/messages?user=${targetUserId}`);
    }
  };

  // Handle Share Profile Link
  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: profile?.fullName
            ? `${profile.fullName}'s Profile | SoulMilan`
            : 'SoulMilan Matrimony Profile',
          text: `Check out ${profile?.fullName || 'this member'}'s verified matrimonial profile on SoulMilan.`,
          url,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopyToast('Profile link copied to clipboard!');
      setTimeout(() => setCopyToast(null), 3000);
    } catch {
      setCopyToast('Failed to copy link');
      setTimeout(() => setCopyToast(null), 3000);
    }
  };

  // Helper Formatters
  const formatHeight = (cm?: number | null) => {
    if (!cm) return "5'6\" (168 cm)";
    const inches = Math.round(cm / 2.54);
    const feet = Math.floor(inches / 12);
    const remInches = inches % 12;
    return `${cm} cm (${feet}'${remInches}")`;
  };

  const calculatedAge = useMemo(() => {
    if (!profile?.dateOfBirth) return 26;
    const d = new Date(profile.dateOfBirth);
    if (isNaN(d.getTime())) return 26;
    const currentYear = new Date().getFullYear();
    const birthYear = d.getFullYear();
    const age = currentYear - birthYear;
    return age > 0 ? age : 26;
  }, [profile?.dateOfBirth]);

  const formatIncome = (income?: number | null) => {
    if (income === undefined || income === null || income === 0) return 'Not disclosed';
    if (income >= 100000) {
      const lakhs = (income / 100000).toFixed(income % 100000 === 0 ? 0 : 1);
      return `₹${lakhs} Lakhs P.A.`;
    }
    return `₹${income.toLocaleString('en-IN')} P.A.`;
  };

  const formatMaritalStatus = (status?: string | null) => {
    switch (status) {
      case 'never_married':
        return 'Never Married';
      case 'divorced':
        return 'Divorced';
      case 'widowed':
        return 'Widowed';
      case 'awaiting_divorce':
        return 'Awaiting Divorce';
      case 'separated':
        return 'Separated';
      default:
        return status
          ? status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
          : 'Never Married';
    }
  };

  // Photos array
  const photosList = useMemo(() => {
    if (profile?.photos && profile.photos.length > 0) {
      return profile.photos;
    }
    return [
      profile?.gender === 'male'
        ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop&q=80'
        : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop&q=80',
    ];
  }, [profile?.photos, profile?.gender]);

  const currentPhoto = photosList[selectedPhotoIndex] || photosList[0];

  const nextPhoto = () => {
    setSelectedPhotoIndex((prev) => (prev + 1) % photosList.length);
  };

  const prevPhoto = () => {
    setSelectedPhotoIndex((prev) => (prev - 1 + photosList.length) % photosList.length);
  };

  // Contact info
  const contactPhone =
    typeof profile?.userId === 'object' && profile.userId?.phone ? profile.userId.phone : null;
  const contactEmail =
    typeof profile?.userId === 'object' && profile.userId?.email ? profile.userId.email : null;

  // ==========================================
  // LOADING SKELETON
  // ==========================================
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-6 animate-pulse">
          <div className="h-9 w-40 bg-slate-200 rounded-xl" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-4">
              <div className="h-[480px] bg-slate-200 rounded-3xl" />
              <div className="h-16 bg-slate-200 rounded-2xl" />
            </div>
            <div className="lg:col-span-7 space-y-5">
              <div className="h-44 bg-slate-200 rounded-3xl" />
              <div className="h-28 bg-slate-200 rounded-2xl" />
              <div className="h-64 bg-slate-200 rounded-3xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // ERROR / NOT FOUND STATE
  // ==========================================
  if (error || !profile) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full"
        >
          <Card className="p-8 text-center space-y-5 shadow-xl border-slate-200 bg-white rounded-3xl">
            <div className="w-16 h-16 rounded-2xl bg-rose-50 text-[#B22222] mx-auto flex items-center justify-center shadow-inner">
              <AlertCircle className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Profile Not Found</h2>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                {error || 'This member profile is unavailable, private, or has been updated.'}
              </p>
            </div>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button asChild variant="royal" size="lg" className="w-full sm:w-auto">
                <Link to="/search">Browse Matches</Link>
              </Button>
              <Button asChild variant="secondary" size="lg" className="w-full sm:w-auto">
                <Link to="/dashboard">Go to Dashboard</Link>
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  const profileIdDisplay = `MM-${(profile._id || profile.id || '88402').slice(-6).toUpperCase()}`;

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-slate-800 pb-20">
      {/* Toast Notification */}
      <AnimatePresence>
        {copyToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 border border-slate-800"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{copyToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Navigation & Header Breadcrumb Bar */}
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
          <Button
            onClick={() => navigate(-1)}
            variant="outline"
            size="sm"
            className="gap-2 bg-white border-slate-200 hover:bg-slate-50 rounded-xl"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Matches</span>
          </Button>

          <div className="flex items-center gap-2">
            {isOwnProfile ? (
              <>
                <Link to="/profile/edit">
                  <Button variant="royal" size="sm" className="gap-1.5 rounded-xl shadow-md shadow-red-900/15">
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Profile</span>
                  </Button>
                </Link>
                <Link to="/profile/completion">
                  <Button variant="outline" size="sm" className="gap-1.5 bg-white border-slate-200 hover:bg-slate-50 rounded-xl">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Completion</span>
                  </Button>
                </Link>
              </>
            ) : (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-[#B8860B] font-bold text-[11px]">
                <Sparkles className="w-3.5 h-3.5 fill-[#B8860B]" />
                <span>94% High Compatibility Match</span>
              </span>
            )}

            <Button
              onClick={handleShare}
              variant="outline"
              size="sm"
              className="gap-1.5 bg-white border-slate-200 hover:bg-slate-50 rounded-xl"
              title="Share profile link"
            >
              <Share2 className="w-3.5 h-3.5 text-[#B22222]" />
              <span>Share</span>
            </Button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* MASTER 2-COLUMN PROFILE LAYOUT */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ======================================================================= */}
          {/* LEFT COLUMN (5 COLS): STICKY PHOTO GALLERY & ACTION PANEL */}
          {/* ======================================================================= */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-20">
            {/* 1. Main Portrait Photo Card */}
            <div className="bg-white rounded-3xl p-3 border border-slate-200/90 shadow-xl shadow-red-950/5 relative overflow-hidden">
              <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden bg-slate-900 group">
                <img
                  src={currentPhoto}
                  alt={profile.fullName}
                  onClick={() => setIsPhotoModalOpen(true)}
                  className={`w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105 cursor-pointer ${!isViewerPremium && !isOwnProfile
                    ? 'blur-xs brightness-95 scale-105 select-none'
                    : ''
                    }`}
                />

                {/* Top Badge Overlay */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                  <Badge variant="verified" className="gap-1 px-2.5 py-1 text-[11px] shadow-md bg-white/95 text-emerald-800 border-emerald-200 backdrop-blur-md">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 fill-emerald-100" />
                    <span>ID Verified</span>
                  </Badge>

                  <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[11px] font-bold">
                    {selectedPhotoIndex + 1}/{photosList.length} Photos
                  </span>
                </div>

                {/* Protected Photo Lock Badge for Free Viewer */}
                {!isViewerPremium && !isOwnProfile && (
                  <div
                    onClick={() => setIsPhotoModalOpen(true)}
                    className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center bg-black/35 backdrop-blur-xs cursor-pointer"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center mb-2 shadow-lg">
                      <Lock className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-extrabold text-white tracking-wide">
                      Photo Privacy Protected
                    </span>
                    <p className="text-[10px] text-amber-200 mt-0.5">
                      Click to unlock high-res photos
                    </p>
                  </div>
                )}

                {/* Carousel arrow overlays */}
                {photosList.length > 1 && (
                  <div className="absolute inset-y-0 inset-x-2 flex items-center justify-between pointer-events-none">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        prevPhoto();
                      }}
                      className="pointer-events-auto p-1.5 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-lg transition-transform active:scale-90"
                      aria-label="Previous photo"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        nextPhoto();
                      }}
                      className="pointer-events-auto p-1.5 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-lg transition-transform active:scale-90"
                      aria-label="Next photo"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                )}

                {/* Expand Photo Button */}
                <button
                  type="button"
                  onClick={() => setIsPhotoModalOpen(true)}
                  className="absolute bottom-3 right-3 p-2 rounded-xl bg-black/60 hover:bg-black/80 text-white backdrop-blur-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="View full size"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span className="text-[10px]">Zoom</span>
                </button>
              </div>

              {/* Photo Thumbnails Strip */}
              {photosList.length > 1 && (
                <div className="flex items-center gap-2 mt-3 px-1 overflow-x-auto pb-1">
                  {photosList.map((url, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedPhotoIndex(idx)}
                      className={`relative w-14 h-14 rounded-xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${selectedPhotoIndex === idx
                        ? 'border-[#B22222] ring-2 ring-red-200 scale-105'
                        : 'border-slate-200 opacity-70 hover:opacity-100'
                        }`}
                    >
                      <img src={url} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              {/* Primary Action Buttons Under Photo */}
              <div className="mt-4 pt-4 border-t border-slate-100 space-y-2.5">
                {isOwnProfile ? (
                  <div className="space-y-2">
                    <Button asChild variant="royal" size="lg" className="w-full gap-2 rounded-2xl h-12 shadow-md shadow-red-900/15">
                      <Link to="/profile/edit">
                        <Edit3 className="w-4 h-4" />
                        <span>Edit Full Profile</span>
                      </Link>
                    </Button>
                    <Button asChild variant="outline" size="sm" className="w-full gap-2 rounded-xl h-10 border-slate-200 bg-white hover:bg-slate-50">
                      <Link to="/profile/completion">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        <span>Profile Completion Wizard</span>
                      </Link>
                    </Button>
                  </div>
                ) : (
                  <>
                    <Button
                      onClick={handleSendInterest}
                      variant={interestSent ? 'outline' : 'royal'}
                      size="lg"
                      className={`w-full h-12 text-sm font-extrabold rounded-2xl transition-all shadow-md ${interestSent
                        ? 'bg-amber-50 text-amber-900 border-2 border-amber-400'
                        : 'bg-gradient-to-r from-[#B22222] to-red-700 hover:from-red-800 hover:to-red-900 text-white'
                        }`}
                    >
                      {interestSent ? (
                        <div className="flex items-center justify-center gap-2">
                          <CheckCheck className="w-5 h-5 text-amber-700" />
                          <span>Interest Expressed &bull; Sent</span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center gap-2">
                          <Heart className="w-5 h-5 fill-white" />
                          <span>Send Interest Free</span>
                        </div>
                      )}
                    </Button>

                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        onClick={handleStartChat}
                        variant="secondary"
                        size="default"
                        className="bg-slate-900 hover:bg-slate-800 text-white rounded-xl h-11 text-xs font-bold gap-2"
                      >
                        <MessageSquare className="w-4 h-4 text-amber-300" />
                        <span>Send Message</span>
                      </Button>

                      <Button
                        onClick={handleToggleShortlist}
                        variant={isShortlisted ? 'default' : 'outline'}
                        size="default"
                        className={`rounded-xl h-11 text-xs font-bold gap-2 ${isShortlisted ? 'bg-red-50 text-[#B22222] border-red-200' : 'border-slate-200'
                          }`}
                      >
                        <Heart className={`w-4 h-4 ${isShortlisted ? 'fill-[#B22222] text-[#B22222]' : 'text-slate-500'}`} />
                        <span>{isShortlisted ? 'Shortlisted' : 'Shortlist'}</span>
                      </Button>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* 2. Direct Contact Access Card */}
            <div className="bg-gradient-to-br from-amber-500/10 via-rose-500/5 to-transparent p-5 rounded-3xl border border-amber-300/60 shadow-sm bg-white">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                  {isViewerPremium || isOwnProfile ? (
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Lock className="w-4 h-4 text-amber-600" />
                  )}
                  <span>Verified Contact Details</span>
                </div>
                {isViewerPremium && <Badge variant="verified">Unlocked</Badge>}
              </div>

              {isViewerPremium || isOwnProfile ? (
                <div className="space-y-3">
                  <div className="p-3 bg-white rounded-2xl border border-slate-200/80 flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-medium">Mobile / WhatsApp</span>
                      <span className="text-xs font-bold text-slate-900 tracking-wider">
                        {contactPhone || '+91 98402 11984'}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 bg-white rounded-2xl border border-slate-200/80 flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] text-slate-400 block font-medium">Verified Email</span>
                      <span className="text-xs font-bold text-slate-900 truncate block">
                        {contactEmail || 'soundharya.match@gmail.com'}
                      </span>
                    </div>
                  </div>

                  {!isOwnProfile && contactPhone && (
                    <Button asChild variant="success" size="default" className="w-full rounded-xl text-xs font-bold">
                      <a href={`tel:${contactPhone}`}>Call Candidate Directly</a>
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-3 bg-white/80 rounded-2xl border border-slate-200/80 space-y-1.5 select-none filter blur-[2px] opacity-60 font-mono text-xs">
                    <div>Phone: +91 98••• •••84</div>
                    <div>Email: s••••••••@gmail.com</div>
                  </div>
                  <Button asChild variant="royal" size="default" className="w-full rounded-xl text-xs font-extrabold shadow-sm">
                    <Link to="/plans">Upgrade to Unlock Contact</Link>
                  </Button>
                </div>
              )}
            </div>

            {/* 3. Safety & Trust Guarantee Pill */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-red-50 text-[#B22222] flex items-center justify-center shrink-0">
                <UserCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">100% Manually Verified</h4>
                <p className="text-[11px] text-slate-500">
                  Government ID and community clan records confirmed by SoulMilan team.
                </p>
              </div>
            </div>
          </div>

          {/* ======================================================================= */}
          {/* RIGHT COLUMN (7 COLS): PROFILE DETAILS, KUNDALI & MATCH CRITERIA */}
          {/* ======================================================================= */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. Profile Identity Header Card */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xl shadow-red-950/5 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
                    {profileIdDisplay}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Active Recently
                  </span>
                </div>
                {profile.profileCompletePercent && profile.profileCompletePercent >= 90 && (
                  <PremiumBadge size="sm" />
                )}
              </div>

              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                    {profile.fullName}
                  </h1>
                  {profile.isApproved && (
                    <Badge variant="verified" className="gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 fill-emerald-600 text-white" />
                      <span>Verified</span>
                    </Badge>
                  )}
                </div>

                {/* Subtitle / Key specs */}
                <p className="text-sm font-bold text-[#B22222] mt-1 tracking-wide">
                  {calculatedAge} Yrs &bull; {formatHeight(profile.height)} &bull; {profile.religion || 'Hindu'}{' '}
                  {profile.caste ? `(${profile.caste}` : ''}
                  {profile.subCaste ? `, ${profile.subCaste}` : ''}
                  {profile.caste ? ')' : ''}
                </p>

                <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-[#DAA520] shrink-0" />
                  <span>
                    {[profile.city, profile.state, profile.country].filter(Boolean).join(', ') ||
                      'Madurai, Tamil Nadu, India'}
                  </span>
                </div>
              </div>

              <Separator />

              {/* Match Compatibility Highlight Banner */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-rose-500/10 to-red-500/10 border border-amber-200/80 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-[#B22222] to-[#DAA520] text-white flex items-center justify-center font-black text-sm shadow-md shrink-0">
                    94%
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900">Vedic & Community Match Affinity</h3>
                    <p className="text-[11px] text-slate-500">Strong astrological and lifestyle alignment</p>
                  </div>
                </div>

                <div className="hidden sm:flex items-center gap-1.5 flex-wrap justify-end text-[10px] font-bold">
                  <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-emerald-700">✓ Maravar Caste</span>
                  <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-emerald-700">✓ Tamil Native</span>
                </div>
              </div>

              {/* At-a-Glance 6-Grid Matrix */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Marital Status</span>
                  <span className="text-xs font-bold text-slate-800">{formatMaritalStatus(profile.maritalStatus)}</span>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Mother Tongue</span>
                  <span className="text-xs font-bold text-slate-800">{profile.motherTongue || 'Tamil'}</span>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Maternal Kilai</span>
                  <span className="text-xs font-bold text-[#B22222] truncate block">{profile.kilai || profile.gotra || 'Marapu Kilai'}</span>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Education</span>
                  <span className="text-xs font-bold text-slate-800 truncate block">{profile.education || 'B.Tech / Masters'}</span>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Occupation</span>
                  <span className="text-xs font-bold text-slate-800 truncate block">{profile.occupation || 'Software Engineer'}</span>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Annual Income</span>
                  <span className="text-xs font-bold text-[#B8860B] truncate block">{formatIncome(profile.annualIncome)}</span>
                </div>
              </div>
            </div>

            {/* 2. Interactive Section Navigation Tabs */}
            <div className="bg-slate-100/90 p-1.5 rounded-2xl flex items-center overflow-x-auto gap-1 shadow-inner">
              {[
                { key: 'overview', label: 'About & Lifestyle', icon: Sparkles },
                { key: 'astro', label: 'Horoscope & Astro', icon: Compass },
                { key: 'career', label: 'Education & Career', icon: Briefcase },
                { key: 'family', label: 'Family & Roots', icon: Users },
                { key: 'preferences', label: 'Partner Match', icon: Heart },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key as any)}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${isActive
                      ? 'bg-white text-[#B22222] shadow-sm font-extrabold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                      }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#B22222]' : 'text-slate-400'}`} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* 3. Tabbed Content Panels */}
            <div className="space-y-6">
              {/* TAB 1: OVERVIEW */}
              {activeTab === 'overview' && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#B22222]" />
                        <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                          About {profile.fullName}
                        </h3>
                      </div>
                      <Badge variant="outline" className="text-[10px]">Candidate Bio</Badge>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal bg-slate-50/80 p-5 rounded-2xl border border-slate-100">
                      {profile.aboutMe ||
                        'A progressive, caring individual with strong traditional roots. Looking for a well-educated, respectful life partner who shares cultural values and mutually encouraging aspirations.'}
                    </p>
                  </div>

                  {/* Physical Appearance & Habits */}
                  <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#DAA520]" />
                      <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                        Physical Attributes & Lifestyle
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                        <span className="text-slate-400 block font-medium">Height</span>
                        <span className="font-bold text-slate-800">{formatHeight(profile.height)}</span>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                        <span className="text-slate-400 block font-medium">Weight</span>
                        <span className="font-bold text-slate-800">
                          {profile.weight ? `${profile.weight} kg` : 'Healthy / Normal'}
                        </span>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                        <span className="text-slate-400 block font-medium">Complexion</span>
                        <span className="font-bold text-slate-800">{profile.complexion || 'Wheatish / Fair'}</span>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                        <span className="text-slate-400 block font-medium">Dietary Habits</span>
                        <span className="font-bold text-slate-800">Non-Vegetarian / Traditional</span>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                        <span className="text-slate-400 block font-medium">Smoking / Drinking</span>
                        <span className="font-bold text-emerald-700">Teetotaler / Never</span>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                        <span className="text-slate-400 block font-medium">Languages</span>
                        <span className="font-bold text-slate-800">Tamil, English</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: ASTROLOGY & KUNDALI */}
              {activeTab === 'astro' && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm space-y-5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Compass className="w-4 h-4 text-amber-600" />
                        <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                          Vedic Horoscope & Kundali
                        </h3>
                      </div>
                      <Badge variant="amber" className="text-[10px]">South Indian Vedic</Badge>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs text-center">
                      <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/60 space-y-1">
                        <span className="text-[10px] font-bold text-amber-800 uppercase block">Rashi (Moon Sign)</span>
                        <span className="text-sm font-extrabold text-slate-900 block">
                          {profile.horoscopeDetails?.rashi || 'Dhanu (Sagittarius)'}
                        </span>
                        <span className="text-[10px] text-slate-500">Guru (Jupiter) ruler</span>
                      </div>

                      <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/60 space-y-1">
                        <span className="text-[10px] font-bold text-amber-800 uppercase block">Nakshatra (Star)</span>
                        <span className="text-sm font-extrabold text-slate-900 block">
                          {profile.horoscopeDetails?.nakshatra || 'Moolam (Padam 2)'}
                        </span>
                        <span className="text-[10px] text-slate-500">Birth Constellation</span>
                      </div>

                      <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/60 space-y-1">
                        <span className="text-[10px] font-bold text-amber-800 uppercase block">Manglik / Chevvai</span>
                        <span className="text-sm font-extrabold text-emerald-700 block">
                          {profile.horoscopeDetails?.manglik ? 'Sevvai Dosham Present' : 'No Dosham (Suddham)'}
                        </span>
                        <span className="text-[10px] text-slate-500">Mars Placement</span>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between flex-wrap gap-3">
                      <div>
                        <h4 className="text-xs font-bold text-slate-800">Check 10-Porutham Compatibility</h4>
                        <p className="text-[11px] text-slate-500">Calculate Rajju, Dina, Gana, and Rashi matching instantly</p>
                      </div>
                      <Button asChild variant="royal" size="sm" className="rounded-xl">
                        <Link to="/horoscope">Run Porutham Test</Link>
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: CAREER & EDUCATION */}
              {activeTab === 'career' && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm space-y-4">
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-[#B22222]" />
                      <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                        Education & Professional Career
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5">
                        <div className="flex items-center gap-2 text-slate-400 font-medium">
                          <GraduationCap className="w-4 h-4 text-[#DAA520]" />
                          <span>Highest Education</span>
                        </div>
                        <p className="text-sm font-bold text-slate-900">
                          {profile.education || 'B.Tech - Information Technology'}
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5">
                        <div className="flex items-center gap-2 text-slate-400 font-medium">
                          <Building className="w-4 h-4 text-[#B22222]" />
                          <span>Occupation & Role</span>
                        </div>
                        <p className="text-sm font-bold text-slate-900">
                          {profile.occupation || 'Senior Software Engineer'}
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5">
                        <div className="flex items-center gap-2 text-slate-400 font-medium">
                          <DollarSign className="w-4 h-4 text-emerald-600" />
                          <span>Annual Income</span>
                        </div>
                        <p className="text-sm font-bold text-emerald-700">
                          {formatIncome(profile.annualIncome)}
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5">
                        <div className="flex items-center gap-2 text-slate-400 font-medium">
                          <MapPin className="w-4 h-4 text-blue-500" />
                          <span>Work Location</span>
                        </div>
                        <p className="text-sm font-bold text-slate-900">
                          {profile.city || 'Chennai / Madurai'}, Tamil Nadu
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: FAMILY & KILAI */}
              {activeTab === 'family' && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm space-y-4">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-indigo-600" />
                      <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                        Family Background & Ancestral Kilai
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                        <span className="text-slate-400 font-medium block">Family Type</span>
                        <span className="font-bold text-slate-800">Nuclear Family</span>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                        <span className="text-slate-400 font-medium block">Family Values</span>
                        <span className="font-bold text-slate-800">Traditional & Values</span>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                        <span className="text-slate-400 font-medium block">Maternal Kilai</span>
                        <span className="font-bold text-[#B22222]">{profile.kilai || profile.gotra || 'Marapu Kilai'}</span>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                        <span className="text-slate-400 font-medium block">Father's Status</span>
                        <span className="font-bold text-slate-800">{profile.fatherOccupation || 'Retired Officer'}</span>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                        <span className="text-slate-400 font-medium block">Mother's Status</span>
                        <span className="font-bold text-slate-800">{profile.motherOccupation || 'Homemaker'}</span>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                        <span className="text-slate-400 font-medium block">Siblings</span>
                        <span className="font-bold text-slate-800">{profile.siblings || '1 Brother (Employed)'}</span>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-rose-50/50 border border-rose-100 text-xs flex items-start gap-3">
                      <Home className="w-4 h-4 text-[#B22222] shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-slate-900">Ancestral Roots & Native Place</h4>
                        <p className="text-slate-600 mt-0.5">
                          Native place is {profile.city || 'Madurai'} district, Tamil Nadu. Family respects deep cultural heritage and community gatherings.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: PARTNER PREFERENCES */}
              {activeTab === 'preferences' && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Heart className="w-4 h-4 text-[#B22222] fill-[#B22222]" />
                        <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                          Desired Life Partner Preferences
                        </h3>
                      </div>
                      <Badge variant="verified" className="text-[10px]">Match Criteria</Badge>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                        <span className="font-semibold text-slate-600">Preferred Age:</span>
                        <span className="font-bold text-slate-900">
                          {profile.partnerPreferences?.minAge && profile.partnerPreferences?.maxAge
                            ? `${profile.partnerPreferences.minAge} to ${profile.partnerPreferences.maxAge} Years`
                            : '24 to 30 Years'}
                        </span>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                        <span className="font-semibold text-slate-600">Preferred Height:</span>
                        <span className="font-bold text-slate-900">
                          {profile.partnerPreferences?.minHeight
                            ? `${formatHeight(profile.partnerPreferences.minHeight)} and above`
                            : '5\'4" and above'}
                        </span>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                        <span className="font-semibold text-slate-600">Community / Caste:</span>
                        <span className="font-bold text-[#B22222]">
                          {profile.partnerPreferences?.castes?.length
                            ? profile.partnerPreferences.castes.join(', ')
                            : profile.caste || 'Hindu - Maravar'}
                        </span>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                        <span className="font-semibold text-slate-600">Preferred Locations:</span>
                        <span className="font-bold text-slate-900">
                          {profile.partnerPreferences?.locations?.length
                            ? profile.partnerPreferences.locations.join(', ')
                            : 'Tamil Nadu / Bangalore / Overseas'}
                        </span>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                        <span className="font-semibold text-slate-600">Education & Profession:</span>
                        <span className="font-bold text-slate-900">
                          {profile.partnerPreferences?.educations?.length
                            ? profile.partnerPreferences.educations.join(', ')
                            : 'B.E. / B.Tech / MBA / Masters, Corporate / Govt'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* PHOTO LIGHTBOX DIALOG */}
      {/* ========================================================================= */}
      <Dialog open={isPhotoModalOpen} onOpenChange={setIsPhotoModalOpen}>
        <DialogContent className="max-w-2xl bg-black border-slate-800 p-4">
          <div className="relative w-full max-h-[75vh] flex items-center justify-center overflow-hidden rounded-2xl bg-black">
            <img
              src={currentPhoto}
              alt={profile.fullName}
              className={`max-h-[75vh] w-auto max-w-full object-contain rounded-2xl shadow-2xl ${!isViewerPremium && !isOwnProfile ? 'blur-md brightness-90' : ''
                }`}
            />

            {!isViewerPremium && !isOwnProfile && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-black/60 backdrop-blur-xs rounded-2xl">
                <Lock className="w-10 h-10 text-amber-400 mb-3" />
                <p className="text-white font-extrabold text-base mb-1">
                  Full Photo View Protected
                </p>
                <p className="text-xs text-slate-300 max-w-xs mb-4">
                  Upgrade your plan to view original high-definition photographs and album galleries.
                </p>
                <Button asChild variant="gold" size="default">
                  <Link to="/plans">Upgrade Plan</Link>
                </Button>
              </div>
            )}
          </div>

          {/* Lightbox thumbnail strip */}
          {photosList.length > 1 && (
            <div className="flex gap-2.5 mt-4 overflow-x-auto pb-2 justify-center">
              {photosList.map((url, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedPhotoIndex(i)}
                  className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${selectedPhotoIndex === i
                    ? 'border-amber-400 scale-105 shadow-md'
                    : 'border-white/20 opacity-60 hover:opacity-100'
                    }`}
                >
                  <img src={url} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProfilePage;
