export type MockRole = 'CUSTOMER' | 'ADMIN';

export interface MockUser {
  id: string;
  name: string;
  email: string;
  role: MockRole;
  isVerified: boolean;
  isActive?: boolean;
  phone?: string;
  avatarUrl?: string;
  shopName?: string;
  shopBio?: string;
  shopCity?: string;
  ratingAverage?: number;
  totalSales?: number;
  verificationStatus?: string;
  createdAt?: string;
}

export interface MockCategory {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  _count: { products: number };
}

export interface MockProduct {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  originalPrice?: number;
  discount: number;
  condition: string;
  city: string;
  status: string;
  rating: number;
  reviewCount: number;
  stock: number;
  tags: string[];
  specs?: Record<string, string>;
  sellerId: string;
  categoryId: string;
  images: { url: string; isThumbnail: boolean }[];
  createdAt: string;
}

export interface MockReview {
  id: string;
  productId: string;
  rating: number;
  comment?: string;
  helpful: number;
  createdAt: string;
  reviewer: { id: string; name: string; avatarUrl?: string };
}

export interface MockOrder {
  id: string;
  buyerId: string;
  sellerId: string;
  productId: string;
  quantity: number;
  subtotal: number;
  totalAmount: number;
  platformFee: number;
  sellerAmount: number;
  status: string;
  shippingAddress: string;
  paymentMethod: string;
  createdAt: string;
  updatedAt: string;
  trackingNumber?: string;
}

export interface MockDispute {
  id: string;
  orderId: string;
  reason: string;
  description: string;
  status: string;
  resolutionNotes?: string;
  createdAt: string;
}

const IMG = {
  phone: 'https://images.unsplash.com/photo-1657561758945-c8d9687ee951?w=600&q=80',
  laptop: 'https://images.unsplash.com/photo-1585314614250-d213876625e1?w=600&q=80',
  headphones: 'https://images.unsplash.com/photo-1765279360461-e6b8199b906c?w=600&q=80',
  watch: 'https://images.unsplash.com/photo-1758348844348-acaf8d854665?w=600&q=80',
  camera: 'https://images.unsplash.com/photo-1711288591516-d59cfded4bab?w=600&q=80',
  gaming: 'https://images.unsplash.com/photo-1665592512676-840f7b669aeb?w=600&q=80',
  smarthome: 'https://images.unsplash.com/photo-1748190864950-813120bb9583?w=600&q=80',
  tablet: 'https://images.unsplash.com/photo-1636614178501-e03f25a87516?w=600&q=80',
};

export const mockUsers: MockUser[] = [
  {
    id: 'buyer-1',
    name: 'Alex Johnson',
    email: 'buyer@bazaar.com',
    role: 'CUSTOMER',
    isVerified: true,
    isActive: true,
    phone: '+251 911 234 567',
    createdAt: '2024-03-15',
  },
  {
    id: 'seller-1',
    name: 'Yonas Bekele',
    email: 'seller@bazaar.com',
    role: 'CUSTOMER',
    isVerified: true,
    isActive: true,
    phone: '+251 911 234 567',
    shopName: 'TechStore Pro',
    shopBio: 'Certified refurbisher with 5+ years of experience.',
    shopCity: 'Addis Ababa',
    ratingAverage: 4.8,
    totalSales: 347,
    verificationStatus: 'VERIFIED',
    createdAt: '2023-11-10',
  },
  {
    id: 'seller-2',
    name: 'Sara Kebede',
    email: 'sara@gadgethub.com',
    role: 'CUSTOMER',
    isVerified: true,
    isActive: true,
    phone: '+251 922 345 678',
    shopName: 'GadgetHub',
    shopBio: 'All-in-one gadget store.',
    shopCity: 'Addis Ababa',
    ratingAverage: 4.6,
    totalSales: 213,
    verificationStatus: 'VERIFIED',
    createdAt: '2024-01-22',
  },
  {
    id: 'seller-3',
    name: 'Dawit Haile',
    email: 'dawit@laptopking.com',
    role: 'CUSTOMER',
    isVerified: false,
    isActive: true,
    phone: '+251 933 456 789',
    shopName: 'LaptopKing',
    shopBio: 'Laptop specialist.',
    shopCity: 'Hawassa',
    ratingAverage: 4.5,
    totalSales: 128,
    verificationStatus: 'PENDING',
    createdAt: '2024-03-08',
  },
  {
    id: 'seller-4',
    name: 'Tigist Alemu',
    email: 'tigist@cameraworld.com',
    role: 'CUSTOMER',
    isVerified: true,
    isActive: true,
    phone: '+251 944 567 890',
    shopName: 'CameraWorld',
    shopBio: 'Photography gear.',
    shopCity: 'Bahir Dar',
    ratingAverage: 4.9,
    totalSales: 89,
    verificationStatus: 'VERIFIED',
    createdAt: '2023-09-15',
  },
  {
    id: 'seller-5',
    name: 'Tyler Nguyen',
    email: 'tyler@gamevault.com',
    role: 'CUSTOMER',
    isVerified: true,
    isActive: true,
    phone: '+1 555-987-6543',
    shopName: 'GameVault',
    shopBio: 'Gaming gear specialist.',
    shopCity: 'Dire Dawa',
    ratingAverage: 4.7,
    totalSales: 195,
    verificationStatus: 'VERIFIED',
    createdAt: '2024-02-14',
  },
  {
    id: 'buyer-2',
    name: 'Emma Wilson',
    email: 'emma@email.com',
    role: 'CUSTOMER',
    isVerified: true,
    isActive: true,
    createdAt: '2024-04-20',
  },
  {
    id: 'buyer-3',
    name: 'David Chen',
    email: 'david@email.com',
    role: 'CUSTOMER',
    isVerified: false,
    isActive: true,
    createdAt: '2025-01-12',
  },
];

