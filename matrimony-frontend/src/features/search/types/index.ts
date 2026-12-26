export interface SearchFilterState {
  religions: string[];
  caste: string;
  minAge: number;
  maxAge: number;
  minHeight: number;
  maxHeight: number;
  incomeIndex: number;
  maritalStatus: string[];
  motherTongue: string;
  city: string;
  state: string;
  hasPhoto: boolean;
}

export interface SearchProfilesResponse {
  profiles: any[];
  total: number;
  page?: number;
  totalPages?: number;
}
