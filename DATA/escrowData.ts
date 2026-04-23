export interface EscrowTransaction {
  id: string;
  orderId: string;
  orderRef: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  sellerShop: string;
  productTitle: string;
  productImage: string;
  amount: number;
  platformFee: number;
  sellerPayout: number;
  status: string;
  gateway: string;
  gatewayRef: string;
  heldAt?: string;
  deliveredAt?: string;
  confirmedAt?: string;
  releasedAt?: string;
  autoReleaseAt?: string;
  createdAt: string;
  updatedAt: string;
  note?: string;
}

export const escrowTransactions: EscrowTransaction[] = [
  {
    id: 'ESC-001',
    orderId: 'ORD-001',
    orderRef: 'ORD-001',
    buyerId: 'buyer-1',
    buyerName: 'Alex Johnson',
    sellerId: 'seller-1',
    sellerName: 'TechStore Pro',
    sellerShop: 'TechStore Pro',
    productTitle: 'Sony WH-1000XM5 — Noise Cancelling Headphones',
    productImage: 'https://images.unsplash.com/photo-1765279360461-e6b8199b906c?w=300&q=80',
    amount: 249,
    platformFee: 12.45,
    sellerPayout: 236.55,
    status: 'DELIVERED',
    gateway: 'chapa',
    gatewayRef: 'CHAPA-TX-20241001-A4F9',
    heldAt: '2025-03-01T09:12:00Z',
    deliveredAt: '2025-03-05T14:30:00Z',
    autoReleaseAt: '2025-03-12T14:30:00Z',
    createdAt: '2025-03-01T09:10:00Z',
    updatedAt: '2025-03-05T14:30:00Z',
  },
  {
    id: 'ESC-002',
    orderId: 'ORD-007',
    orderRef: 'ORD-007',
    buyerId: 'buyer-1',
    buyerName: 'Alex Johnson',
    sellerId: 'seller-4',
    sellerName: 'CameraWorld',
    sellerShop: 'CameraWorld',
    productTitle: 'Sony Alpha A7 IV — Full Frame Mirrorless',
    productImage: 'https://images.unsplash.com/photo-1711288591516-d59cfded4bab?w=300&q=80',
    amount: 1899,
    platformFee: 94.95,
    sellerPayout: 1804.05,
    status: 'FUNDS_HELD',
    gateway: 'flutterwave',
    gatewayRef: 'FLW-MOCK-TX-9928374',
    heldAt: '2025-03-10T08:00:00Z',
    createdAt: '2025-03-10T07:58:00Z',
    updatedAt: '2025-03-10T08:00:00Z',
  },
];
