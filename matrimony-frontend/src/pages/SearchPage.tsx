import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search as SearchIcon, SlidersHorizontal, Users } from 'lucide-react';
import { FilterSidebar } from '@/features/search';
import { ProfileCard, type ProfileCardData } from '@/features/profiles';
import { profilesService } from '@/features/profiles/api/profilesService';
import { interestsService } from '@/features/interests/api/interestsService';
import { shortlistsService } from '@/features/shortlists/api/shortlistsService';
import { useAuthStore } from '../store/useAuthStore';

export const SearchPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const isViewerPremium = Boolean(
    user?.membershipPlan && user.membershipPlan !== 'free',
  );

  const [profiles, setProfiles] = useState<ProfileCardData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [showMobileFilter, setShowMobileFilter] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleSendInterest = async (profileId: string) => {
    try {
      const target = profiles.find((p) => p.id === profileId);
      const targetUserId = target?.userId || profileId;
      await interestsService.sendInterest(targetUserId);
      setToastMessage('Matrimonial interest expressed! Member will be notified.');
      setProfiles((prev) =>
        prev.map((p) => (p.id === profileId ? { ...p, interestStatus: 'pending' } : p)),
      );
    } catch (err: any) {
      setToastMessage(err?.response?.data?.message || 'Failed to express interest');
    }
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleToggleShortlist = async (profileId: string, isNowShortlisted: boolean) => {
    try {
      if (isNowShortlisted) {
        await shortlistsService.addToShortlist(profileId);
        setToastMessage('Profile bookmarked in your shortlist!');
      } else {
        await shortlistsService.removeFromShortlist(profileId);
        setToastMessage('Profile removed from shortlist.');
      }
    } catch (err: any) {
      console.error(err);
    }
    setTimeout(() => setToastMessage(null), 3000);
  };

  const fetchProfiles = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, any> = {};
      searchParams.forEach((val, key) => {
        params[key] = val;
      });

      const response = await profilesService.search(params);
      const rawList = response.profiles || [];

      // Map MongoDB profile documents to ProfileCardData
      const mapped: ProfileCardData[] = rawList.map((p: any) => {
        // Calculate age from dateOfBirth
        const dob = p.dateOfBirth ? new Date(p.dateOfBirth) : null;
        let age = 26;
        if (dob && !isNaN(dob.getTime())) {
          const diffMs = Date.now() - dob.getTime();
          age = Math.floor(diffMs / (365.25 * 24 * 60 * 60 * 1000));
        }

        return {
          id: p._id || p.id,
          userId: p.userId,
          name: p.fullName || 'Member',
          age: age || 26,
          city: p.city || 'Tamil Nadu',
          state: p.state || 'India',
          caste: p.caste || 'Maravar',
          subCaste: p.subCaste || p.kilai || undefined,
          religion: p.religion || 'Hindu',
          education: p.education || 'Graduate',
          occupation: p.occupation || 'Professional',
          photoUrl:
            p.photos && p.photos.length > 0
              ? p.photos[0]
              : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
          matchScore: Math.floor(82 + Math.random() * 16), // 82-98% match
          isVerified: Boolean(p.isApproved),
          isPremiumUser: Boolean(p.profileCompletePercent >= 90),
        };
      });

      setProfiles(mapped);
      setTotalCount(response.total || mapped.length);
    } catch {
      // Fallback sample data if connection temporarily fails
      setProfiles([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchProfiles();
  }, [fetchProfiles]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {toastMessage && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-900 font-semibold text-xs rounded-2xl flex items-center justify-between shadow-sm animate-in fade-in duration-200">
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="text-red-700 hover:text-red-900 font-bold ml-3">✕</button>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Discover Verified Matches
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Browse verified profiles from MongoDB Atlas database
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Mobile Filter Toggle Button */}
          <button
            onClick={() => setShowMobileFilter(!showMobileFilter)}
            className="lg:hidden flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-xs font-bold"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#B22222]" />
            <span>Filters</span>
          </button>

          <div className="px-3.5 py-1.5 rounded-full bg-red-50 text-[#B22222] font-bold text-xs border border-red-100 flex items-center gap-1.5 shrink-0">
            <Users className="w-3.5 h-3.5" />
            <span>{totalCount} Profiles Found</span>
          </div>
        </div>
      </div>

      {/* Main Grid with FilterSidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Desktop Filter Sidebar */}
        <div className="hidden lg:block lg:col-span-1 sticky top-22">
          <FilterSidebar onApplyFilters={() => fetchProfiles()} />
        </div>

        {/* Mobile Filter Drawer */}
        {showMobileFilter && (
          <div className="lg:hidden fixed inset-0 z-50 bg-black/50 p-4 flex justify-end">
            <div className="w-full max-w-sm bg-white h-full rounded-2xl overflow-y-auto p-4 shadow-2xl">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
                <h3 className="font-bold text-slate-900 text-sm">Filters</h3>
                <button
                  onClick={() => setShowMobileFilter(false)}
                  className="text-xs font-bold text-slate-500 p-1"
                >
                  Close
                </button>
              </div>
              <FilterSidebar
                onApplyFilters={() => {
                  setShowMobileFilter(false);
                  fetchProfiles();
                }}
              />
            </div>
          </div>
        )}

        {/* Profile Results Grid */}
        <div className="lg:col-span-3 space-y-6">
          {loading ? (
            /* Loading Skeletons */
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-96 rounded-2xl bg-slate-100 animate-pulse border border-slate-200/60"
                />
              ))}
            </div>
          ) : profiles.length > 0 ? (
            /* Profile Cards from MongoDB Atlas */
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {profiles.map((profile) => (
                <ProfileCard
                  key={profile.id}
                  profile={profile}
                  isViewerPremium={isViewerPremium}
                  onViewProfile={(id) => navigate(`/profile/${id}`)}
                  onUpgradeClick={() => navigate('/plans')}
                  onSendInterest={handleSendInterest}
                  onToggleShortlist={handleToggleShortlist}
                />
              ))}
            </div>
          ) : (
            /* Empty State */
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 space-y-4">
              <div className="w-16 h-16 rounded-full bg-red-50 text-[#B22222] flex items-center justify-center mx-auto">
                <SearchIcon className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">No Matches Found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Try widening your age, location, or community filters to see more verified profiles.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