export const mockCategories: MockCategory[] = [
  { id: 'phones', name: 'Phones & Tablets', slug: 'phones', icon: 'phone-portrait-outline', description: 'Smartphones and accessories', _count: { products: 3 } },
  { id: 'laptops', name: 'Laptops & Computers', slug: 'laptops', icon: 'laptop-outline', description: 'Laptops and computers', _count: { products: 2 } },
  { id: 'audio', name: 'Audio & Headphones', slug: 'audio', icon: 'headset-outline', description: 'Headphones and audio gear', _count: { products: 2 } },
  { id: 'cameras', name: 'Cameras', slug: 'cameras', icon: 'camera-outline', description: 'Mirrorless and DSLR cameras', _count: { products: 1 } },
  { id: 'gaming', name: 'Gaming', slug: 'gaming', icon: 'game-controller-outline', description: 'Consoles and accessories', _count: { products: 1 } },
  { id: 'wearables', name: 'Wearables', slug: 'wearables', icon: 'watch-outline', description: 'Smart watches and wearables', _count: { products: 1 } },
  { id: 'smarthome', name: 'Smart Home', slug: 'home', icon: 'home-outline', description: 'Smart home devices', _count: { products: 1 } },
  { id: 'tablets', name: 'Tablets', slug: 'tablets', icon: 'tablet-portrait-outline', description: 'Tablets and iPads', _count: { products: 1 } },
];

