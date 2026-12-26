import { useState, useEffect, useCallback } from 'react';
import { profilesService } from '../api/profilesService';
import type { BackendProfile } from '../types';

export const useProfileDetails = (profileId?: string) => {
  const [profile, setProfile] = useState<BackendProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isShortlisted, setIsShortlisted] = useState<boolean>(false);
  const [interestStatus, setInterestStatus] = useState<string>('none');

  const fetchProfile = useCallback(async () => {
    if (!profileId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await profilesService.getById(profileId);
      setProfile(data.profile);
      if (typeof data.isShortlisted === 'boolean') {
        setIsShortlisted(data.isShortlisted);
      }
      if (data.interestStatus) {
        setInterestStatus(data.interestStatus);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load profile details');
    } finally {
      setLoading(false);
    }
  }, [profileId]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return {
    profile,
    loading,
    error,
    isShortlisted,
    setIsShortlisted,
    interestStatus,
    setInterestStatus,
    refetch: fetchProfile,
  };
};

export default useProfileDetails;
