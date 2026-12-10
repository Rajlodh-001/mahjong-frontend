export interface CustomerWalletRecord {
  id: string;
  name: string;
  phone: string;
  preferredFormat: 'American' | 'Singaporean' | 'Hong Kong';
  skillLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  walletBalanceInr: number;
  creditValidUntil: string;
  lastAdjustmentReason?: string;
}

export const INITIAL_CUSTOMERS: CustomerWalletRecord[] = [
  {
    id: 'c-1',
    name: 'Wei Lin',
    phone: '+91 98765 43210',
    preferredFormat: 'Hong Kong',
    skillLevel: 'Intermediate',
    walletBalanceInr: 1200,
    creditValidUntil: '2027-03-31',
    lastAdjustmentReason: 'Refund from cancelled evening slot',
  },
  {
    id: 'c-2',
    name: 'Mei Tan',
    phone: '+91 98111 22334',
    preferredFormat: 'Singaporean',
    skillLevel: 'Beginner',
    walletBalanceInr: 450,
    creditValidUntil: '2027-01-15',
    lastAdjustmentReason: 'Workshop welcome credit',
  },
  {
    id: 'c-3',
    name: 'Chloe Ng',
    phone: '+91 99000 55443',
    preferredFormat: 'American',
    skillLevel: 'Advanced',
    walletBalanceInr: 0,
    creditValidUntil: '—',
  },
];
