import type { ActivityEntry, AccountListing, AccountOrder } from './types';
import type { Order, ProductListItem } from '../../services/api';

export function mapProductToAccountListing(product: ProductListItem): AccountListing {
  return {
    id: product.id,
    title: product.title,
    subtitle: `${normalizeCondition(product.condition)} · ${product.category.name}`,
    price: product.price,
    imageUrl: product.images[0]?.url,
    location: product.city ?? 'Addis Ababa',
    status: mapListingStatus(product.status),
    views: 0,
    favorites: Number(product._count?.favorites ?? 0),
    updatedAt: product.createdAt ?? new Date().toISOString(),
  };
}

export function mapOrderToAccountOrder(order: Order): AccountOrder {
  const firstItem = order.items[0];
  const product = firstItem?.product;
  return {
    id: order.id,
    title: product?.title ?? 'Marketplace order',
    sellerName: order.seller.shopName ?? order.seller.name,
    price: order.totalAmount,
    imageUrl: product?.images[0]?.url,
    status: mapOrderStatus(order.status),
    deliveryMethod: formatDeliveryMethod(order.deliveryMethod),
    address: order.delivery?.deliveryAddress ?? 'Delivery address pending',
    eta: order.delivery?.eta ?? defaultEta(order.status),
    orderedAt: formatDate(order.createdAt),
  };
}

export function mapListingStatus(status?: string): AccountListing['status'] {
  switch ((status ?? '').toUpperCase()) {
    case 'SOLD':
      return 'sold';
    case 'DRAFT':
      return 'draft';
    case 'BOOSTED':
      return 'boosted';
    default:
      return 'active';
  }
}

export function mapOrderStatus(status?: string): AccountOrder['status'] {
  switch ((status ?? '').toUpperCase()) {
    case 'DELIVERED':
      return 'delivered';
    case 'CANCELLED':
    case 'CANCELED':
      return 'canceled';
    case 'SHIPPED':
    case 'IN_TRANSIT':
      return 'shipped';
    default:
      return 'processing';
  }
}

export function formatDate(value?: string) {
  if (!value) return 'Just now';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function normalizeCondition(condition?: string) {
  switch ((condition ?? '').toUpperCase()) {
    case 'LIKE_NEW':
      return 'Like new';
    case 'NEW':
      return 'New';
    case 'FAIR':
      return 'Fair';
    case 'GOOD':
      return 'Good';
    default:
      return 'Used';
  }
}

function formatDeliveryMethod(value?: string) {
  switch (value) {
    case 'meet_up':
      return 'Meet in person';
    case 'seller_delivers':
      return 'Seller delivers';
    case 'admin_rider_delivery':
      return 'App delivery';
    case 'third_party_courier':
      return 'Pickup point';
    case 'bus_delivery':
      return 'Bus station pickup';
    case 'local_courier':
      return 'Local courier';
    default:
      return 'Delivery';
  }
}

function defaultEta(status?: string) {
  switch ((status ?? '').toUpperCase()) {
    case 'DELIVERED':
      return 'Delivered';
    case 'SHIPPED':
    case 'IN_TRANSIT':
      return 'On the way';
    case 'CANCELLED':
    case 'CANCELED':
      return 'Canceled';
    default:
      return 'Preparing order';
  }
}

export function makeActivityEntry(input: Omit<ActivityEntry, 'id' | 'createdAt'> & { createdAt?: string }) {
  return {
    id: `activity-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: input.createdAt ?? new Date().toISOString(),
    ...input,
  };
}