export const mockProducts: MockProduct[] = [
  {
    id: 'p1',
    title: 'Apple iPhone 14 Pro — 256GB Space Black',
    slug: 'iphone-14-pro-256gb',
    description: 'Excellent condition iPhone 14 Pro with original box and 94% battery health.',
    price: 649,
    originalPrice: 999,
    discount: 35,
    condition: 'Like New',
    city: 'Addis Ababa, Bole',
    status: 'ACTIVE',
    rating: 4.7,
    reviewCount: 28,
    stock: 3,
    tags: ['apple', 'iphone', '5g'],
    specs: { Storage: '256GB', RAM: '6GB' },
    sellerId: 'seller-1',
    categoryId: 'phones',
    images: [{ url: IMG.phone, isThumbnail: true }],
    createdAt: '2025-02-10',
  },
  {
    id: 'p2',
    title: 'Samsung Galaxy S23 Ultra — 512GB Phantom Black',
    slug: 'samsung-galaxy-s23-ultra',
    description: 'Like-new Galaxy S23 Ultra with built-in S Pen and original packaging.',
    price: 799,
    originalPrice: 1199,
    discount: 33,
    condition: 'Like New',
    city: 'Addis Ababa, Kirkos',
    status: 'ACTIVE',
    rating: 4.8,
    reviewCount: 41,
    stock: 2,
    tags: ['samsung', 'android'],
    specs: { Storage: '512GB', RAM: '12GB' },
    sellerId: 'seller-2',
    categoryId: 'phones',
    images: [{ url: IMG.phone, isThumbnail: true }],
    createdAt: '2025-01-20',
  },
  {
    id: 'p3',
    title: 'MacBook Pro 14" M3 Pro — 18GB RAM 512GB',
    slug: 'macbook-pro-14-m3',
    description: 'MacBook Pro 14-inch with M3 Pro chip and AppleCare+ until 2026.',
    price: 1599,
    originalPrice: 1999,
    discount: 20,
    condition: 'Like New',
    city: 'Addis Ababa, Bole',
    status: 'ACTIVE',
    rating: 4.9,
    reviewCount: 17,
    stock: 1,
    tags: ['apple', 'macbook'],
    specs: { Chip: 'Apple M3 Pro', RAM: '18GB' },
    sellerId: 'seller-1',
    categoryId: 'laptops',
    images: [{ url: IMG.laptop, isThumbnail: true }],
    createdAt: '2025-02-28',
  },
  {
    id: 'p4',
    title: 'Dell XPS 15 — Intel i7 32GB 1TB OLED',
    slug: 'dell-xps-15-i7',
    description: 'Dell XPS 15 with OLED display, 32GB RAM, and RTX graphics.',
    price: 1199,
    originalPrice: 1799,
    discount: 33,
    condition: 'GOOD',
    city: 'Hawassa, Sidama Region',
    status: 'ACTIVE',
    rating: 4.5,
    reviewCount: 22,
    stock: 4,
    tags: ['dell', 'windows'],
    specs: { CPU: 'Intel i7-13700H', RAM: '32GB DDR5' },
    sellerId: 'seller-3',
    categoryId: 'laptops',
    images: [{ url: IMG.laptop, isThumbnail: true }],
    createdAt: '2025-01-05',
  },
  {
    id: 'p5',
    title: 'Sony WH-1000XM5 — Noise Cancelling Headphones',
    slug: 'sony-wh1000xm5',
    description: 'Premium Sony noise cancelling headphones with 30-hour battery life.',
    price: 249,
    originalPrice: 399,
    discount: 38,
    condition: 'GOOD',
    city: 'Addis Ababa, Bole',
    status: 'ACTIVE',
    rating: 4.8,
    reviewCount: 63,
    stock: 5,
    tags: ['sony', 'headphones'],
    specs: { Type: 'Over-ear', Battery: '30 hours' },
    sellerId: 'seller-1',
    categoryId: 'audio',
    images: [{ url: IMG.headphones, isThumbnail: true }],
    createdAt: '2025-03-01',
  },
  {
    id: 'p6',
    title: 'Apple AirPods Pro 2nd Gen — USB-C',
    slug: 'airpods-pro-2nd-gen',
    description: 'AirPods Pro with USB-C charging case and Adaptive Audio.',
    price: 179,
    originalPrice: 249,
    discount: 28,
    condition: 'Like New',
    city: 'Addis Ababa, Kirkos',
    status: 'ACTIVE',
    rating: 4.7,
    reviewCount: 34,
    stock: 7,
    tags: ['apple', 'airpods'],
    specs: { Type: 'In-ear', Battery: '6+30 hours' },
    sellerId: 'seller-2',
    categoryId: 'audio',
    images: [{ url: IMG.headphones, isThumbnail: true }],
    createdAt: '2025-02-14',
  },
  {
    id: 'p7',
    title: 'Apple Watch Series 9 — 45mm Midnight Aluminum',
    slug: 'apple-watch-series-9',
    description: 'Apple Watch Series 9 with brighter display and crash detection.',
    price: 319,
    originalPrice: 429,
    discount: 26,
    condition: 'Like New',
    city: 'Addis Ababa, Bole',
    status: 'ACTIVE',
    rating: 4.9,
    reviewCount: 19,
    stock: 4,
    tags: ['apple', 'watch'],
    specs: { Case: '45mm Aluminum', Battery: '18 hours' },
    sellerId: 'seller-1',
    categoryId: 'wearables',
    images: [{ url: IMG.watch, isThumbnail: true }],
    createdAt: '2025-03-05',
  },
  {
    id: 'p8',
    title: 'Sony Alpha A7 IV — Full Frame Mirrorless',
    slug: 'sony-a7-iv',
    description: 'Professional full-frame mirrorless camera with 33MP sensor.',
    price: 1899,
    originalPrice: 2499,
    discount: 24,
    condition: 'Like New',
    city: 'Bahir Dar, Amhara Region',
    status: 'ACTIVE',
    rating: 4.9,
    reviewCount: 12,
    stock: 1,
    tags: ['sony', 'mirrorless'],
    specs: { Sensor: '33MP Full Frame BSI CMOS', Video: '4K 60fps' },
    sellerId: 'seller-4',
    categoryId: 'cameras',
    images: [{ url: IMG.camera, isThumbnail: true }],
    createdAt: '2025-01-30',
  },
  {
    id: 'p9',
    title: 'PlayStation 5 — Disc Edition Bundle',
    slug: 'ps5-disc-edition',
    description: 'PS5 disc edition with 2 controllers and 3 games.',
    price: 449,
    originalPrice: 599,
    discount: 25,
    condition: 'GOOD',
    city: 'Dire Dawa',
    status: 'ACTIVE',
    rating: 4.8,
    reviewCount: 31,
    stock: 2,
    tags: ['sony', 'ps5'],
    specs: { Storage: '825GB SSD', Resolution: '4K 120fps' },
    sellerId: 'seller-5',
    categoryId: 'gaming',
    images: [{ url: IMG.gaming, isThumbnail: true }],
    createdAt: '2025-02-22',
  },
  {
    id: 'p10',
    title: 'Amazon Echo Show 10 — Smart Display',
    slug: 'echo-show-10',
    description: 'Echo Show 10 with rotating display and Alexa built-in.',
    price: 149,
    originalPrice: 249,
    discount: 40,
    condition: 'Like New',
    city: 'Addis Ababa, Kirkos',
    status: 'ACTIVE',
    rating: 4.5,
    reviewCount: 27,
    stock: 6,
    tags: ['amazon', 'echo'],
    specs: { Display: '10.1" HD', Camera: '13MP' },
    sellerId: 'seller-2',
    categoryId: 'smarthome',
    images: [{ url: IMG.smarthome, isThumbnail: true }],
    createdAt: '2025-02-05',
  },
  {
    id: 'p11',
    title: 'iPad Pro 12.9" M2 — 256GB WiFi + Cellular',
    slug: 'ipad-pro-12-m2',
    description: 'iPad Pro with M2 chip, Apple Pencil, and Magic Keyboard.',
    price: 999,
    originalPrice: 1499,
    discount: 33,
    condition: 'Like New',
    city: 'Addis Ababa, Bole',
    status: 'ACTIVE',
    rating: 4.8,
    reviewCount: 14,
    stock: 2,
    tags: ['apple', 'ipad'],
    specs: { Chip: 'Apple M2', Display: '12.9" Liquid Retina XDR' },
    sellerId: 'seller-1',
    categoryId: 'tablets',
    images: [{ url: IMG.tablet, isThumbnail: true }],
    createdAt: '2025-03-08',
  },
];

