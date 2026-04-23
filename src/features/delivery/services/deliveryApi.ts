import { ProductListItem, api, ordersApi, productsApi } from '../../../services/api';
import {
  DeliveryOrder,
  DeliveryStatus,
  EthiopiaDeliveryMethod,
  ProductMapItem,
  RiderSummary,
  ShippingQuote,
  ShippingQuoteInput,
} from '../types';
import { buildShippingQuote } from '../utils/deliveryPricing';

type NearbyProductsResponse = {
  products: ProductMapItem[];
};

const DEFAULT_NEARBY_RADIUS_KM = 60;
const DEFAULT_NEARBY_LIMIT = 18;

function toMapItem(product: ProductListItem, currentLat?: number, currentLng?: number): ProductMapItem {
  const pickupLat = (product as ProductListItem & { pickupLat?: number | null }).pickupLat ?? null;
  const pickupLng = (product as ProductListItem & { pickupLng?: number | null }).pickupLng ?? null;
  let distanceKm: number | undefined;
  if (pickupLat != null && pickupLng != null && currentLat != null && currentLng != null) {
    const dx = pickupLat - currentLat;
    const dy = pickupLng - currentLng;
    distanceKm = Number((Math.sqrt(dx * dx + dy * dy) * 111).toFixed(1));
  }
  return {
    id: product.id,
    title: product.title,
    price: product.price,
    city: product.city,
    subcity: product.pickupSubcity,
    address: product.pickupAddress,
    imageUrl: product.images?.[0]?.url,
    distanceKm,
    pickupLat,
    pickupLng,
    sellerId: product.seller?.id,
    deliveryAvailable: product.deliveryAvailable,
    weightKg: product.weightKg,
    fragile: product.fragile,
  };
}

export const deliveryApi = {
  async quote(input: ShippingQuoteInput): Promise<ShippingQuote> {
    try {
      const response = await api.post<ShippingQuote>('/shipping/quote', input);
      if (response.success && response.data) return response.data;
    } catch {
      // Fall back to local quote logic in the mobile app for MVP parity.
    }
    return buildShippingQuote(input);
  },

  async getNearbyProducts(lat: number, lng: number): Promise<ProductMapItem[]> {
    try {
      const response = await api.get<NearbyProductsResponse>(`/products/nearby?lat=${lat}&lng=${lng}`);
      if (response.success && response.data?.products) return response.data.products;
    } catch {
      // Fall back to products endpoint in local/mobile mode.
    }
    const productResponse = await productsApi.list();
    const products = productResponse.success && productResponse.data ? productResponse.data : [];
    const mapped = products
      .map((item) => toMapItem(item, lat, lng))
      .sort((a, b) => (a.distanceKm ?? Number.MAX_SAFE_INTEGER) - (b.distanceKm ?? Number.MAX_SAFE_INTEGER));

    const withinRadius = mapped.filter((item) => item.distanceKm != null && item.distanceKm <= DEFAULT_NEARBY_RADIUS_KM);
    if (withinRadius.length > 0) {
      return withinRadius.slice(0, DEFAULT_NEARBY_LIMIT);
    }

    return mapped.slice(0, DEFAULT_NEARBY_LIMIT);
  },

  async getOrder(orderId: string): Promise<DeliveryOrder | null> {
    const result = await ordersApi.get(orderId);
    if (!result.success || !result.data) return null;
    const item = result.data.items?.[0];
    return {
      id: result.data.id,
      productId: item?.productId ?? '',
      productTitle: item?.product?.title ?? 'Marketplace order',
      productPrice: Number(item?.unitPrice ?? result.data.subtotal ?? 0),
      buyerId: result.data.buyer.id,
      sellerId: result.data.seller.id,
      deliveryMethod: (result.data.delivery?.contactMethod === 'phone'
        ? 'admin_rider_delivery'
        : 'meet_up') as EthiopiaDeliveryMethod,
      deliveryAddress: result.data.delivery?.deliveryAddress ?? 'TBD',
      city: result.data.delivery?.deliveryCity,
      deliveryFee: Number((result.data as typeof result.data & { shippingFee?: number }).shippingFee ?? 0),
      totalPrice: Number(result.data.totalAmount),
      zoneType: (result.data.delivery as typeof result.data.delivery & { zoneType?: DeliveryOrder['zoneType'] })?.zoneType,
      deliveryStatus: ((result.data.delivery?.status ?? 'pending').toLowerCase() as DeliveryStatus),
      assignedRiderId: (result.data.delivery as typeof result.data.delivery & { assignedRiderId?: string | null })?.assignedRiderId ?? null,
      eta: (result.data.delivery as typeof result.data.delivery & { eta?: string | null })?.eta ?? null,
      trackingCode: (result.data.delivery as typeof result.data.delivery & { trackingCode?: string | null })?.trackingCode ?? null,
      createdAt: result.data.createdAt,
    };
  },

  async updateStatus(orderId: string, status: DeliveryStatus) {
    return api.patch(`/orders/${orderId}/status`, { status });
  },

  async assignRider(orderId: string, riderId: string) {
    return api.post(`/orders/${orderId}/assign-rider`, { riderId });
  },

  async getRiders(): Promise<RiderSummary[]> {
    try {
      const response = await api.get<{ riders: RiderSummary[] }>('/riders');
      if (response.success && response.data?.riders) return response.data.riders;
    } catch {
      // Keep a simple local fallback for UI scaffolding.
    }
    return [
      { id: 'r1', name: 'Kaleb Rider', phone: '+251911000001', vehicleType: 'motorbike', isAvailable: true },
      { id: 'r2', name: 'Bethel Dispatch', phone: '+251911000002', vehicleType: 'motorbike', isAvailable: true },
      { id: 'r3', name: 'Abel Courier', phone: '+251911000003', vehicleType: 'car', isAvailable: false },
    ];
  },
};
