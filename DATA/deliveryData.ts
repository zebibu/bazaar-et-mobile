export type DeliveryStatus =
  | 'PENDING_COURIER_REQUEST'
  | 'COURIER_ASSIGNED'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'BUYER_CONFIRMED'
  | 'PAYMENT_RELEASED';

export type CourierName = 'Eshi' | 'Go Express' | null;
export type CourierContactMethod = 'phone' | 'whatsapp' | 'email' | null;

export interface DeliveryRecord {
  id: string;
  orderId: string;
  productTitle: string;
  productImage: string;
  buyerName: string;
  buyerPhone: string;
  buyerAddress: string;
  buyerCity: string;
  sellerName: string;
  sellerShop: string;
  sellerPhone: string;
  sellerAddress: string;
  sellerCity: string;
  amount: number;
  weight: string;
  notes: string;
  status: DeliveryStatus;
  courier: CourierName;
  contactMethod: CourierContactMethod;
  courierRef: string;
  statusHistory: { status: DeliveryStatus; timestamp: string; note: string }[];
  createdAt: string;
  updatedAt: string;
}

export const deliveryRecords: DeliveryRecord[] = [
  {
    id: 'DEL-001',
    orderId: 'ORD-007',
    productTitle: 'Sony Alpha A7 IV — Full Frame Mirrorless',
    productImage: 'https://images.unsplash.com/photo-1711288591516-d59cfded4bab?w=600&q=80',
    buyerName: 'Alex Johnson',
    buyerPhone: '+251 911 234 567',
    buyerAddress: '123 Bole Road, Apt 4B',
    buyerCity: 'Addis Ababa',
    sellerName: 'Tigist Alemu',
    sellerShop: 'CameraWorld',
    sellerPhone: '+251 944 567 890',
    sellerAddress: 'Piassa, Near National Theatre',
    sellerCity: 'Bahir Dar, Amhara Region',
    amount: 95000,
    weight: '1.8 kg',
    notes: 'Fragile camera body. Handle with care.',
    status: 'PENDING_COURIER_REQUEST',
    courier: null,
    contactMethod: null,
    courierRef: '',
    statusHistory: [
      { status: 'PENDING_COURIER_REQUEST', timestamp: '2026-03-17T08:00:00', note: 'Seller confirmed item is ready. Waiting for courier request.' },
    ],
    createdAt: '2026-03-17T08:00:00',
    updatedAt: '2026-03-17T08:00:00',
  },
  {
    id: 'DEL-002',
    orderId: 'ORD-002',
    productTitle: 'Apple AirPods Pro 2nd Gen — USB-C',
    productImage: 'https://images.unsplash.com/photo-1765279360461-e6b8199b906c?w=600&q=80',
    buyerName: 'Alex Johnson',
    buyerPhone: '+251 911 234 567',
    buyerAddress: '123 Bole Road, Apt 4B',
    buyerCity: 'Addis Ababa',
    sellerName: 'Sara Kebede',
    sellerShop: 'GadgetHub',
    sellerPhone: '+251 922 345 678',
    sellerAddress: 'Merkato, Addis Ababa',
    sellerCity: 'Addis Ababa',
    amount: 8950,
    weight: '0.3 kg',
    notes: 'Original box included.',
    status: 'IN_TRANSIT',
    courier: 'Go Express',
    contactMethod: 'whatsapp',
    courierRef: 'GO-ET-9912',
    statusHistory: [
      { status: 'PENDING_COURIER_REQUEST', timestamp: '2026-03-14T09:00:00', note: 'Admin marked order as need delivery.' },
      { status: 'COURIER_ASSIGNED', timestamp: '2026-03-14T11:00:00', note: 'Go Express assigned after WhatsApp request.' },
      { status: 'PICKED_UP', timestamp: '2026-03-14T15:00:00', note: 'Courier picked up from seller.' },
      { status: 'IN_TRANSIT', timestamp: '2026-03-15T09:30:00', note: 'Package in transit to Bole.' },
    ],
    createdAt: '2026-03-14T09:00:00',
    updatedAt: '2026-03-15T09:30:00',
  },
];
