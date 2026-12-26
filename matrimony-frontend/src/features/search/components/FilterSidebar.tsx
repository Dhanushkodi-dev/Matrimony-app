import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  SlidersHorizontal,
  RotateCcw,
  Check,
  Search,
  Camera,
  MapPin,
} from 'lucide-react';
import {
  INDIAN_RELIGIONS,
  MARITAL_STATUS_OPTIONS,
  COMMON_MOTHER_TONGUES,
  INCOME_RANGES,
} from '@/constants/filters';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Combobox } from '@/components/ui/combobox';

export interface FilterState {
  religions: string[];
  caste: string;
  minAge: number;
  maxAge: number;
  minHeight: number; // in cm
  maxHeight: number; // in cm
  incomeIndex: number;
  maritalStatus: string[];
  motherTongue: string;
  city: string;
  state: string;
  hasPhoto: boolean;
}

export interface FilterSidebarProps {
  onApplyFilters?: (filters: FilterState) => void;
  onResetFilters?: () => void;
  className?: string;
}

const DEFAULT_FILTERS: FilterState = {
  religions: ['Hindu'],
  caste: '',
  minAge: 21,
  maxAge: 35,
  minHeight: 150,
  maxHeight: 190,
  incomeIndex: 0,
  maritalStatus: ['never_married'],
  motherTongue: 'Tamil',
  city: '',
  state: 'Tamil Nadu',
  hasPhoto: false,
};

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  onApplyFilters,
  onResetFilters,
  className = '',
}) => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Initialize draft filter state from URL search params
  const [filters, setFilters] = useState<FilterState>(() => {
    const religionsParam = searchParams.get('religions');
    const maritalParam = searchParams.get('maritalStatus');

    return {
      religions: religionsParam ? religionsParam.split(',') : DEFAULT_FILTERS.religions,
      caste: searchParams.get('caste') || DEFAULT_FILTERS.caste,
      minAge: Number(searchParams.get('minAge')) || DEFAULT_FILTERS.minAge,
      maxAge: Number(searchParams.get('maxAge')) || DEFAULT_FILTERS.maxAge,
      minHeight: Number(searchParams.get('minHeight')) || DEFAULT_FILTERS.minHeight,
      maxHeight: Number(searchParams.get('maxHeight')) || DEFAULT_FILTERS.maxHeight,
      incomeIndex: Number(searchParams.get('incomeIndex')) || DEFAULT_FILTERS.incomeIndex,
      maritalStatus: maritalParam ? maritalParam.split(',') : DEFAULT_FILTERS.maritalStatus,
      motherTongue: searchParams.get('motherTongue') || DEFAULT_FILTERS.motherTongue,
      city: searchParams.get('city') || DEFAULT_FILTERS.city,
      state: searchParams.get('state') || DEFAULT_FILTERS.state,
      hasPhoto: searchParams.get('hasPhoto') === 'true',
    };
  });

  // Toggle religion in multi-select
  const toggleReligion = (religion: string) => {
    setFilters((prev) => {
      const exists = prev.religions.includes(religion);
      const updated = exists
        ? prev.religions.filter((r) => r !== religion)
        : [...prev.religions, religion];
      return { ...prev, religions: updated };
    });
  };

  // Toggle marital status checkbox
  const toggleMaritalStatus = (status: string) => {
    setFilters((prev) => {
      const exists = prev.maritalStatus.includes(status);
      const updated = exists
        ? prev.maritalStatus.filter((s) => s !== status)
        : [...prev.maritalStatus, status];
      return { ...prev, maritalStatus: updated };
    });
  };

  // Apply filters and sync to URL query params
  const handleApply = () => {
    const newParams = new URLSearchParams();

    if (filters.religions.length > 0) {
      newParams.set('religions', filters.religions.join(','));
    }
    if (filters.caste.trim()) {
      newParams.set('caste', filters.caste.trim());
    }
    newParams.set('minAge', filters.minAge.toString());
    newParams.set('maxAge', filters.maxAge.toString());
    newParams.set('minHeight', filters.minHeight.toString());
    newParams.set('maxHeight', filters.maxHeight.toString());

    if (filters.incomeIndex > 0) {
      newParams.set('incomeIndex', filters.incomeIndex.toString());
    }
    if (filters.maritalStatus.length > 0) {
      newParams.set('maritalStatus', filters.maritalStatus.join(','));
    }
    if (filters.motherTongue && filters.motherTongue !== 'All') {
      newParams.set('motherTongue', filters.motherTongue);
    }
    if (filters.city.trim()) {
      newParams.set('city', filters.city.trim());
    }
    if (filters.state.trim()) {
      newParams.set('state', filters.state.trim());
    }
    if (filters.hasPhoto) {
      newParams.set('hasPhoto', 'true');
    }

    setSearchParams(newParams);
    onApplyFilters?.(filters);
  };

  // Reset filters to defaults and clear URL query params
  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
    setSearchParams(new URLSearchParams());
    onResetFilters?.();
  };

  const cmToFeetInches = (cm: number) => {
    const totalInches = cm / 2.54;
    const feet = Math.floor(totalInches / 12);
    const inches = Math.round(totalInches % 12);
    return `${feet}'${inches}" (${cm} cm)`;
  };

  return (
    <aside className={`bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#B22222]" />
          <h3 className="font-bold text-slate-900 text-base">Filter Matches</h3>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleReset}
          className="text-xs font-semibold text-slate-500 hover:text-[#B22222] flex items-center gap-1 transition-colors p-0 h-auto"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </Button>
      </div>

      {/* 1. Religion (Multi-Select Pills) */}
      <div className="space-y-2.5">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
          Religion
        </label>
        <div className="flex flex-wrap gap-1.5">
          {INDIAN_RELIGIONS.map((rel) => {
            const isSelected = filters.religions.includes(rel);
            return (
              <button
                key={rel}
                type="button"
                onClick={() => toggleReligion(rel)}
                className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#B22222] text-white border-[#B22222] shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                {rel}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Caste Text Input */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
          Caste / Community
        </label>
        <div className="relative">
          <Input
            type="text"
            placeholder="e.g. Maravar, Thevar, Any"
            value={filters.caste}
            onChange={(e) => setFilters((p) => ({ ...p, caste: e.target.value }))}
            className="w-full text-xs pr-8"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-2.5" />
        </div>
      </div>

      {/* 3. Age Range Dual Slider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-700">
          <span className="uppercase tracking-wider">Age Range</span>
          <span className="text-[#B22222]">
            {filters.minAge} - {filters.maxAge} Yrs
          </span>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400 w-8">Min:</span>
            <input
              type="range"
              min={18}
              max={60}
              value={filters.minAge}
              onChange={(e) => {
                const val = Number(e.target.value);
                setFilters((p) => ({ ...p, minAge: Math.min(val, p.maxAge - 1) }));
              }}
              className="w-full accent-[#B22222] h-1.5 bg-slate-200 rounded-lg cursor-pointer"
            />
            <span className="text-xs font-semibold text-slate-700 w-6 text-right">
              {filters.minAge}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400 w-8">Max:</span>
            <input
              type="range"
              min={18}
              max={60}
              value={filters.maxAge}
              onChange={(e) => {
                const val = Number(e.target.value);
                setFilters((p) => ({ ...p, maxAge: Math.max(val, p.minAge + 1) }));
              }}
              className="w-full accent-[#B22222] h-1.5 bg-slate-200 rounded-lg cursor-pointer"
            />
            <span className="text-xs font-semibold text-slate-700 w-6 text-right">
              {filters.maxAge}
            </span>
          </div>
        </div>
      </div>

      {/* 4. Height Range */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-700">
          <span className="uppercase tracking-wider">Height Range</span>
          <span className="text-[#B22222] text-[11px]">
            {cmToFeetInches(filters.minHeight)} - {cmToFeetInches(filters.maxHeight)}
          </span>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400 w-8">Min:</span>
            <input
              type="range"
              min={140}
              max={210}
              value={filters.minHeight}
              onChange={(e) => {
                const val = Number(e.target.value);
                setFilters((p) => ({ ...p, minHeight: Math.min(val, p.maxHeight - 5) }));
              }}
              className="w-full accent-[#B22222] h-1.5 bg-slate-200 rounded-lg cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400 w-8">Max:</span>
            <input
              type="range"
              min={140}
              max={210}
              value={filters.maxHeight}
              onChange={(e) => {
                const val = Number(e.target.value);
                setFilters((p) => ({ ...p, maxHeight: Math.max(val, p.minHeight + 5) }));
              }}
              className="w-full accent-[#B22222] h-1.5 bg-slate-200 rounded-lg cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* 5. Minimum Annual Income */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-bold text-slate-700">
          <span className="uppercase tracking-wider">Min Annual Income</span>
          <span className="text-[#B22222]">
            {INCOME_RANGES[filters.incomeIndex]?.label}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={INCOME_RANGES.length - 1}
          value={filters.incomeIndex}
          onChange={(e) =>
            setFilters((p) => ({ ...p, incomeIndex: Number(e.target.value) }))
          }
          className="w-full accent-[#B22222] h-1.5 bg-slate-200 rounded-lg cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-slate-400">
          <span>Any</span>
          <span>₹10L+</span>
          <span>₹50L+</span>
        </div>
      </div>

      {/* 6. Marital Status */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
          Marital Status
        </label>
        <div className="space-y-1.5">
          {MARITAL_STATUS_OPTIONS.map((opt) => {
            const checked = filters.maritalStatus.includes(opt.value);
            return (
              <label
                key={opt.value}
                className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none"
              >
                <div
                  onClick={() => toggleMaritalStatus(opt.value)}
                  className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
                    checked
                      ? 'bg-[#B22222] border-[#B22222] text-white'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {checked && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
                <span>{opt.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 7. Mother Tongue */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
          Mother Tongue
        </label>
        <Combobox
          options={COMMON_MOTHER_TONGUES.map((lang) => ({ label: lang, value: lang }))}
          value={filters.motherTongue}
          onChange={(val) => setFilters((p) => ({ ...p, motherTongue: val }))}
          placeholder="Select mother tongue..."
          searchPlaceholder="Search language..."
        />
      </div>

      {/* 8. Location: State & City */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-slate-400" />
          <span>Location</span>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="text"
            placeholder="City (e.g. Madurai)"
            value={filters.city}
            onChange={(e) => setFilters((p) => ({ ...p, city: e.target.value }))}
            className="w-full text-xs"
          />
          <Input
            type="text"
            placeholder="State (e.g. Tamil Nadu)"
            value={filters.state}
            onChange={(e) => setFilters((p) => ({ ...p, state: e.target.value }))}
            className="w-full text-xs"
          />
        </div>
      </div>

      {/* 9. Has Photo Toggle */}
      <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
          <Camera className="w-3.5 h-3.5 text-slate-400" />
          <span>Only with Photos</span>
        </span>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={filters.hasPhoto}
            onChange={(e) =>
              setFilters((p) => ({ ...p, hasPhoto: e.target.checked }))
            }
            className="sr-only peer"
          />
          <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#B22222]" />
        </label>
      </div>

      {/* Action Buttons */}
      <div className="pt-4 border-t border-slate-100 flex items-center gap-2">
        <Button
          type="button"
          variant="royal"
          size="default"
          onClick={handleApply}
          className="flex-1 font-bold text-xs"
        >
          Apply Filters
        </Button>
        <Button
          type="button"
          variant="outline"
          size="default"
          onClick={handleReset}
          className="font-bold text-xs text-slate-600"
        >
          Reset
        </Button>
      </div>
    </aside>
  );
};

export default FilterSidebar;
