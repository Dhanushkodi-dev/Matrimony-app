import { useState, useEffect, useCallback } from 'react';
import { interestsService } from '../api/interestsService';
import type { InterestAction, InterestItemData } from '../types';

export const useInterests = () => {
  const [receivedList, setReceivedList] = useState<InterestItemData[]>([]);
  const [sentList, setSentList] = useState<InterestItemData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadInterests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [receivedRes, sentRes] = await Promise.all([
        interestsService.getReceived(),
        interestsService.getSent(),
      ]);
      setReceivedList(receivedRes?.interests || []);
      setSentList(sentRes?.interests || []);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load interests');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInterests();
  }, [loadInterests]);

  const respondToInterest = async (id: string, action: InterestAction) => {
    setActionLoading(id);
    try {
      await interestsService.respond(id, action);
      await loadInterests();
    } catch (err: any) {
      throw err;
    } finally {
      setActionLoading(null);
    }
  };

  const sendInterest = async (toUserId: string, message?: string) => {
    try {
      const res = await interestsService.sendInterest(toUserId, message);
      await loadInterests();
      return res;
    } catch (err: any) {
      throw err;
    }
  };

  return {
    receivedList,
    sentList,
    loading,
    actionLoading,
    error,
    respondToInterest,
    sendInterest,
    refetch: loadInterests,
  };
};

export default useInterests;
