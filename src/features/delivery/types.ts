export type EthiopiaDeliveryMethod =
  | 'meet_up'
  | 'seller_delivers'
  | 'admin_rider_delivery'
  | 'third_party_courier';

export type EthiopiaZoneType =
  | 'same_subcity'
  | 'nearby_subcity'
  | 'far_addis_route'
  | 'outside_addis_custom';

export type DeliveryStatus =
  | 'pending'
  | 'assigned'
  | 'picked_up'
  | 'on_the_way'
  | 'delivered'
  | 'canceled';

export type ProductMapItem = {
  id: string;
  title: string;
  price: number;
  city?: string;
  subcity?: string;
  address?: string;
  imageUrl?: string;
  distanceKm?: number;
  pickupLat?: number | null;
  pickupLng?: number | null;
  sellerId?: string;
  deliveryAvailable?: boolean;
  weightKg?: number;
  fragile?: boolean;
};

export type ShippingQuoteInput = {
  productId: string;
  buyerLat: number;
  buyerLng: number;
  deliveryMethod: EthiopiaDeliveryMethod;
  sellerLat?: number | null;
  sellerLng?: number | null;
  buyerCity?: string;
  buyerSubcity?: string;
  sellerCity?: string;
  sellerSubcity?: string;
  weightKg?: number;
  fragile?: boolean;
};

export type ShippingQuoteBreakdown = {
  baseZoneFee: number;
  weightFee: number;
  fragileFee: number;
};

export type ShippingQuote = {
  distanceKm: number;
  zoneType: EthiopiaZoneType;
  deliveryFee: number;
  eta: string;
  breakdown: ShippingQuoteBreakdown;
};

export type DeliveryAddressPayload = {
  label: string;
  address: string;
  city: string;
  subcity?: string;
  lat: number;
  lng: number;
};

export type DeliveryTimelineEvent = {
  status: DeliveryStatus;
  label: string;
  createdAt: string;
  note?: string;
};

export type DeliveryOrder = {
  id: string;
  productId: string;
  productTitle: string;
  productPrice: number;
  buyerId: string;
  sellerId: string;
  deliveryMethod: EthiopiaDeliveryMethod;
  deliveryAddress: string;
  city?: string;
  subcity?: string;
  deliveryFee: number;
  totalPrice: number;
  zoneType?: EthiopiaZoneType;
  deliveryStatus: DeliveryStatus;
  assignedRiderId?: string | null;
  riderName?: string | null;
  eta?: string | null;
  trackingCode?: string | null;
  createdAt: string;
};

export type RiderSummary = {
  id: string;
  name: string;
  phone?: string;
  vehicleType: string;
  currentLat?: number | null;
  currentLng?: number | null;
  isAvailable: boolean;
};
