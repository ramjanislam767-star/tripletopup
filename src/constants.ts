import { DiamondPackage } from './types';

export const DEFAULT_PACKAGES: DiamondPackage[] = [
  // Regular Diamonds (Free Fire TopUp Bd)
  { id: 'ff-25', name: '25 Diamond', diamondsCount: 25, priceBDT: 23, category: 'diamonds' },
  { id: 'ff-50', name: '50 Diamond', diamondsCount: 50, priceBDT: 36, category: 'diamonds' },
  { id: 'ff-115', name: '115 Diamond', diamondsCount: 115, priceBDT: 78, category: 'diamonds' },
  { id: 'ff-240', name: '240 Diamond', diamondsCount: 240, priceBDT: 156, category: 'diamonds' },
  { id: 'ff-355', name: '355 Diamond', diamondsCount: 355, priceBDT: 238, category: 'diamonds' },
  { id: 'ff-505', name: '505 Diamond', diamondsCount: 505, priceBDT: 340, category: 'diamonds' },
  { id: 'ff-610', name: '610 Diamond', diamondsCount: 610, priceBDT: 400, category: 'diamonds' },
  { id: 'ff-850', name: '850 Diamond', diamondsCount: 850, priceBDT: 560, category: 'diamonds' },
  { id: 'ff-1090', name: '1090 Diamond', diamondsCount: 1090, priceBDT: 720, category: 'diamonds' },
  { id: 'ff-1240', name: '1240 Diamond', diamondsCount: 1240, priceBDT: 795, category: 'diamonds' },
  { id: 'ff-1720', name: '1720 Diamond', diamondsCount: 1720, priceBDT: 1130, category: 'diamonds' },
  { id: 'ff-2090', name: '2090 Diamond', diamondsCount: 2090, priceBDT: 1380, category: 'diamonds' },
  { id: 'ff-2530', name: '2530 Diamond', diamondsCount: 2530, priceBDT: 1590, category: 'diamonds' },
  { id: 'ff-5060', name: '5060 Diamond', diamondsCount: 5060, priceBDT: 3180, category: 'diamonds' },
  { id: 'ff-10120', name: '10120 Diamond', diamondsCount: 10120, priceBDT: 6400, category: 'diamonds' },
  
  // Membership Offers (Weekly/Monthly Offer)
  { id: 'ff-weekly', name: 'Weekly', diamondsCount: 450, priceBDT: 152, isMembership: true, category: 'membership' },
  { id: 'ff-2x-weekly', name: '2X Weekly', diamondsCount: 900, priceBDT: 314, isMembership: true, category: 'membership' },
  { id: 'ff-3x-weekly', name: '3X Weekly', diamondsCount: 1350, priceBDT: 470, isMembership: true, category: 'membership' },
  { id: 'ff-5x-weekly', name: '5X Weekly', diamondsCount: 2250, priceBDT: 779, isMembership: true, category: 'membership' },
  { id: 'ff-monthly', name: 'Monthly', diamondsCount: 2600, priceBDT: 765, isMembership: true, category: 'membership' },
  { id: 'ff-2x-monthly', name: '2X Monthly', diamondsCount: 5200, priceBDT: 1536, isMembership: true, category: 'membership' },
  { id: 'ff-w-m-combo', name: '1Weekly + 1Monthly', diamondsCount: 3050, priceBDT: 928, isMembership: true, category: 'membership' },
  { id: 'ff-4w-m-combo', name: '4Weekly + 1Monthly', diamondsCount: 4400, priceBDT: 1394, isMembership: true, category: 'membership' },

  // Level Up Pass
  { id: 'lvl-6', name: 'Level Up Package - Level 6', diamondsCount: 800, priceBDT: 40, category: 'level-up' },
  { id: 'lvl-10', name: 'Level Up Package - Level 10', diamondsCount: 800, priceBDT: 70, category: 'level-up' },
  { id: 'lvl-15', name: 'Level Up Package - Level 15', diamondsCount: 800, priceBDT: 70, category: 'level-up' },
  { id: 'lvl-20', name: 'Level Up Package - Level 20', diamondsCount: 800, priceBDT: 70, category: 'level-up' },
  { id: 'lvl-25', name: 'Level Up Package - Level 25', diamondsCount: 800, priceBDT: 70, category: 'level-up' },
  { id: 'lvl-30', name: 'Level Up Package - Level 30', diamondsCount: 800, priceBDT: 100, category: 'level-up' },
  { id: 'lvl-full', name: 'Full Level Up (1270 Diamond)', diamondsCount: 1270, priceBDT: 400, category: 'level-up' },
];

export const FEATURES = [
  { title: 'Instant Delivery', description: 'Get diamonds in your account within minutes.', icon: 'Zap' },
  { title: 'Secure Payment', description: 'Trusted bKash/Nagad/Rocket integrations.', icon: 'Lock' },
  { title: 'Trusted Service', description: 'Over 50,000+ satisfied customers.', icon: 'ShieldCheck' },
  { title: '24/7 Support', description: 'Live experts ready to help you anytime.', icon: 'Headset' },
];

export const REVIEWS = [
  { name: 'Arif Ahmed', rating: 5, text: 'The fastest top-up I have ever experienced. Love the UI!', date: '2 days ago' },
  { name: 'Sakira Begum', rating: 5, text: 'Very reliable and safe. Highly recommended for FF players.', date: '1 week ago' },
  { name: 'Tanvir Hossain', rating: 4, text: 'Instant delivery. The weekly membership is a great deal.', date: '3 days ago' },
];
