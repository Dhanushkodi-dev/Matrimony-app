import { useState, useEffect, useCallback } from 'react';
import { horoscopeService } from '../api/horoscopeService';
import type { PoruthamResult, HoroscopeMatchPayload } from '../types';

export const useHoroscope = () => {
  const [nakshatras, setNakshatras] = useState<string[]>([]);
  const [rashis, setRashis] = useState<string[]>([]);
  const [loadingMaster, setLoadingMaster] = useState(true);
  const [loadingMatch, setLoadingMatch] = useState(false);
  const [matchResult, setMatchResult] = useState<PoruthamResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 1. Fetch master data (stars & rashis)
  const fetchMasterData = useCallback(async () => {
    setLoadingMaster(true);
    try {
      const res = await horoscopeService.getMasterData();
      if (res?.nakshatras) setNakshatras(res.nakshatras);
      if (res?.rashis) setRashis(res.rashis);
    } catch (err: any) {
      console.error('Failed to load horoscope master data', err);
    } finally {
      setLoadingMaster(false);
    }
  }, []);

  useEffect(() => {
    fetchMasterData();
  }, [fetchMasterData]);

  // 2. Calculate Porutham
  const calculateMatch = async (payload: HoroscopeMatchPayload) => {
    setLoadingMatch(true);
    setError(null);
    try {
      const res = await horoscopeService.calculateCustomMatch(payload);
      setMatchResult(res);
      return res;
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Failed to calculate porutham';
      setError(msg);
      throw err;
    } finally {
      setLoadingMatch(false);
    }
  };

  // 3. Save horoscope chart
  const saveMyChart = async (data: Record<string, any>) => {
    try {
      return await horoscopeService.updateMyHoroscope(data);
    } catch (err) {
      throw err;
    }
  };

  return {
    nakshatras,
    rashis,
    loadingMaster,
    loadingMatch,
    matchResult,
    error,
    calculateMatch,
    saveMyChart,
    refetchMasterData: fetchMasterData,
  };
};

export default useHoroscope;
