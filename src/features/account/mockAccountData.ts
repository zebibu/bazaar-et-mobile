import type {
  AccountListing,
  AccountOrder,
  FAQEntry,
  PaymentMethod,
  ReviewEntry,
  SavedAddress,
  SupportTicket,
  VerificationItem,
  WalletMovement,
} from './types';

const IMG = {
  iphone: 'https://images.unsplash.com/photo-1603898037225-1c6fd8b02ed9?w=800&q=80',
  laptop: 'https://images.unsplash.com/photo-1517336714739-489689fd1ca8?w=800&q=80',
  sofa: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80',
  jacket: 'https://images.unsplash.com/photo-1523398002811-999ca8dec234?w=800&q=80',
  shelf: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&q=80',
  table: 'https://images.unsplash.com/photo-1517705008128-361805f42e86?w=800&q=80',
};

export const accountStats = {
  activeListings: 6,
  soldItems: 14,
  draftListings: 3,
  favorites: 12,
  unreadMessages: 4,
  orders: 5,
  rating: 4.8,
  reviewCount: 27,
  walletBalance: 12450,
  walletPending: 2180,
};

export const activeListings: AccountListing[] = [
  {
    id: 'listing-iphone-12',
    title: 'iPhone 12 128GB',
    subtitle: 'Neat condition · Battery 86% · Box included',
    price: 42000,
    imageUrl: IMG.iphone,
    location: 'Bole, Addis Ababa',
    status: 'active',
    views: 182,
    favorites: 26,
    updatedAt: '2026-03-20',
  },
  {
    id: 'listing-dell-latitude',
    title: 'Dell Latitude 5420',
    subtitle: 'Core i5 · 16GB RAM · 512GB SSD',
    price: 38500,
    imageUrl: IMG.laptop,
    location: 'Megenagna, Addis Ababa',
    status: 'boosted',
    views: 143,
    favorites: 18,
    updatedAt: '2026-03-19',
  },
  {
    id: 'listing-sofa',
    title: 'Three-seat sofa set',
    subtitle: 'Clean fabric · Recently washed',
    price: 16000,
    imageUrl: IMG.sofa,
    location: 'Piassa, Addis Ababa',
    status: 'active',
    views: 69,
    favorites: 9,
    updatedAt: '2026-03-18',
  },
];

export const soldListings: AccountListing[] = [
  {
    id: 'sold-jacket',
    title: 'Winter jacket',
    subtitle: 'Sold to Hana T. · Meetup completed',
    price: 2800,
    imageUrl: IMG.jacket,
    location: 'CMC, Addis Ababa',
    status: 'sold',
    views: 54,
    favorites: 7,
    updatedAt: '2026-03-12',
  },
  {
    id: 'sold-table',
    title: 'Dining table',
    subtitle: 'Delivered via seller dropoff',
    price: 9400,
    imageUrl: IMG.table,
    location: 'Bole, Addis Ababa',
    status: 'sold',
    views: 77,
    favorites: 12,
    updatedAt: '2026-03-09',
  },
];

export const draftListings: AccountListing[] = [
  {
    id: 'draft-bookshelf',
    title: 'Wooden bookshelf',
    subtitle: 'Draft saved yesterday',
    price: 7200,
    imageUrl: IMG.shelf,
    location: 'Addis Ababa',
    status: 'draft',
    views: 0,
    favorites: 0,
    updatedAt: '2026-03-20',
  },
];

export const orders: AccountOrder[] = [
  {
    id: 'order-1001',
    title: 'iPad Air 4',
    sellerName: 'Yonas Bekele',
    price: 36000,
    imageUrl: IMG.iphone,
    status: 'shipped',
    deliveryMethod: 'App delivery',
    address: 'Home · Bole Atlas, Addis Ababa',
    eta: 'Tomorrow, 2:00 PM',
    orderedAt: '2026-03-18',
  },
  {
    id: 'order-1002',
    title: 'Office chair',
    sellerName: 'Sara Kebede',
    price: 7800,
    imageUrl: IMG.sofa,
    status: 'processing',
    deliveryMethod: 'Meet in person',
    address: 'Megenagna square',
    eta: 'Meet-up pending',
    orderedAt: '2026-03-19',
  },
  {
    id: 'order-1003',
    title: 'Bluetooth speaker',
    sellerName: 'Dawit Haile',
    price: 2400,
    imageUrl: IMG.jacket,
    status: 'delivered',
    deliveryMethod: 'Seller delivers',
    address: 'Piassa, Addis Ababa',
    eta: 'Delivered',
    orderedAt: '2026-03-10',
  },
];

