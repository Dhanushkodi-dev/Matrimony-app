export type InterestAction = 'accept' | 'decline' | 'withdraw';

export interface InterestItemData {
  _id: string;
  sender: {
    _id: string;
    fullName?: string;
    photos?: string[];
    city?: string;
    occupation?: string;
    age?: number;
    education?: string;
  };
  receiver: {
    _id: string;
    fullName?: string;
    photos?: string[];
    city?: string;
    occupation?: string;
    age?: number;
  };
  status: 'pending' | 'accepted' | 'declined' | 'withdrawn';
  message?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface InterestsListResponse {
  interests: InterestItemData[];
  total: number;
}
