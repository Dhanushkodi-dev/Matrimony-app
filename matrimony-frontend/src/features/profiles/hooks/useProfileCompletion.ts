import { useState, useEffect, useCallback } from 'react';
import { profilesService } from '../api/profilesService';
import type { ProfileSectionBreakdown } from '../types';

export const useProfileCompletion = () => {
  const [percentage, setPercentage] = useState<number>(65);
  const [tips, setTips] = useState<string[]>([]);
  const [missingFields, setMissingFields] = useState<string[]>([]);
  const [breakdown, setBreakdown] = useState<Record<string, ProfileSectionBreakdown> | undefined>(undefined);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCompletion = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await profilesService.getCompletionTips();
      if (res?.percentage !== undefined) {
        setPercentage(res.percentage);
      }
      if (Array.isArray(res?.tips)) {
        setTips(res.tips);
      }
      if (Array.isArray(res?.missingFields)) {
        setMissingFields(res.missingFields);
      }
      if (res?.breakdown) {
        setBreakdown(res.breakdown as Record<string, ProfileSectionBreakdown>);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch completion tips');
      // Graceful fallback
      setPercentage(75);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCompletion();
  }, [fetchCompletion]);

  return {
    percentage,
    tips,
    missingFields,
    breakdown,
    loading,
    error,
    refetch: fetchCompletion,
  };
};

export default useProfileCompletion;
