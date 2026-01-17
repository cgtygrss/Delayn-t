// Premium packages configuration for Delayn-t

export type PackageTier = 'basic' | 'plus' | 'ultra';

export interface PremiumPackage {
  name: string;
  description: string;
  maxTasks: number;
  features: string[];
  priceMonthly?: number; // USD per month
  priceYearly?: number;  // USD per year
  priceLifetime?: number; // USD one-time (for Ultra)
  freeTrialDays?: number; // Number of free trial days
  discount3MonthsPrice?: number; // Discounted price for first 3 months (total)
  has3MonthsDiscount?: boolean; // Whether this tier has a 3-month discount
}

export const PACKAGES: Record<PackageTier, PremiumPackage> = {
  basic: {
    name: 'Basic',
    description: 'Basic access with limited features.',
    maxTasks: 3,
    features: [
      'Create up to 3 active tasks',
      'Basic goal tracking',
      'Daily check-in',
      'Limited motivational quotes',
      'Standard reminders',
      'Ads supported',
    ],
    priceMonthly: 0,
    priceYearly: 0,
    freeTrialDays: 0,
    has3MonthsDiscount: false,
  },
  plus: {
    name: 'Plus',
    description: 'Unlock more power and customization.',
    maxTasks: 25,
    features: [
      'Create up to 25 active tasks',
      'Advanced analytics & progress charts',
      'Custom themes & app icons',
      'Full motivational content library',
      'Premium goal templates',
      'Advanced reminders & custom notifications',
      'Ad-free experience',
      'Early access to new features',
      'Export data (PDF/CSV)',
      'Home screen widgets',
    ],
    priceMonthly: 3.99,
    priceYearly: 24.99,
    freeTrialDays: 30,
    has3MonthsDiscount: true,
    discount3MonthsPrice: 5.99, // e.g. $5.99 for first 3 months (instead of $11.97)
  },
  ultra: {
    name: 'Ultra',
    description: 'Ultimate productivity and personalization.',
    maxTasks: 50,
    features: [
      'Create up to 50 active tasks',
      'All Plus features',
      'Cloud sync across devices',
      'Exclusive ultra themes & backgrounds',
      'Priority support',
    ],
    priceMonthly: 7.99,
    priceYearly: 49.99,
    priceLifetime: 99.99,
    freeTrialDays: 30,
    has3MonthsDiscount: true,
    discount3MonthsPrice: 11.99, // e.g. $11.99 for first 3 months (instead of $23.97)
  },
};