export const mockReviews: MockReview[] = [
  { id: 'r1', productId: 'p5', rating: 5, comment: 'Absolutely love these headphones.', helpful: 12, createdAt: '2025-02-16', reviewer: { id: 'buyer-1', name: 'Alex Johnson' } },
  { id: 'r2', productId: 'p3', rating: 5, comment: 'MacBook arrived in perfect condition.', helpful: 18, createdAt: '2025-01-22', reviewer: { id: 'buyer-2', name: 'Emma Wilson' } },
  { id: 'r3', productId: 'p1', rating: 4, comment: 'Good deal overall and fast shipping.', helpful: 4, createdAt: '2025-03-02', reviewer: { id: 'buyer-3', name: 'David Chen' } },
];

export const mockOrders: MockOrder[] = [
  {
    id: 'ORD-001',
    buyerId: 'buyer-1',
    sellerId: 'seller-1',
    productId: 'p5',
    quantity: 1,
    subtotal: 249,
    totalAmount: 258.99,
    platformFee: 12.45,
    sellerAmount: 246.54,
    status: 'DELIVERED',
    shippingAddress: '123 Bole Road, Addis Ababa',
    paymentMethod: 'Visa •••• 4242',
    createdAt: '2025-02-15',
    updatedAt: '2025-02-22',
    trackingNumber: 'UPS1Z9999W99999999',
  },
  {
    id: 'ORD-002',
    buyerId: 'buyer-1',
    sellerId: 'seller-2',
    productId: 'p6',
    quantity: 1,
    subtotal: 179,
    totalAmount: 179,
    platformFee: 8.95,
    sellerAmount: 170.05,
    status: 'SHIPPED',
    shippingAddress: '123 Bole Road, Addis Ababa',
    paymentMethod: 'Mastercard •••• 8765',
    createdAt: '2025-03-01',
    updatedAt: '2025-03-04',
    trackingNumber: 'FEDEX123456789',
  },
  {
    id: 'ORD-004',
    buyerId: 'buyer-1',
    sellerId: 'seller-5',
    productId: 'p9',
    quantity: 1,
    subtotal: 449,
    totalAmount: 463.99,
    platformFee: 22.45,
    sellerAmount: 441.54,
    status: 'PROCESSING',
    shippingAddress: '123 Bole Road, Addis Ababa',
    paymentMethod: 'PayPal',
    createdAt: '2025-03-10',
    updatedAt: '2025-03-11',
  },
  {
    id: 'ORD-005',
    buyerId: 'buyer-2',
    sellerId: 'seller-1',
    productId: 'p1',
    quantity: 1,
    subtotal: 649,
    totalAmount: 649,
    platformFee: 32.45,
    sellerAmount: 616.55,
    status: 'DELIVERED',
    shippingAddress: '456 Oak Ave, Boston, MA 02101',
    paymentMethod: 'Visa •••• 1234',
    createdAt: '2025-02-20',
    updatedAt: '2025-02-28',
  },
  {
    id: 'ORD-006',
    buyerId: 'buyer-3',
    sellerId: 'seller-1',
    productId: 'p7',
    quantity: 1,
    subtotal: 319,
    totalAmount: 319,
    platformFee: 15.95,
    sellerAmount: 303.05,
    status: 'DISPUTED',
    shippingAddress: '789 Pine St, Seattle, WA 98101',
    paymentMethod: 'Visa •••• 5555',
    createdAt: '2025-02-10',
    updatedAt: '2025-02-25',
  },
  {
    id: 'ORD-007',
    buyerId: 'buyer-1',
    sellerId: 'seller-4',
    productId: 'p8',
    quantity: 1,
    subtotal: 1899,
    totalAmount: 1899,
    platformFee: 94.95,
    sellerAmount: 1804.05,
    status: 'PAID',
    shippingAddress: '123 Bole Road, Addis Ababa',
    paymentMethod: 'Visa •••• 4242',
    createdAt: '2025-03-14',
    updatedAt: '2025-03-14',
  },
];

