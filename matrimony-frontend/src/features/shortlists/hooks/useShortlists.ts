import { useState, useEffect, useCallback } from 'react';
import { shortlistsService } from '../api/shortlistsService';
import type { ShortlistItem } from '../types';

export const useShortlists = () => {
  const [shortlists, setShortlists] = useState<ShortlistItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchShortlists = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await shortlistsService.getMyShortlists();
      setShortlists(data?.shortlists || []);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load shortlisted profiles');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchShortlists();
  }, [fetchShortlists]);

  const removeShortlist = async (profileId: string) => {
    try {
      await shortlistsService.removeFromShortlist(profileId);
      setShortlists((prev) => prev.filter((item) => (item.profile?._id || (item.profile as any)?.id) !== profileId));
    } catch (err: any) {
      throw err;
    }
  };

  const addShortlist = async (profileId: string, notes?: string) => {
    try {
      const res = await shortlistsService.addToShortlist(profileId, notes);
      await fetchShortlists();
      return res;
    } catch (err: any) {
      throw err;
    }
  };

  return {
    shortlists,
    loading,
    error,
    removeShortlist,
    addShortlist,
    refetch: fetchShortlists,
  };
};

export default useShortlists;
