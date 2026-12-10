export interface VenuePricingConfig {
  privateTablePriceInr: number;
  openSeatPriceInr: number;
  cancellationCutoffHours: number;
  maxBookingsPerUserPerDay: number;
  maxWalletRedeemPercent: number;
  paymentGateway: 'Razorpay' | 'Cashfree';
}

export const INITIAL_VENUE_SETTINGS: VenuePricingConfig = {
  privateTablePriceInr: 2400,
  openSeatPriceInr: 600,
  cancellationCutoffHours: 6,
  maxBookingsPerUserPerDay: 2,
  maxWalletRedeemPercent: 50,
  paymentGateway: 'Razorpay',
};

export interface RoleMatrixRow {
  id: string;
  module: string;
  orgAdmin: string;
  storeManager: string;
  cashier: string;
}

export const ROLE_PERMISSION_MATRIX: RoleMatrixRow[] = [
  {
    id: 'pm-1',
    module: 'Bookings & Waitlist',
    orgAdmin: 'Full Manage',
    storeManager: 'Full Manage',
    cashier: 'Create / Check-in',
  },
  {
    id: 'pm-2',
    module: 'Tables & Maintenance',
    orgAdmin: 'Full Manage',
    storeManager: 'Allot / Block',
    cashier: 'Read / Allot',
  },
  {
    id: 'pm-3',
    module: 'Events & Ticketing',
    orgAdmin: 'Create / Publish / Cancel',
    storeManager: 'Create / Attendees',
    cashier: 'Check-in Attendees',
  },
  {
    id: 'pm-4',
    module: 'Wallet & Refunds',
    orgAdmin: 'Add / Remove / Refund',
    storeManager: 'Add / Remove (with reason)',
    cashier: 'Redeem at Checkout',
  },
  {
    id: 'pm-5',
    module: 'Reports & Settings',
    orgAdmin: 'Full Manage & Export',
    storeManager: 'Export Reports',
    cashier: 'No Access',
  },
];