export const mockDisputes: MockDispute[] = [
  {
    id: 'DIS-001',
    orderId: 'ORD-006',
    reason: 'Item not as described',
    description: 'The Apple Watch arrived with a cracked screen that was not shown in the listing photos.',
    status: 'UNDER_REVIEW',
    createdAt: '2025-02-25',
  },
  {
    id: 'DIS-002',
    orderId: 'ORD-003',
    reason: 'Item not received',
    description: 'Tracking shows delivered but I never received the package.',
    status: 'RESOLVED',
    resolutionNotes: 'Full refund issued to buyer after delivery failure investigation.',
    createdAt: '2025-01-28',
  },
  {
    id: 'DIS-003',
    orderId: 'ORD-005',
    reason: 'Defective item',
    description: 'Battery health was lower than advertised.',
    status: 'OPEN',
    createdAt: '2025-03-05',
  },
];

export const mockFavoriteIdsByUser: Record<string, string[]> = {
  'buyer-1': ['p1', 'p5', 'p8'],
};

export function findMockUserByEmail(email: string) {
  return mockUsers.find((user) => user.email.toLowerCase() === email.toLowerCase()) ?? null;
}

export function upsertMockUser(user: MockUser) {
  const index = mockUsers.findIndex((item) => item.id === user.id || item.email.toLowerCase() === user.email.toLowerCase());
  if (index >= 0) mockUsers[index] = user;
  else mockUsers.push(user);
  return user;
}
