import { useState, useEffect, useCallback } from 'react';
import { searchService } from '../api/searchService';
import type { ProfileCardData } from '@/features/profiles/types';

export const useSearchProfiles = (initialParams: Record<string, any> = {}) => {
  const [profiles, setProfiles] = useState<ProfileCardData[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfiles = useCallback(async (params: Record<string, any> = initialParams) => {
    setLoading(true);
    setError(null);
    try {
      const res = await searchService.search(params);
      if (res && Array.isArray(res.profiles)) {
        // Map backend profiles to UI ProfileCardData
        const mapped: ProfileCardData[] = res.profiles.map((p: any) => ({
          id: p._id || p.id,
          userId: typeof p.userId === 'object' ? p.userId?._id : p.userId,
          name: p.fullName || 'Member',
          age: p.dateOfBirth
            ? Math.floor((new Date().getTime() - new Date(p.dateOfBirth).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
            : 26,
          height: p.height ? `${Math.floor(p.height / 30.48)}'${Math.round((p.height % 30.48) / 2.54)}"` : undefined,
          city: p.city || 'Chennai',
          state: p.state || 'Tamil Nadu',
          caste: p.caste || 'Tamil Community',
          subCaste: p.subCaste || undefined,
          religion: p.religion || 'Hindu',
          education: p.education || 'Graduate',
          occupation: p.occupation || 'Professional',
          photoUrl: (p.photos && p.photos.length > 0)
            ? p.photos[0]
            : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
          matchScore: 92,
          isVerified: typeof p.userId === 'object' ? p.userId?.isVerified : true,
          isPremiumUser: typeof p.userId === 'object' ? p.userId?.isPremium : false,
          interestStatus: 'none',
          isShortlisted: false,
        }));
        setProfiles(mapped);
        setTotalCount(res.total || mapped.length);
      } else {
        setProfiles([]);
        setTotalCount(0);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to fetch search results');
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(initialParams)]);

  useEffect(() => {
    fetchProfiles(initialParams);
  }, [fetchProfiles]);

  return {
    profiles,
    setProfiles,
    totalCount,
    loading,
    error,
    refetch: fetchProfiles,
  };
};

export default useSearchProfiles;
