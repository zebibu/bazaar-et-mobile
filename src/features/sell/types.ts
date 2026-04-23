export type SellFlowStep =
  | 'start'
  | 'photos'
  | 'details'
  | 'price'
  | 'delivery'
  | 'location'
  | 'review'
  | 'success';

export type SellCondition = 'NEW' | 'LIKE_NEW' | 'USED' | 'FOR_PARTS';

export type DeliveryMethod =
  | 'meet_in_person'
  | 'seller_delivers'
  | 'app_delivery'
  | 'courier';

export type SellLocation = {
  latitude: number;
  longitude: number;
  address: string;
  city: string;
  subcity: string;
};

export type SellDraft = {
  photos: string[];
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  condition: SellCondition;
  brand: string;
  priceEtb: string;
  negotiable: boolean;
  acceptOffers: boolean;
  deliveryMethods: DeliveryMethod[];
  weightKg: string;
  fragile: boolean;
  location: SellLocation | null;
};

export type SellCategory = {
  id: string;
  name: string;
  subtitle?: string;
  parentId?: string | null;
};
