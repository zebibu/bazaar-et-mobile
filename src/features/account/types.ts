export type AccountQuickAction = {
  key: string;
  icon: string;
  label: string;
  value?: string;
  route: string;
};

export type AccountMenuItem = {
  key: string;
  icon: string;
  label: string;
  subtitle?: string;
  value?: string;
  route?: string;
};

export type ListingStatus = 'active' | 'sold' | 'draft' | 'boosted';
export type OrderStatus = 'processing' | 'shipped' | 'delivered' | 'canceled';
export type TransactionStatus = 'completed' | 'pending' | 'failed';
export type RefundStatus = 'processing' | 'approved' | 'rejected';
export type PayoutStatus = 'requested' | 'paid' | 'failed';

export type AccountListing = {
  id: string;
  title: string;
  subtitle: string;
  price: number;
  imageUrl?: string;
  location: string;
  status: ListingStatus;
  views: number;
  favorites: number;
  updatedAt: string;
};

export type AccountOrder = {
  id: string;
  title: string;
  sellerName: string;
  price: number;
  imageUrl?: string;
  status: OrderStatus;
  deliveryMethod: string;
  address: string;
  eta: string;
  orderedAt: string;
};

export type WalletMovement = {
  id: string;
  kind: 'credit' | 'debit';
  title: string;
  subtitle?: string;
  amount: number;
  createdAt: string;
  status: TransactionStatus;
  paymentType: string;
};

export type PaymentMethod = {
  id: string;
  type: 'Telebirr' | 'CBE Birr' | 'Card' | 'Bank Account';
  label: string;
  subtitle: string;
  isDefault?: boolean;
};

export type AddressLabel = 'Home' | 'Work' | 'Other';

export type SavedAddress = {
  id: string;
  label: AddressLabel;
  fullName: string;
  phone: string;
  altPhone?: string;
  country?: string;
  region?: string;
  city: string;
  subcity: string;
  area?: string;
  woreda?: string;
  landmark: string;
  street?: string;
  postalCode?: string;
  note?: string;
  formattedAddress?: string;
  latitude: number;
  longitude: number;
  isDefault?: boolean;
};

export type VerificationItem = {
  id: string;
  title: string;
  subtitle: string;
  status: 'verified' | 'pending' | 'not_started';
};

export type ReviewEntry = {
  id: string;
  reviewer: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type SupportTicket = {
  id: string;
  subject: string;
  category: string;
  status: 'open' | 'waiting' | 'resolved';
  createdAt: string;
};

export type FAQEntry = {
  id: string;
  question: string;
  answer: string;
};

export type ActivityEntry = {
  id: string;
  userId: string;
  type: 'listing_created' | 'listing_sold' | 'purchase_created' | 'order_update';
  title: string;
  subtitle: string;
  relatedProductId?: string;
  relatedOrderId?: string;
  createdAt: string;
};
