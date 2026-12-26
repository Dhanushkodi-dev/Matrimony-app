import { useState, useEffect, useCallback } from 'react';
import { adminService } from '../api/adminService';
import type { AdminStats } from '../types';

export const useAdmin = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getStats();
      setStats(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to fetch admin stats');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const reviewProfile = async (
    id: string,
    action: 'approve' | 'reject' | 'request_changes',
    notes?: string
  ) => {
    try {
      const res = await adminService.reviewProfile(id, action, notes);
      await fetchStats();
      return res;
    } catch (err) {
      throw err;
    }
  };

  const updateUserStatus = async (
    id: string,
    payload: { isBlocked?: boolean; isActive?: boolean; reason?: string }
  ) => {
    try {
      const res = await adminService.updateUserStatus(id, payload);
      await fetchStats();
      return res;
    } catch (err) {
      throw err;
    }
  };

  return {
    stats,
    loading,
    error,
    reviewProfile,
    updateUserStatus,
    refetchStats: fetchStats,
  };
};

export default useAdmin;