export const paymentMethods: PaymentMethod[] = [
  { id: 'pm-telebirr', type: 'Telebirr', label: 'Telebirr', subtitle: '+251 91 123 4567', isDefault: true },
  { id: 'pm-cbe', type: 'CBE Birr', label: 'CBE Birr', subtitle: '+251 94 555 3344' },
  { id: 'pm-card', type: 'Card', label: 'Visa ending 2418', subtitle: 'Expires 08/28' },
  { id: 'pm-bank', type: 'Bank Account', label: 'Commercial Bank of Ethiopia', subtitle: '•••• 00318192' },
];

export const walletMovements: WalletMovement[] = [
  {
    id: 'txn-001',
    kind: 'credit',
    title: 'Sale payout',
    subtitle: 'iPhone 12 sold',
    amount: 39850,
    createdAt: '2026-03-20',
    status: 'completed',
    paymentType: 'Wallet',
  },
  {
    id: 'txn-002',
    kind: 'debit',
    title: 'Purchase payment',
    subtitle: 'Office chair order',
    amount: 7800,
    createdAt: '2026-03-19',
    status: 'completed',
    paymentType: 'Telebirr',
  },
  {
    id: 'txn-003',
    kind: 'credit',
    title: 'Refund approved',
    subtitle: 'Cable order canceled',
    amount: 650,
    createdAt: '2026-03-16',
    status: 'pending',
    paymentType: 'Card',
  },
];

export const refunds = [
  { id: 'refund-001', amount: 650, item: 'USB-C cable', reason: 'Seller unavailable', status: 'processing', orderId: 'order-0997' },
];

export const payouts = [
  { id: 'payout-001', amount: 12500, destination: 'Telebirr · +251 91 123 4567', status: 'requested', createdAt: '2026-03-21' },
];

export const addresses: SavedAddress[] = [
  {
    id: 'address-home',
    label: 'Home',
    fullName: 'Alex Johnson',
    phone: '+251 91 123 4567',
    city: 'Addis Ababa',
    subcity: 'Bole',
    woreda: '08',
    landmark: 'Near Atlas Hotel',
    latitude: 8.997,
    longitude: 38.786,
    isDefault: true,
  },
  {
    id: 'address-work',
    label: 'Work',
    fullName: 'Alex Johnson',
    phone: '+251 91 123 4567',
    city: 'Addis Ababa',
    subcity: 'Piassa',
    woreda: '03',
    landmark: 'Behind National Theatre',
    latitude: 9.039,
    longitude: 38.752,
  },
];

export const pickupLocations = [
  { id: 'pickup-1', name: 'Bole Atlas meetup point', subtitle: 'Preferred for phones and small items' },
  { id: 'pickup-2', name: 'Megenagna bus office', subtitle: 'Used for intercity handoff' },
];

export const verificationItems: VerificationItem[] = [
  { id: 'phone', title: 'Phone verification', subtitle: 'Mobile number confirmed', status: 'verified' },
  { id: 'identity', title: 'Identity verification', subtitle: 'Upload ID to increase trust', status: 'pending' },
  { id: 'reviews', title: 'Reviews & ratings', subtitle: '27 reviews from marketplace members', status: 'verified' },
];

export const reviews: ReviewEntry[] = [
  { id: 'review-1', reviewer: 'Hana T.', rating: 5, comment: 'Smooth meetup in Bole and item matched the photos.', createdAt: '2026-03-14' },
  { id: 'review-2', reviewer: 'Mahi K.', rating: 4, comment: 'Quick communication and fair price.', createdAt: '2026-02-26' },
];

export const blockedUsers = [
  { id: 'blocked-1', name: 'Unknown Seller 24', reason: 'Spam offers', createdAt: '2026-01-29' },
];

export const supportTickets: SupportTicket[] = [
  { id: 'ticket-101', subject: 'Refund delay on canceled order', category: 'Payments', status: 'waiting', createdAt: '2026-03-17' },
  { id: 'ticket-102', subject: 'Unable to edit old listing', category: 'Listings', status: 'resolved', createdAt: '2026-03-03' },
];

export const faqEntries: FAQEntry[] = [
  { id: 'faq-1', question: 'How do meetups work safely?', answer: 'Choose public areas like Bole, Megenagna, or Piassa during the day and keep chat inside Bazaar.' },
  { id: 'faq-2', question: 'How are payouts sent?', answer: 'Payouts can go to Telebirr, CBE Birr, or your linked bank account once the order is completed.' },
  { id: 'faq-3', question: 'Can I change my delivery address later?', answer: 'Yes, update saved addresses in Your account before confirming checkout.' },
];
