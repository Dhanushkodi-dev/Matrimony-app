export const APP_NAME = 'Matrimony Connect';

export const MEMBERSHIP_PLANS = [
  {
    id: 'free',
    name: 'Free Basic',
    price: 0,
    period: 'Forever',
    features: ['Create Profile', 'Browse limited profiles', 'Send 5 interests/day', 'Standard support'],
  },
  {
    id: 'silver',
    name: 'Silver Spark',
    price: 1499,
    period: '3 Months',
    features: ['Unlimited profile browsing', 'Send 30 interests/day', 'View 25 verified phone numbers', 'Priority customer support'],
    popular: false,
  },
  {
    id: 'gold',
    name: 'Gold Matchmaker',
    price: 2999,
    period: '6 Months',
    features: ['Direct Instant Chat & Video Call', 'Unlimited interests', 'View 75 verified phone numbers', 'Profile boost in search results', 'Dedicated relationship advisor'],
    popular: true,
  },
  {
    id: 'platinum',
    name: 'Platinum Elite',
    price: 4999,
    period: '12 Months',
    features: ['VIP spotlight tag', 'Unlimited contact views', 'Personal matchmaker agent', 'Background verified badges', 'Exclusive premium community access'],
    popular: false,
  },
];
