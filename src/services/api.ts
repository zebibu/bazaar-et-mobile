// ─────────────────────────────────────────────────────────────────────────────
// Bazaar Mobile — API Client
// Same endpoints as the web app's api.ts, adapted for React Native:
//   • Uses expo-secure-store via tokenStore instead of sessionStorage
//   • Uses process.env.EXPO_PUBLIC_API_URL instead of import.meta.env
// ─────────────────────────────────────────────────────────────────────────────

import {
  activityStore,
  accountTypeStore,
  addressStore,
  sellerLocationStore,
  tokenStore,
} from "../utils/storage";
import type { ActivityEntry, SavedAddress } from "../features/account/types";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { supabase } from "../lib/supabase";
import { deliveryRecords } from "../../DATA/deliveryData";
import type {
  EthiopiaDeliveryMethod,
  EthiopiaZoneType,
  ShippingQuoteBreakdown,
} from "../features/delivery/types";
import {
  findMockUserByEmail,
  mockCategories,
  mockDisputes,
  mockFavoriteIdsByUser,
  mockOrders,
  mockProducts,
  mockReviews,
  mockUsers,
} from "../../DATA/mockData";
import { addresses } from "../features/account/mockAccountData";

const BASE = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:5000";
const FORCE_MOCK_DATA = process.env.EXPO_PUBLIC_USE_MOCK_DATA === "true";
const USE_SUPABASE =
  !FORCE_MOCK_DATA &&
  !!process.env.EXPO_PUBLIC_SUPABASE_URL &&
  !!process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const USE_MOCK_API =
  FORCE_MOCK_DATA || (!process.env.EXPO_PUBLIC_API_URL && !USE_SUPABASE);
const PRODUCT_IMAGES_BUCKET = "product-images";
const CHAT_MESSAGE_WINDOW_MS = 20_000;
const CHAT_MESSAGE_LIMIT = 5;
const CHAT_SPAM_CACHE = new Map<string, number[]>();
const CHAT_PHONE_RE = /(?:\+251|0)(?:9|7)\d{8}\b/;
const CHAT_EMAIL_RE = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;
const CHAT_URL_RE = /\b(?:https?:\/\/|www\.|wa\.me|t\.me|telegram\.me)\S*/i;
const CHAT_SCAM_PATTERNS = [
  "whatsapp",
  "telegram",
  "pay outside",
  "deposit first",
  "bank transfer only",
  "off-platform",
];
const CHAT_PROFANITY_PATTERNS = ["idiot", "stupid", "fool"];

WebBrowser.maybeCompleteAuthSession();

// ── Core response shape ────────────────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string | object;
  meta?: { total: number; page: number; limit: number; pages: number };
}

type OAuthProvider = "google" | "apple" | "facebook";
type OtpVerifyType = "sms" | "email" | "recovery";
type DeliveryCompanyNotificationPayload = {
  orderId: string;
  createdAt: string;
  paymentMethod?: string;
  totalAmount: number;
  subtotal: number;
  platformFee: number;
  buyer: { name?: string; email?: string; phone?: string };
  seller: { name?: string; shopName?: string; phone?: string };
  delivery: { address?: string; city?: string };
  items: Array<{
    productId: string;
    title: string;
    quantity: number;
    unitPrice: number;
    imageUrl?: string;
  }>;
};

export type MarketplaceAccountType = "personal" | "shop_owner";

// ── Token refresh queue ────────────────────────────────────────────────────────
let isRefreshing = false;
let refreshQueue: Array<(token: string | null) => void> = [];

function toUser(user: (typeof mockUsers)[number]): User {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatarUrl: user.avatarUrl,
    isVerified: user.isVerified,
    phone: user.phone,
    shopName: user.shopName,
    shopBio: user.shopBio,
    shopCity: user.shopCity,
    shopPhone: (user as any).shopPhone,
    shopRegion: (user as any).shopRegion,
    shopSubcity: (user as any).shopSubcity,
    shopArea: (user as any).shopArea,
    shopLandmark: (user as any).shopLandmark,
    shopStreet: (user as any).shopStreet,
    shopPostalCode: (user as any).shopPostalCode,
    shopLat: (user as any).shopLat,
    shopLng: (user as any).shopLng,
    ratingAverage: user.ratingAverage,
    totalSales: user.totalSales,
    verificationStatus: user.verificationStatus,
    isActive: user.isActive ?? true,
    createdAt: user.createdAt,
    accountType:
      (user as any).accountType ?? (user.shopName ? "shop_owner" : "personal"),
  };
}

function normalizeAppRole(role?: string): "CUSTOMER" | "ADMIN" {
  return role === "ADMIN" ? "ADMIN" : "CUSTOMER";
}

function getMockProductListItem(
  product: (typeof mockProducts)[number],
): ProductListItem {
  const seller = mockUsers.find((user) => user.id === product.sellerId);
  const category = mockCategories.find(
    (item) => item.id === product.categoryId,
  );
  return {
    id: product.id,
    title: product.title,
    slug: product.slug,
    price: product.price,
    originalPrice: product.originalPrice
      ? Number(product.originalPrice)
      : undefined,
    discount: Number(product.discount ?? 0),
    condition: product.condition,
    city: product.city,
    status: product.status,
    rating: Number(product.ratingAverage ?? 0),
    reviewCount: Number(product.reviewCount ?? 0),
    pickupLat: product.city === "Addis Ababa" ? 8.9806 : null,
    pickupLng: product.city === "Addis Ababa" ? 38.7578 : null,
    pickupAddress: product.city ? `${product.city} pickup area` : undefined,
    pickupSubcity: product.city === "Addis Ababa" ? "Bole" : undefined,
    weightKg: Number((product.specs as any)?.weight_kg ?? 1),
    fragile: Boolean((product.specs as any)?.fragile ?? false),
    deliveryAvailable: true,
    deliveryMethods: ["meet_up", "seller_delivers", "admin_rider_delivery"],
    images: product.images,
    seller: {
      id: seller?.id ?? product.sellerId,
      name: seller?.name ?? "Bazaar Seller",
      shopName: seller?.shopName,
      ratingAverage: seller?.ratingAverage ?? 0,
    },
    category: {
      id: category?.id ?? product.categoryId,
      name: category?.name ?? "Category",
    },
  };
}

function getMockProductDetail(id: string): ProductDetail | null {
  const product = mockProducts.find((item) => item.id === id);
  if (!product) return null;
  return {
    ...getMockProductListItem(product),
    description: product.description,
    stock: product.stock,
    tags: product.tags,
    specs: product.specs,
    reviews: mockReviews
      .filter((review) => review.productId === id)
      .map((review) => ({
        ...review,
      })),
  };
}

function getMockOrder(order: (typeof mockOrders)[number]): Order {
  const buyer = mockUsers.find((user) => user.id === order.buyerId);
  const seller = mockUsers.find((user) => user.id === order.sellerId);
  const productDetail = getMockProductDetail(order.productId);
  const dispute = mockDisputes.find((item) => item.orderId === order.id);
  const delivery = deliveryRecords.find((item) => item.orderId === order.id);
  return {
    id: order.id,
    status: order.status,
    totalAmount: order.totalAmount,
    subtotal: order.subtotal,
    platformFee: order.platformFee,
    sellerAmount: order.sellerAmount,
    createdAt: order.createdAt,
    buyer: {
      id: buyer?.id ?? order.buyerId,
      name: buyer?.name ?? "Buyer",
      email: buyer?.email ?? "buyer@bazaar.com",
    },
    seller: {
      id: seller?.id ?? order.sellerId,
      name: seller?.name ?? "Seller",
      shopName: seller?.shopName,
      email: seller?.email ?? "seller@bazaar.com",
    },
    items: productDetail
      ? [
          {
            id: `${order.id}-item-1`,
            productId: order.productId,
            quantity: order.quantity,
            unitPrice: order.subtotal / order.quantity,
            product: {
              ...productDetail,
            },
          },
        ]
      : [],
    payment: { status: order.status === "PENDING" ? "PENDING" : "PAID" },
    dispute: dispute
      ? {
          id: dispute.id,
          orderId: dispute.orderId,
          reason: dispute.reason,
          description: dispute.description,
          evidenceUrls: [],
          status: dispute.status,
          resolutionNotes: dispute.resolutionNotes,
          createdAt: dispute.createdAt,
        }
      : undefined,
    delivery: delivery
      ? {
          id: delivery.id,
          orderId: delivery.orderId,
          status: delivery.status,
          courier: delivery.courier ?? undefined,
          contactMethod: delivery.contactMethod ?? undefined,
          courierRef: delivery.courierRef || undefined,
          deliveryAddress: delivery.buyerAddress,
          deliveryCity: delivery.buyerCity,
          statusHistory: delivery.statusHistory.map((item) => ({
            status: item.status,
            note: item.note,
            createdAt: item.timestamp,
          })),
        }
      : undefined,
    escrow: { status: order.status === "DELIVERED" ? "RELEASED" : "HELD" },
    payout: {
      status: order.status === "DELIVERED" ? "READY" : "PENDING",
      netAmount: order.sellerAmount,
    },
  };
}

function appendDeliveryHistory(
  orderId: string,
  status: string,
  note?: string,
  extras?: {
    courier?: string;
    courierRef?: string;
    contactMethod?: "phone" | "whatsapp" | "email";
  },
) {
  const delivery = deliveryRecords.find((item) => item.orderId === orderId);
  if (!delivery) return null;
  delivery.status = status as any;
  delivery.updatedAt = new Date().toISOString();
  if (extras?.courier !== undefined)
    delivery.courier = (extras.courier || null) as any;
  if (extras?.courierRef !== undefined) delivery.courierRef = extras.courierRef;
  if (extras?.contactMethod !== undefined)
    delivery.contactMethod = extras.contactMethod;
  delivery.statusHistory.push({
    status: status as any,
    timestamp: new Date().toISOString(),
    note:
      note || `Status updated to ${status.replace(/_/g, " ").toLowerCase()}.`,
  });
  return delivery;
}

function ensureDeliveryRequest(orderId: string, note?: string) {
  const existing = deliveryRecords.find((item) => item.orderId === orderId);
  if (existing) return existing;

  const order = mockOrders.find((item) => item.id === orderId);
  if (!order) return null;
  const product = mockProducts.find((item) => item.id === order.productId);
  const buyer = mockUsers.find((item) => item.id === order.buyerId);
  const seller = mockUsers.find((item) => item.id === order.sellerId);
  const record = {
    id: `DEL-${String(deliveryRecords.length + 1).padStart(3, "0")}`,
    orderId: order.id,
    productTitle: product?.title ?? "Order Item",
    productImage: product?.images?.[0]?.url ?? "",
    buyerName: buyer?.name ?? "Buyer",
    buyerPhone: buyer?.phone ?? "",
    buyerAddress: order.shippingAddress ?? "Addis Ababa",
    buyerCity: order.shippingAddress ?? "Addis Ababa",
    sellerName: seller?.name ?? "Seller",
    sellerShop: seller?.shopName ?? seller?.name ?? "Bazaar Seller",
    sellerPhone: seller?.phone ?? "",
    sellerAddress: seller?.shopCity ?? "Addis Ababa",
    sellerCity: seller?.shopCity ?? "Addis Ababa",
    amount: order.totalAmount,
    weight: "N/A",
    notes: note ?? "Seller marked this order ready for delivery.",
    status: "PENDING_COURIER_REQUEST" as const,
    courier: null,
    contactMethod: null,
    courierRef: "",
    statusHistory: [
      {
        status: "PENDING_COURIER_REQUEST" as const,
        timestamp: new Date().toISOString(),
        note:
          note ??
          "Seller marked item ready. Admin needs to contact the delivery operator.",
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  deliveryRecords.unshift(record);
  return record;
}

async function getMockCurrentUser(): Promise<User | null> {
  const token = await tokenStore.getAccessToken();
  if (!token?.startsWith("mock:")) return null;
  const email = token.slice(5).toLowerCase();
  const user = findMockUserByEmail(email);
  if (!user) return null;
  const baseUser = await mergeAccountTypeIntoUser(toUser(user));
  const stored = await getStoredSellerLocationProfile(baseUser.id);
  return mergeSellerLocationIntoUser(baseUser, stored);
}

async function getCurrentMarketplaceUser(): Promise<User | null> {
  if (USE_SUPABASE) return getSupabaseCurrentUser();
  if (USE_MOCK_API) return getMockCurrentUser();
  return null;
}

const localChatThreads: ChatThread[] = [];
const localChatMessages: ChatMessage[] = [];

function getThreadMessages(threadId: string) {
  return localChatMessages
    .filter((item) => item.threadId === threadId)
    .sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));
}

function updateLocalThreadSnapshot(threadId: string) {
  const threadIndex = localChatThreads.findIndex(
    (item) => item.id === threadId,
  );
  if (threadIndex < 0) return null;
  const lastMessage = [...getThreadMessages(threadId)].reverse()[0];
  localChatThreads[threadIndex] = {
    ...localChatThreads[threadIndex],
    updatedAt: lastMessage?.createdAt ?? new Date().toISOString(),
    lastMessage,
  };
  return localChatThreads[threadIndex];
}

function normalizeChatMessage(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

function consumeChatRateLimit(userId: string) {
  const now = Date.now();
  const recent = (CHAT_SPAM_CACHE.get(userId) ?? []).filter(
    (item) => now - item < CHAT_MESSAGE_WINDOW_MS,
  );
  if (recent.length >= CHAT_MESSAGE_LIMIT) {
    return {
      allowed: false,
      message: "You are sending messages too quickly. Please wait a moment.",
    };
  }
  recent.push(now);
  CHAT_SPAM_CACHE.set(userId, recent);
  return { allowed: true as const };
}

function inspectOutgoingChatMessage(text: string) {
  const normalized = normalizeChatMessage(text);
  const lowered = normalized.toLowerCase();

  if (!normalized) {
    return { allowed: false, message: "Message cannot be empty." };
  }
  if (CHAT_PHONE_RE.test(normalized)) {
    return {
      allowed: false,
      message: "For your safety, phone numbers cannot be shared in chat.",
    };
  }
  if (CHAT_EMAIL_RE.test(normalized)) {
    return {
      allowed: false,
      message: "For your safety, email addresses cannot be shared in chat.",
    };
  }
  if (CHAT_URL_RE.test(normalized)) {
    return {
      allowed: false,
      message: "External links are not allowed in marketplace chat.",
    };
  }

  const isFlagged =
    CHAT_SCAM_PATTERNS.some((item) => lowered.includes(item)) ||
    CHAT_PROFANITY_PATTERNS.some((item) => lowered.includes(item));
  const flagReason = CHAT_SCAM_PATTERNS.find((item) => lowered.includes(item))
    ? "suspicious_phrase"
    : CHAT_PROFANITY_PATTERNS.find((item) => lowered.includes(item))
      ? "abusive_language"
      : undefined;

  return {
    allowed: true as const,
    normalized,
    sanitized: normalized,
    isFlagged,
    flagReason,
  };
}

async function getSupabaseBlockBetween(profileA: string, profileB: string) {
  const { data, error } = await supabase
    .from("chat_participant_blocks")
    .select("id, blocker_id, blocked_id")
    .or(
      `and(blocker_id.eq.${profileA},blocked_id.eq.${profileB}),and(blocker_id.eq.${profileB},blocked_id.eq.${profileA})`,
    )
    .limit(1)
    .maybeSingle();

  if (error) return { blocked: false, error: error.message };
  return { blocked: !!data, data };
}

async function getSupabaseChatThreadById(threadId: string) {
  const { data, error } = await supabase
    .from("chat_threads")
    .select(
      `
      id,
      product_id,
      order_id,
      buyer_id,
      seller_id,
      status,
      safety_flag_count,
      created_at,
      updated_at,
      buyer_last_read_at,
      seller_last_read_at,
      buyer:profiles!chat_threads_buyer_id_fkey(id, full_name, is_verified, avatar_url),
      seller:profiles!chat_threads_seller_id_fkey(id, full_name, is_verified, avatar_url),
      product:products(
        id,
        title,
        seller_id,
        status,
        city,
        product_images(image_url, is_thumbnail),
        seller:profiles!products_seller_id_fkey(
          id,
          full_name,
          is_verified,
          seller_profile:seller_profiles(shop_name, rating_average, verification_status)
        )
      ),
      chat_messages(
        id,
        thread_id,
        sender_id,
        message,
        sanitized_message,
        message_type,
        is_read,
        is_masked,
        is_flagged,
        flag_reason,
        offer_amount,
        offer_status,
        created_at,
        sender:profiles!chat_messages_sender_id_fkey(id, full_name)
      )
    `,
    )
    .eq("id", threadId)
    .order("created_at", { foreignTable: "chat_messages", ascending: false })
    .limit(1, { foreignTable: "chat_messages" })
    .maybeSingle();

  if (error) return { success: false as const, error: error.message };
  if (!data)
    return { success: false as const, error: "Conversation not found" };
  return { success: true as const, data: mapSupabaseChatThread(data) };
}

async function ensureLocalProductThread(productId: string) {
  const currentUser = await getCurrentMarketplaceUser();
  if (!currentUser)
    return { success: false, error: "Not authenticated" } as const;

  const productRes = await productsApi.get(productId);
  if (!productRes.success || !productRes.data)
    return { success: false, error: "Product not found" } as const;
  const product = productRes.data;

  if (product.seller.id === currentUser.id) {
    return {
      success: false,
      error: "You cannot start a chat with your own listing",
    } as const;
  }

  const threadId = `product-thread-${product.id}-${currentUser.id}-${product.seller.id}`;
  const existing = localChatThreads.find((item) => item.id === threadId);
  if (existing)
    return {
      success: true,
      data: updateLocalThreadSnapshot(existing.id) ?? existing,
    } as const;

  const now = new Date().toISOString();
  const thread: ChatThread = {
    id: threadId,
    orderId: undefined,
    productId: product.id,
    buyerId: currentUser.id,
    sellerId: product.seller.id,
    buyerName: currentUser.name,
    sellerName: product.seller.shopName ?? product.seller.name,
    productTitle: product.title,
    productImage:
      product.images?.find((item) => item.isThumbnail)?.url ??
      product.images?.[0]?.url,
    updatedAt: now,
    createdAt: now,
  };
  localChatThreads.unshift(thread);

  const intro: ChatMessage = {
    id: `msg-${Date.now()}-intro`,
    threadId,
    senderId: "system",
    senderName: "Bazaar",
    message: `Chat started about ${product.title}.`,
    isRead: true,
    createdAt: now,
    kind: "SYSTEM",
  };
  localChatMessages.push(intro);
  return {
    success: true,
    data: updateLocalThreadSnapshot(threadId) ?? thread,
  } as const;
}

function mockSuccess<T>(data: T): ApiResponse<T> {
  return { success: true, data };
}

async function getStoredSellerLocationProfile(
  sellerId: string,
): Promise<SellerLocationProfile | null> {
  return sellerLocationStore.getForUser<SellerLocationProfile>(sellerId);
}

async function getStoredAccountType(
  userId: string,
): Promise<MarketplaceAccountType | null> {
  const value = await accountTypeStore.getForUser(userId);
  return value === "shop_owner" || value === "personal" ? value : null;
}

function mergeSellerLocationIntoUser(
  user: User,
  location: SellerLocationProfile | null,
): User {
  if (!location) return user;
  return {
    ...user,
    shopName: location.shopName ?? user.shopName,
    shopCity: location.formattedAddress ?? location.city ?? user.shopCity,
    shopPhone: location.shopPhone ?? user.shopPhone,
    shopRegion: location.region ?? user.shopRegion,
    shopSubcity: location.subcity ?? user.shopSubcity,
    shopArea: location.area ?? user.shopArea,
    shopLandmark: location.landmark ?? user.shopLandmark,
    shopStreet: location.street ?? user.shopStreet,
    shopPostalCode: location.postalCode ?? user.shopPostalCode,
    shopLat: location.shopLat ?? user.shopLat,
    shopLng: location.shopLng ?? user.shopLng,
  };
}

async function mergeAccountTypeIntoUser(user: User): Promise<User> {
  const stored = await getStoredAccountType(user.id);
  if (stored) return { ...user, accountType: stored };
  if (user.accountType) return user;
  return { ...user, accountType: user.shopName ? "shop_owner" : "personal" };
}

function mapSupabaseProfile(profile: any, sellerProfile?: any): User {
  return {
    id: profile.id,
    name: profile.full_name,
    email: profile.email,
    role: normalizeAppRole(profile.role),
    avatarUrl: profile.avatar_url ?? undefined,
    isVerified: !!profile.is_verified,
    phone: profile.phone ?? undefined,
    shopName: sellerProfile?.shop_name ?? undefined,
    shopPhone: sellerProfile?.shop_phone ?? undefined,
    shopBio: sellerProfile?.shop_bio ?? undefined,
    shopRegion: sellerProfile?.shop_region ?? undefined,
    shopCity: sellerProfile?.shop_city ?? undefined,
    shopSubcity: sellerProfile?.shop_subcity ?? undefined,
    shopArea: sellerProfile?.shop_area ?? undefined,
    shopLandmark: sellerProfile?.shop_landmark ?? undefined,
    shopStreet: sellerProfile?.shop_street ?? undefined,
    shopPostalCode: sellerProfile?.shop_postal_code ?? undefined,
    shopLat:
      sellerProfile?.shop_lat != null
        ? Number(sellerProfile.shop_lat)
        : undefined,
    shopLng:
      sellerProfile?.shop_lng != null
        ? Number(sellerProfile.shop_lng)
        : undefined,
    ratingAverage: Number(sellerProfile?.rating_average ?? 0),
    totalSales: Number(sellerProfile?.total_sales ?? 0),
    verificationStatus: sellerProfile?.verification_status ?? undefined,
    isActive: !!profile.is_active,
    createdAt: profile.created_at,
    accountType: sellerProfile?.shop_name ? "shop_owner" : "personal",
  };
}

function mapSupabaseProduct(product: any): ProductListItem {
  const seller = product.seller ?? {};
  const sellerProfile = Array.isArray(seller.seller_profile)
    ? seller.seller_profile[0]
    : seller.seller_profile;
  const category = product.category ?? {};
  const images = Array.isArray(product.product_images)
    ? product.product_images.map((image: any) => ({
        url: image.image_url,
        isThumbnail: !!image.is_thumbnail,
      }))
    : [];

  return {
    id: product.id,
    title: product.title,
    slug: product.slug,
    price: Number(product.price),
    originalPrice: product.original_price
      ? Number(product.original_price)
      : undefined,
    discount: Number(product.discount ?? 0),
    condition: product.condition,
    city: product.city ?? undefined,
    status: product.status,
    rating: Number(product.rating_average ?? 0),
    reviewCount: Number(product.review_count ?? 0),
    pickupLat: product.pickup_lat != null ? Number(product.pickup_lat) : null,
    pickupLng: product.pickup_lng != null ? Number(product.pickup_lng) : null,
    pickupAddress: product.pickup_address ?? undefined,
    pickupSubcity: product.pickup_subcity ?? undefined,
    weightKg: product.weight_kg != null ? Number(product.weight_kg) : undefined,
    fragile: !!product.fragile,
    deliveryAvailable:
      product.delivery_available == null ? true : !!product.delivery_available,
    deliveryMethods: Array.isArray(product.delivery_methods)
      ? product.delivery_methods
      : ["meet_up", "seller_delivers", "admin_rider_delivery"],
    images,
    seller: {
      id: seller.id ?? product.seller_id,
      name: seller.full_name ?? "Seller",
      shopName: sellerProfile?.shop_name ?? undefined,
      ratingAverage: Number(sellerProfile?.rating_average ?? 0),
    },
    category: {
      id: category.id ?? product.category_id,
      name: category.name ?? "Category",
    },
  };
}

function mapSupabaseReview(review: any): ReviewItem {
  const reviewer = Array.isArray(review.reviewer)
    ? review.reviewer[0]
    : review.reviewer;
  return {
    id: review.id,
    productId: review.product_id,
    rating: Number(review.rating),
    comment: review.comment ?? undefined,
    helpful: Number(review.helpful ?? 0),
    createdAt: review.created_at,
    reviewer: {
      id: reviewer?.id ?? "",
      name: reviewer?.full_name ?? "Buyer",
      avatarUrl: reviewer?.avatar_url ?? undefined,
    },
  };
}

function mapSupabaseDispute(dispute: any): DisputeItem {
  return {
    id: dispute.id,
    orderId: dispute.order_id,
    reason: dispute.reason,
    description: dispute.description,
    evidenceUrls: [],
    status: dispute.status,
    resolutionNotes: dispute.resolution_notes ?? undefined,
    createdAt: dispute.created_at,
  };
}

function mapSupabaseDelivery(delivery: any): DeliveryItem {
  const order = Array.isArray(delivery.order)
    ? delivery.order[0]
    : delivery.order;
  const buyer = Array.isArray(order?.buyer) ? order.buyer[0] : order?.buyer;
  const seller = Array.isArray(order?.seller) ? order.seller[0] : order?.seller;
  const sellerProfile = Array.isArray(seller?.seller_profile)
    ? seller.seller_profile[0]
    : seller?.seller_profile;
  const orderItems = Array.isArray(order?.order_items) ? order.order_items : [];
  const firstOrderItem = orderItems[0];
  const product = Array.isArray(firstOrderItem?.product)
    ? firstOrderItem.product[0]
    : firstOrderItem?.product;

  return {
    id: delivery.id,
    orderId: delivery.order_id,
    productTitle: product?.title ?? undefined,
    productImage: undefined,
    status: delivery.status,
    buyerName: buyer?.full_name ?? undefined,
    buyerPhone: buyer?.phone ?? undefined,
    sellerName: seller?.full_name ?? undefined,
    sellerShop: sellerProfile?.shop_name ?? undefined,
    sellerPhone: seller?.phone ?? undefined,
    sellerAddress: sellerProfile?.shop_city ?? undefined,
    sellerCity: sellerProfile?.shop_city ?? undefined,
    notes: delivery.notes ?? undefined,
    courier: delivery.courier ?? undefined,
    contactMethod: delivery.contact_method ?? undefined,
    courierRef: delivery.courier_ref ?? undefined,
    deliveryAddress: delivery.buyer_address ?? undefined,
    deliveryCity: delivery.buyer_city ?? undefined,
    eta: delivery.eta ?? order?.delivery_eta ?? undefined,
    zoneType: delivery.zone_type ?? order?.zone_type ?? undefined,
    assignedRiderId:
      delivery.assigned_rider_id ?? order?.assigned_rider_id ?? null,
    trackingCode: order?.tracking_code ?? undefined,
    statusHistory: Array.isArray(delivery.delivery_status_history)
      ? delivery.delivery_status_history
          .slice()
          .sort(
            (a: any, b: any) =>
              new Date(a.created_at).getTime() -
              new Date(b.created_at).getTime(),
          )
          .map((item: any) => ({
            status: item.status,
            note: item.note ?? undefined,
            createdAt: item.created_at,
          }))
      : [],
  };
}

function getDerivedDeliveryStatus(orderStatus?: string): string {
  switch (orderStatus) {
    case "DELIVERED":
      return "DELIVERED";
    case "SHIPPED":
      return "IN_TRANSIT";
    default:
      return "PENDING_COURIER_REQUEST";
  }
}

function getDerivedDeliveryNote(orderStatus?: string): string {
  switch (orderStatus) {
    case "DELIVERED":
      return "Order was marked delivered before a delivery record was created.";
    case "SHIPPED":
      return "Order is already in transit.";
    case "READY_FOR_DELIVERY":
      return "Seller marked this order ready for delivery.";
    default:
      return "Order is available in delivery management.";
  }
}

function getOrderStatusForDeliveryStatus(
  deliveryStatus?: string,
): string | null {
  switch (deliveryStatus) {
    case "PENDING_COURIER_REQUEST":
      return "READY_FOR_DELIVERY";
    case "COURIER_ASSIGNED":
    case "PICKED_UP":
    case "IN_TRANSIT":
      return "SHIPPED";
    case "DELIVERED":
    case "BUYER_CONFIRMED":
    case "PAYMENT_RELEASED":
      return "DELIVERED";
    default:
      return null;
  }
}

function mapSupabaseOrderToDeliveryItem(order: any): DeliveryItem {
  const buyer = Array.isArray(order?.buyer) ? order.buyer[0] : order?.buyer;
  const seller = Array.isArray(order?.seller) ? order.seller[0] : order?.seller;
  const sellerProfile = Array.isArray(seller?.seller_profile)
    ? seller.seller_profile[0]
    : seller?.seller_profile;
  const orderItems = Array.isArray(order?.order_items) ? order.order_items : [];
  const firstOrderItem = orderItems[0];
  const product = Array.isArray(firstOrderItem?.product)
    ? firstOrderItem.product[0]
    : firstOrderItem?.product;
  const existingDelivery = Array.isArray(order?.deliveries)
    ? order.deliveries[0]
    : order?.deliveries;

  if (existingDelivery) {
    return mapSupabaseDelivery({
      ...existingDelivery,
      order,
    });
  }

  const derivedStatus = getDerivedDeliveryStatus(order?.status);
  return {
    id: `order-${order.id}`,
    orderId: order.id,
    productTitle: product?.title ?? undefined,
    productImage: undefined,
    status: derivedStatus,
    buyerName: buyer?.full_name ?? undefined,
    buyerPhone: buyer?.phone ?? undefined,
    sellerName: seller?.full_name ?? undefined,
    sellerShop: sellerProfile?.shop_name ?? undefined,
    sellerPhone: seller?.phone ?? undefined,
    sellerAddress: sellerProfile?.shop_city ?? undefined,
    sellerCity: sellerProfile?.shop_city ?? undefined,
    notes: getDerivedDeliveryNote(order?.status),
    courier: undefined,
    contactMethod: undefined,
    courierRef: undefined,
    deliveryAddress: order?.shipping_address ?? undefined,
    deliveryCity: order?.shipping_city ?? undefined,
    statusHistory: [
      {
        status: derivedStatus,
        note: getDerivedDeliveryNote(order?.status),
        createdAt: order?.created_at ?? new Date().toISOString(),
      },
    ],
  };
}

function getMockOrderAsDeliveryItem(
  order: (typeof mockOrders)[number],
): DeliveryItem {
  const buyer = mockUsers.find((user) => user.id === order.buyerId);
  const seller = mockUsers.find((user) => user.id === order.sellerId);
  const product = mockProducts.find((item) => item.id === order.productId);
  const existingDelivery = deliveryRecords.find(
    (item) => item.orderId === order.id,
  );

  if (existingDelivery) {
    return {
      id: existingDelivery.id,
      orderId: existingDelivery.orderId,
      productTitle: existingDelivery.productTitle,
      productImage: existingDelivery.productImage,
      buyerName: existingDelivery.buyerName,
      buyerPhone: existingDelivery.buyerPhone,
      status: existingDelivery.status,
      sellerName: existingDelivery.sellerName,
      sellerShop: existingDelivery.sellerShop,
      sellerPhone: existingDelivery.sellerPhone,
      courier: existingDelivery.courier ?? undefined,
      contactMethod: existingDelivery.contactMethod ?? undefined,
      courierRef: existingDelivery.courierRef || undefined,
      deliveryAddress: existingDelivery.buyerAddress,
      deliveryCity: existingDelivery.buyerCity,
      sellerAddress: existingDelivery.sellerAddress,
      sellerCity: existingDelivery.sellerCity,
      notes: existingDelivery.notes,
      statusHistory: existingDelivery.statusHistory.map((history) => ({
        status: history.status,
        note: history.note,
        createdAt: history.timestamp,
      })),
    };
  }

  const derivedStatus = getDerivedDeliveryStatus(order.status);
  return {
    id: `order-${order.id}`,
    orderId: order.id,
    productTitle: product?.title ?? "Order item",
    productImage: product?.images?.[0]?.url,
    buyerName: buyer?.name ?? "Buyer",
    buyerPhone: buyer?.phone ?? undefined,
    status: derivedStatus,
    sellerName: seller?.name ?? "Seller",
    sellerShop: seller?.shopName ?? seller?.name ?? "Bazaar Seller",
    sellerPhone: seller?.phone ?? undefined,
    sellerAddress: seller?.shopCity ?? undefined,
    sellerCity: seller?.shopCity ?? undefined,
    notes: getDerivedDeliveryNote(order.status),
    courier: undefined,
    contactMethod: undefined,
    courierRef: undefined,
    deliveryAddress: order.shippingAddress ?? undefined,
    deliveryCity: order.shippingAddress ?? undefined,
    statusHistory: [
      {
        status: derivedStatus,
        note: getDerivedDeliveryNote(order.status),
        createdAt: order.createdAt,
      },
    ],
  };
}

function mapSupabaseOrder(order: any): Order {
  const buyer = Array.isArray(order.buyer) ? order.buyer[0] : order.buyer;
  const seller = Array.isArray(order.seller) ? order.seller[0] : order.seller;
  const sellerProfile = Array.isArray(seller?.seller_profile)
    ? seller.seller_profile[0]
    : seller?.seller_profile;
  const delivery = Array.isArray(order.deliveries)
    ? order.deliveries[0]
    : order.deliveries;
  const dispute = Array.isArray(order.disputes)
    ? order.disputes[0]
    : order.disputes;
  const payment = Array.isArray(order.payments)
    ? order.payments[0]
    : order.payments;
  const escrow = Array.isArray(order.escrow_transactions)
    ? order.escrow_transactions[0]
    : order.escrow_transactions;

  return {
    id: order.id,
    status: order.status,
    totalAmount: Number(order.total_amount),
    subtotal: Number(order.subtotal),
    platformFee: Number(order.platform_fee ?? 0),
    sellerAmount: Number(order.seller_amount ?? 0),
    createdAt: order.created_at,
    deliveryMethod: order.delivery_method ?? undefined,
    buyerLat: order.buyer_lat != null ? Number(order.buyer_lat) : null,
    buyerLng: order.buyer_lng != null ? Number(order.buyer_lng) : null,
    zoneType: order.zone_type ?? undefined,
    deliveryEta: order.delivery_eta ?? undefined,
    deliveryFee:
      order.delivery_fee != null ? Number(order.delivery_fee) : undefined,
    weightFee: order.weight_fee != null ? Number(order.weight_fee) : undefined,
    fragileFee:
      order.fragile_fee != null ? Number(order.fragile_fee) : undefined,
    deliveryBreakdown:
      order.delivery_breakdown && typeof order.delivery_breakdown === "object"
        ? order.delivery_breakdown
        : undefined,
    assignedRiderId: order.assigned_rider_id ?? null,
    trackingCode: order.tracking_code ?? null,
    buyer: {
      id: buyer?.id ?? order.buyer_id,
      name: buyer?.full_name ?? "Buyer",
      email: buyer?.email ?? "buyer@bazaar.com",
    },
    seller: {
      id: seller?.id ?? order.seller_id,
      name: seller?.full_name ?? "Seller",
      shopName: sellerProfile?.shop_name ?? undefined,
      email: seller?.email ?? "seller@bazaar.com",
    },
    items: Array.isArray(order.order_items)
      ? order.order_items.map((item: any) => {
          const product = Array.isArray(item.product)
            ? item.product[0]
            : item.product;
          return {
            id: item.id,
            productId: item.product_id,
            quantity: Number(item.quantity),
            unitPrice: Number(item.unit_price),
            product: {
              ...mapSupabaseProduct(product),
              description: product.description ?? "",
            },
          };
        })
      : [],
    payment: payment
      ? {
          status: payment.status,
          paidAt: payment.created_at,
        }
      : undefined,
    delivery: delivery
      ? mapSupabaseDelivery({
          ...delivery,
          order: {
            ...order,
            buyer,
            seller: { ...seller, seller_profile: sellerProfile },
          },
        })
      : undefined,
    dispute: dispute ? mapSupabaseDispute(dispute) : undefined,
    escrow: escrow ? { status: escrow.status } : undefined,
    payout: escrow
      ? {
          status: escrow.status,
          netAmount: Number(escrow.seller_payout ?? order.seller_amount ?? 0),
        }
      : undefined,
  };
}

function mapSupabaseChatMessage(message: any): ChatMessage {
  const sender = Array.isArray(message.sender)
    ? message.sender[0]
    : message.sender;
  return {
    id: message.id,
    threadId: message.thread_id,
    senderId: message.sender_id,
    senderName: sender?.full_name ?? undefined,
    message: message.sanitized_message ?? message.message,
    isRead: !!message.is_read,
    createdAt: message.created_at,
    kind: message.message_type ?? "TEXT",
    isFlagged: !!message.is_flagged,
    flagReason: message.flag_reason ?? undefined,
    isMasked: !!message.is_masked,
    offer:
      message.offer_amount != null
        ? {
            amount: Number(message.offer_amount),
            status: message.offer_status ?? "PENDING",
          }
        : undefined,
  };
}

function mapSupabaseChatThread(thread: any): ChatThread {
  const buyer = Array.isArray(thread.buyer) ? thread.buyer[0] : thread.buyer;
  const seller = Array.isArray(thread.seller)
    ? thread.seller[0]
    : thread.seller;
  const order = Array.isArray(thread.order) ? thread.order[0] : thread.order;
  const product = Array.isArray(thread.product)
    ? thread.product[0]
    : thread.product;
  const productImages = Array.isArray(product?.product_images)
    ? product.product_images
    : [];
  const sellerProfile = Array.isArray(product?.seller?.seller_profile)
    ? product.seller.seller_profile[0]
    : product?.seller?.seller_profile;
  const messages = Array.isArray(thread.chat_messages)
    ? thread.chat_messages
    : [];
  const lastMessage =
    messages.length > 0 ? mapSupabaseChatMessage(messages[0]) : undefined;

  return {
    id: thread.id,
    orderId: thread.order_id,
    productId: thread.product_id ?? product?.id ?? undefined,
    buyerId: thread.buyer_id,
    sellerId: thread.seller_id,
    buyerName: buyer?.full_name ?? undefined,
    sellerName: seller?.full_name ?? undefined,
    productTitle: product?.title ?? undefined,
    productImage:
      productImages.find((item: any) => item.is_thumbnail)?.image_url ??
      productImages[0]?.image_url,
    status: thread.status ?? "ACTIVE",
    safetyFlagCount: Number(thread.safety_flag_count ?? 0),
    sellerVerified: !!product?.seller?.is_verified,
    sellerRating: Number(sellerProfile?.rating_average ?? 0),
    updatedAt: thread.updated_at,
    createdAt: thread.created_at,
    lastMessage,
  };
}

async function getSupabaseCurrentUser(): Promise<User | null> {
  const { data: authData } = await supabase.auth.getUser();
  const authUser = authData.user;
  if (!authUser) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select(
      `
      id,
      full_name,
      email,
      role,
      phone,
      avatar_url,
      is_verified,
      is_active,
      created_at,
      seller_profile:seller_profiles(
        shop_name,
        shop_phone,
        shop_bio,
        shop_region,
        shop_city,
        shop_subcity,
        shop_area,
        shop_landmark,
        shop_street,
        shop_postal_code,
        shop_lat,
        shop_lng,
        rating_average,
        total_sales,
        verification_status
      )
    `,
    )
    .eq("auth_user_id", authUser.id)
    .maybeSingle();

  if (!profile) return null;
  const sellerProfile = Array.isArray(profile.seller_profile)
    ? profile.seller_profile[0]
    : profile.seller_profile;
  const baseUser = await mergeAccountTypeIntoUser(
    mapSupabaseProfile(profile, sellerProfile),
  );
  const stored = await getStoredSellerLocationProfile(baseUser.id);
  return mergeSellerLocationIntoUser(baseUser, stored);
}

async function getSupabaseCurrentProfileId(): Promise<string | null> {
  const { data: authData } = await supabase.auth.getUser();
  const authUser = authData.user;
  if (!authUser) return null;
  const { data } = await supabase
    .from("profiles")
    .select("id")
    .eq("auth_user_id", authUser.id)
    .maybeSingle();
  return data?.id ?? null;
}

function getMimeTypeFromUri(uri: string): string {
  const normalized = uri.toLowerCase();
  if (normalized.endsWith(".png")) return "image/png";
  if (normalized.endsWith(".webp")) return "image/webp";
  if (normalized.endsWith(".heic")) return "image/heic";
  return "image/jpeg";
}

async function uploadSupabaseProductImages(
  imageUris: string[],
): Promise<string[]> {
  const remoteUrls = imageUris.filter((item) => /^https?:\/\//i.test(item));
  const localUris = imageUris.filter((item) => !/^https?:\/\//i.test(item));
  if (localUris.length === 0) return remoteUrls;

  const { data: authData } = await supabase.auth.getUser();
  const authUser = authData.user;
  if (!authUser)
    throw new Error("You must be signed in to upload product images.");

  const uploadedUrls: string[] = [];
  for (let index = 0; index < localUris.length; index += 1) {
    const uri = localUris[index];
    const response = await fetch(uri);
    const arrayBuffer = await response.arrayBuffer();
    const extension = getMimeTypeFromUri(uri).split("/")[1] ?? "jpg";
    const path = `${authUser.id}/${Date.now()}-${index}.${extension}`;
    const { error } = await supabase.storage
      .from(PRODUCT_IMAGES_BUCKET)
      .upload(path, arrayBuffer, {
        contentType: getMimeTypeFromUri(uri),
        upsert: false,
      });

    if (error) throw new Error(error.message);

    const { data } = supabase.storage
      .from(PRODUCT_IMAGES_BUCKET)
      .getPublicUrl(path);

    uploadedUrls.push(data.publicUrl);
  }

  return [...remoteUrls, ...uploadedUrls];
}

async function uploadSupabaseProfileImage(imageUri: string): Promise<string> {
  if (/^https?:\/\//i.test(imageUri)) return imageUri;

  const { data: authData } = await supabase.auth.getUser();
  const authUser = authData.user;
  if (!authUser)
    throw new Error("You must be signed in to upload a profile image.");

  const response = await fetch(imageUri);
  const arrayBuffer = await response.arrayBuffer();
  const extension = getMimeTypeFromUri(imageUri).split("/")[1] ?? "jpg";
  const path = `${authUser.id}/profile/avatar-${Date.now()}.${extension}`;

  const { error } = await supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .upload(path, arrayBuffer, {
      contentType: getMimeTypeFromUri(imageUri),
      upsert: true,
    });

  if (error) throw new Error(error.message);

  const { data } = supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .getPublicUrl(path);

  return data.publicUrl;
}

async function signInWithSupabaseOAuth(
  provider: OAuthProvider,
): Promise<
  ApiResponse<{ user: User; accessToken: string; refreshToken: string }>
> {
  const redirectTo = Linking.createURL("/(auth)/login");
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo,
      skipBrowserRedirect: true,
    },
  });

  if (error) return { success: false, error: error.message };
  if (!data?.url)
    return { success: false, error: "Could not start social login" };

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== "success" || !result.url) {
    return {
      success: false,
      error:
        result.type === "cancel"
          ? "Social login cancelled"
          : "Social login failed",
    };
  }

  const parsed = Linking.parse(result.url);
  const queryParams = parsed.queryParams ?? {};
  const fragment = result.url.includes("#") ? result.url.split("#")[1] : "";
  const hashParams = new URLSearchParams(fragment);

  const accessToken = String(
    queryParams.access_token ?? hashParams.get("access_token") ?? "",
  );
  const refreshToken = String(
    queryParams.refresh_token ?? hashParams.get("refresh_token") ?? "",
  );

  if (!accessToken || !refreshToken) {
    return {
      success: false,
      error:
        "Supabase did not return a session. Check the OAuth provider setup and redirect URL.",
    };
  }

  const { error: sessionError } = await supabase.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken,
  });
  if (sessionError) return { success: false, error: sessionError.message };

  const user = await getSupabaseCurrentUser();
  return user
    ? {
        success: true,
        data: {
          user,
          accessToken,
          refreshToken,
        },
      }
    : { success: false, error: "Profile not found for this account" };
}

async function notifyDeliveryCompany(
  payload: DeliveryCompanyNotificationPayload,
): Promise<void> {
  if (!USE_SUPABASE) return;
  try {
    const { error } = await supabase.functions.invoke(
      "notify-delivery-company",
      {
        body: payload,
      },
    );
    if (error) {
      console.warn("[delivery notification] function error", error.message);
    }
  } catch (error) {
    console.warn("[delivery notification] invoke failed", error);
  }
}

async function tryRefresh(): Promise<string | null> {
  if (isRefreshing) return new Promise((resolve) => refreshQueue.push(resolve));
  isRefreshing = true;
  try {
    const rt = await tokenStore.getRefreshToken();
    if (!rt) {
      await tokenStore.clearTokens();
      return null;
    }
    const res = await fetch(`${BASE}/api/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: rt }),
    });
    if (!res.ok) {
      await tokenStore.clearTokens();
      refreshQueue.forEach((r) => r(null));
      return null;
    }
    const json = await res.json();
    const newAt = json.data?.accessToken;
    if (newAt) await tokenStore.saveTokens(newAt, rt);
    refreshQueue.forEach((r) => r(newAt ?? null));
    return newAt ?? null;
  } finally {
    isRefreshing = false;
    refreshQueue = [];
  }
}

// ── Core fetch wrapper ─────────────────────────────────────────────────────────
export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {},
  retry = true,
): Promise<ApiResponse<T>> {
  const token = await tokenStore.getAccessToken();
  const method = options.method ?? "GET";
  const url = `${BASE}${path}`;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) ?? {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  try {
    const res = await fetch(url, { ...options, headers });

    if (res.status === 401 && retry) {
      const newToken = await tryRefresh();
      if (newToken) return apiFetch<T>(path, options, false);
      await tokenStore.clearTokens();
      return { success: false, error: "Session expired. Please log in again." };
    }

    if (res.status === 204) return { success: true };

    const json = await res
      .json()
      .catch(() => ({ success: false, error: "Invalid response" }));
    return json as ApiResponse<T>;
  } catch (err: any) {
    return {
      success: false,
      error: err?.message ?? "Network error. Check your connection.",
    };
  }
}

// ── Convenience methods ────────────────────────────────────────────────────────
export const api = {
  get: <T>(path: string) => apiFetch<T>(path, { method: "GET" }),
  post: <T>(path: string, body: unknown) =>
    apiFetch<T>(path, { method: "POST", body: JSON.stringify(body) }),
  patch: <T>(path: string, body: unknown) =>
    apiFetch<T>(path, { method: "PATCH", body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) =>
    apiFetch<T>(path, { method: "PUT", body: JSON.stringify(body) }),
  delete: <T>(path: string, body?: unknown) =>
    apiFetch<T>(path, {
      method: "DELETE",
      body: body ? JSON.stringify(body) : undefined,
    }),
};

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  register: async (data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }) => {
    if (USE_SUPABASE) {
      const { data: authData, error: signUpError } = await supabase.auth.signUp(
        {
          email: data.email,
          password: data.password,
          options: {
            data: {
              full_name: data.name,
              phone: data.phone ?? null,
            },
          },
        },
      );
      if (signUpError) return { success: false, error: signUpError.message };
      if (!authData.user)
        return { success: false, error: "Could not create account" };

      const session = authData.session;
      if (!session) {
        return {
          success: false,
          error:
            "Account created. Confirm the email address first, or disable email confirmation in Supabase Auth for testing.",
        };
      }

      let user = await getSupabaseCurrentUser();
      if (!user && authData.user) {
        // Check if profile already exists for this auth_user_id
        const { data: existingProfile } = await supabase
          .from("profiles")
          .select("id")
          .eq("auth_user_id", authData.user.id)
          .maybeSingle();
        if (!existingProfile) {
          const { error: profileError } = await supabase
            .from("profiles")
            .insert([
              {
                auth_user_id: authData.user.id,
                full_name: data.name,
                email: data.email,
                phone: data.phone,
                account_type: "personal",
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              },
            ]);
          if (profileError)
            return { success: false, error: profileError.message };
        }
        user = await getSupabaseCurrentUser();
      }
      return {
        success: true,
        data: {
          user,
          accessToken: session?.access_token ?? "",
          refreshToken: session?.refresh_token ?? "",
        },
      };
    }
    return api.post<{ user: User; accessToken: string; refreshToken: string }>(
      "/api/auth/register",
      data,
    );
  },
  login: async (email: string, password: string) => {
    if (USE_SUPABASE) {
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) return { success: false, error: error.message };
      let user = await getSupabaseCurrentUser();
      if (!user && authData.user) {
        // Check if profile already exists for this auth_user_id
        const { data: existingProfile } = await supabase
          .from("profiles")
          .select("id")
          .eq("auth_user_id", authData.user.id)
          .maybeSingle();
        if (!existingProfile) {
          const { error: profileError } = await supabase
            .from("profiles")
            .insert([
              {
                auth_user_id: authData.user.id,
                full_name:
                  authData.user.user_metadata?.full_name || authData.user.email,
                email: authData.user.email,
                phone: authData.user.user_metadata?.phone || null,
                account_type: "personal",
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              },
            ]);
          if (profileError)
            return { success: false, error: profileError.message };
        }
        user = await getSupabaseCurrentUser();
      }
      if (!user)
        return { success: false, error: "Profile not found for this account" };
      return {
        success: true,
        data: {
          user,
          accessToken: authData.session?.access_token ?? "",
          refreshToken: authData.session?.refresh_token ?? "",
        },
      };
    }
    return api.post<{ user: User; accessToken: string; refreshToken: string }>(
      "/api/auth/login",
      { email, password },
    );
  },
  me: async () => {
    if (USE_SUPABASE) {
      const user = await getSupabaseCurrentUser();
      return user
        ? { success: true, data: user }
        : { success: false, error: "Not authenticated" };
    }
    return api.get<User>("/api/auth/me");
  },
  logout: async (refreshToken: string) => {
    if (USE_SUPABASE) {
      const { error } = await supabase.auth.signOut();
      return error
        ? { success: false, error: error.message }
        : { success: true };
    }
    return api.post("/api/auth/logout", { refreshToken });
  },
  refresh: async (refreshToken: string) => {
    if (USE_SUPABASE) {
      const { data, error } = await supabase.auth.refreshSession();
      if (error) return { success: false, error: error.message };
      return {
        success: true,
        data: { accessToken: data.session?.access_token ?? "" },
      };
    }
    return api.post<{ accessToken: string }>("/api/auth/refresh", {
      refreshToken,
    });
  },
  socialLogin: async (provider: OAuthProvider) => {
    if (USE_SUPABASE) return signInWithSupabaseOAuth(provider);
    return {
      success: false,
      error: "Social login is only configured for Supabase mode.",
    };
  },
  sendPhoneOtp: async (phone: string, shouldCreateUser = false) => {
    if (USE_SUPABASE) {
      const { error } = await supabase.auth.signInWithOtp({
        phone,
        options: {
          shouldCreateUser,
        },
      });
      return error
        ? { success: false, error: error.message }
        : { success: true };
    }
    return {
      success: false,
      error: "Phone OTP is only configured for Supabase mode.",
    };
  },
  verifyOtp: async ({
    phone,
    email,
    token,
    type,
  }: {
    phone?: string;
    email?: string;
    token: string;
    type: OtpVerifyType;
  }) => {
    if (USE_SUPABASE) {
      if (!token || !type) {
        return { success: false, error: "Missing OTP token or type." };
      }
      const otpPayload: Record<string, string> = { token, type };
      if (phone) otpPayload.phone = phone;
      if (email) otpPayload.email = email;
      const { data, error } = await supabase.auth.verifyOtp(otpPayload);
      if (error) return { success: false, error: error.message };
      if (!data.session) {
        return {
          success: false,
          error:
            "OTP verified, but no session returned. The token may be expired or invalid.",
        };
      }
      const user = await getSupabaseCurrentUser();
      return {
        success: true,
        data: {
          user,
          accessToken: data.session.access_token ?? "",
          refreshToken: data.session.refresh_token ?? "",
        },
      };
    }
    return {
      success: false,
      error: "OTP verification is only configured for Supabase mode.",
    };
  },
  resetPassword: async (email: string) => {
    if (USE_SUPABASE) {
      const redirectTo = Linking.createURL("/(auth)/login");
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo,
      });
      return error
        ? { success: false, error: error.message }
        : { success: true };
    }
    return api.post("/api/auth/forgot-password", { email });
  },
  updatePassword: async (password: string) => {
    if (USE_SUPABASE) {
      const { data, error } = await supabase.auth.updateUser({ password });
      if (error) return { success: false, error: error.message };
      const user = data.user ? await getSupabaseCurrentUser() : null;
      return { success: true, data: { user } };
    }
    return {
      success: false,
      error: "Password update is only configured for Supabase mode.",
    };
  },
};

// ── Products ──────────────────────────────────────────────────────────────────
export const productsApi = {
  list: async (params?: Record<string, string | number>) => {
    if (USE_SUPABASE) {
      let query = supabase.from("products").select(`
          id,
          seller_id,
          category_id,
          title,
          slug,
          price,
          original_price,
          discount,
          condition,
          city,
          pickup_lat,
          pickup_lng,
          pickup_address,
          pickup_subcity,
          weight_kg,
          fragile,
          delivery_available,
          delivery_methods,
          status,
          rating_average,
          review_count,
          created_at,
          seller:profiles!products_seller_id_fkey(
            id,
            full_name,
            seller_profile:seller_profiles(
              shop_name,
              rating_average
            )
          ),
          category:categories!products_category_id_fkey(
            id,
            name
          ),
          product_images(
            image_url,
            is_thumbnail
          )
        `);

      if (params?.status) query = query.eq("status", params.status);
      if (params?.sellerId) query = query.eq("seller_id", params.sellerId);
      if (params?.search) {
        const search = String(params.search).trim();
        if (search) {
          const escaped = search.replace(/[%_,]/g, (char) => `\\${char}`);
          query = query.or(
            [
              `title.ilike.%${escaped}%`,
              `description.ilike.%${escaped}%`,
              `city.ilike.%${escaped}%`,
              `pickup_subcity.ilike.%${escaped}%`,
              `pickup_address.ilike.%${escaped}%`,
            ].join(","),
          );
        }
      }
      if (params?.sort === "price_asc")
        query = query.order("price", { ascending: true });
      else if (params?.sort === "price_desc")
        query = query.order("price", { ascending: false });
      else if (params?.sort === "rating")
        query = query.order("rating_average", { ascending: false });
      else query = query.order("created_at", { ascending: false });

      const page = Number(params?.page ?? 1);
      const limit = Number(params?.limit ?? 20);
      const from = (page - 1) * limit;
      const to = from + limit - 1;
      query = query.range(from, to);

      const { data, error } = await query;
      if (error) return { success: false, error: error.message };
      return mockSuccess((data ?? []).map(mapSupabaseProduct));
    }
    if (USE_MOCK_API) {
      let items = [...mockProducts];
      if (params?.status)
        items = items.filter((item) => item.status === params.status);
      if (params?.sellerId)
        items = items.filter((item) => item.sellerId === params.sellerId);
      if (params?.search) {
        const q = String(params.search).trim().toLowerCase();
        if (q) {
          items = items.filter(
            (item) =>
              item.title.toLowerCase().includes(q) ||
              item.description.toLowerCase().includes(q) ||
              String(item.city ?? "")
                .toLowerCase()
                .includes(q) ||
              String((item as any).pickupSubcity ?? "")
                .toLowerCase()
                .includes(q) ||
              String((item as any).pickupAddress ?? "")
                .toLowerCase()
                .includes(q),
          );
        }
      }
      if (params?.sort === "price_asc") items.sort((a, b) => a.price - b.price);
      else if (params?.sort === "price_desc")
        items.sort((a, b) => b.price - a.price);
      else if (params?.sort === "rating")
        items.sort((a, b) => b.rating - a.rating);
      else
        items.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
      const page = Number(params?.page ?? 1);
      const limit = Number(params?.limit ?? items.length);
      const start = (page - 1) * limit;
      return mockSuccess(
        items.slice(start, start + limit).map(getMockProductListItem),
      );
    }
    const qs = params
      ? "?" + new URLSearchParams(params as any).toString()
      : "";
    return api.get<ProductListItem[]>(`/api/products${qs}`);
  },
  get: async (id: string) => {
    if (USE_SUPABASE) {
      const { data: product, error } = await supabase
        .from("products")
        .select(
          `
          id,
          seller_id,
          category_id,
          title,
          slug,
          description,
          price,
          original_price,
          discount,
          condition,
          city,
          pickup_lat,
          pickup_lng,
          pickup_address,
          pickup_subcity,
          weight_kg,
          fragile,
          delivery_available,
          delivery_methods,
          status,
          stock,
          rating_average,
          review_count,
          specs,
          seller:profiles!products_seller_id_fkey(
            id,
            full_name,
            seller_profile:seller_profiles(shop_name, rating_average)
          ),
          category:categories!products_category_id_fkey(id, name)
          product_images(
            image_url,
            is_thumbnail
          ),
          product_tags(
            tag
          )
        `,
        )
        .eq("id", id)
        .maybeSingle();

      if (error) return { success: false, error: error.message };
      if (!product) return { success: false, error: "Product not found" };

      const { data: reviews, error: reviewsError } = await supabase
        .from("reviews")
        .select(
          `
          id,
          product_id,
          rating,
          comment,
          helpful,
          created_at,
          reviewer:profiles!reviews_user_id_fkey(
            id,
            full_name,
            avatar_url
          )
        `,
        )
        .eq("product_id", id)
        .order("created_at", { ascending: false });

      if (reviewsError) return { success: false, error: reviewsError.message };

      const base = mapSupabaseProduct(product);
      return mockSuccess({
        ...base,
        description: product.description,
        stock: Number(product.stock ?? 0),
        tags: Array.isArray(product.product_tags)
          ? product.product_tags.map((item: any) => item.tag)
          : [],
        specs: product.specs ?? {},
        reviews: (reviews ?? []).map(mapSupabaseReview),
      });
    }
    if (USE_MOCK_API) {
      const product = getMockProductDetail(id);
      return product
        ? mockSuccess(product)
        : { success: false, error: "Product not found" };
    }
    return api.get<ProductDetail>(`/api/products/${id}`);
  },
  create: async (data: any) => {
    if (USE_SUPABASE) {
      let currentUser = await getSupabaseCurrentUser();
      if (!currentUser)
        return {
          success: false,
          error: "You must be signed in to create a product",
        };
      if (!data.categoryId) {
        return {
          success: false,
          error: "Choose a category before publishing.",
        };
      }

      const { error: sellerProfileError } = await supabase
        .from("seller_profiles")
        .upsert(
          {
            profile_id: currentUser.id,
            shop_name:
              currentUser.shopName ??
              `${currentUser.name.split(" ")[0]}'s Shop`,
            shop_bio: currentUser.shopBio ?? "Bazaar seller profile",
            shop_city: data.pickupCity ?? currentUser.shopCity ?? "Addis Ababa",
            verification_status: currentUser.verificationStatus ?? "PENDING",
          },
          { onConflict: "profile_id" },
        );

      if (sellerProfileError) {
        return { success: false, error: sellerProfileError.message };
      }

      const { data: category, error: categoryError } = await supabase
        .from("categories")
        .select("id, name")
        .eq("id", data.categoryId)
        .maybeSingle();
      if (categoryError)
        return { success: false, error: categoryError.message };
      if (!category) {
        return {
          success: false,
          error:
            "Selected category does not exist in the database. Please choose the category again.",
        };
      }

      const slug = String(data.title)
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

      const { data: inserted, error } = await supabase
        .from("products")
        .insert({
          seller_id: currentUser.id,
          category_id: category.id,
          title: data.title,
          slug: `${slug}-${Date.now()}`,
          description: data.description,
          price: Number(data.price),
          original_price: null,
          discount: 0,
          condition: data.condition ?? "GOOD",
          city: data.pickupCity ?? currentUser.shopCity ?? "Addis Ababa",
          pickup_lat: data.pickupLat ?? currentUser.shopLat ?? null,
          pickup_lng: data.pickupLng ?? currentUser.shopLng ?? null,
          pickup_address:
            data.pickupAddress ??
            currentUser.shopLandmark ??
            currentUser.shopArea ??
            currentUser.shopCity ??
            null,
          pickup_subcity: data.pickupSubcity ?? currentUser.shopSubcity ?? null,
          weight_kg: Number(data.weightKg ?? 0),
          fragile: !!data.fragile,
          delivery_available:
            data.deliveryAvailable == null ? true : !!data.deliveryAvailable,
          delivery_methods:
            Array.isArray(data.deliveryMethods) && data.deliveryMethods.length
              ? data.deliveryMethods
              : ["meet_up", "seller_delivers", "admin_rider_delivery"],
          status: "ACTIVE",
          stock: Number(data.stock ?? 1),
          specs: data.specs ?? {},
        })
        .select("id")
        .single();

      if (error) return { success: false, error: error.message };

      const uploadedImages = Array.isArray(data.images)
        ? await uploadSupabaseProductImages(
            data.images.filter(
              (item: unknown): item is string =>
                typeof item === "string" && item.trim().length > 0,
            ),
          )
        : [];

      if (uploadedImages.length > 0) {
        const { error: imagesError } = await supabase
          .from("product_images")
          .insert(
            uploadedImages.map((url, index) => ({
              product_id: inserted.id,
              image_url: url,
              is_thumbnail: index === 0,
            })),
          );
        if (imagesError) return { success: false, error: imagesError.message };
      }

      const tags = Array.isArray(data.tags)
        ? data.tags.filter(
            (tag: unknown): tag is string =>
              typeof tag === "string" && tag.trim().length > 0,
          )
        : [];
      if (tags.length > 0) {
        const { error: tagsError } = await supabase.from("product_tags").insert(
          tags.map((tag) => ({
            product_id: inserted.id,
            tag,
          })),
        );
        if (tagsError) return { success: false, error: tagsError.message };
      }

      return productsApi.get(inserted.id);
    }
    if (USE_MOCK_API) {
      const currentUser = await getMockCurrentUser();
      if (!currentUser)
        return {
          success: false,
          error: "You must be signed in to create a product",
        };
      const seller = mockUsers.find((item) => item.id === currentUser?.id);
      const category = mockCategories.find(
        (item) => item.id === data.categoryId,
      );
      const id = `p${mockProducts.length + 1}`;
      const imageUrls = Array.isArray(data.images)
        ? data.images
            .filter(
              (item: unknown): item is string =>
                typeof item === "string" && item.length > 0,
            )
            .slice(0, 8)
        : [];
      const product = {
        id,
        slug: String(data.title)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-"),
        title: data.title,
        description: data.description,
        price: Number(data.price),
        originalPrice: undefined,
        discount: 0,
        condition: data.condition ?? "GOOD",
        city: data.pickupCity ?? seller?.shopCity ?? "Addis Ababa",
        pickupLat:
          data.pickupLat ??
          (seller as any)?.shopLat ??
          (seller?.shopCity === "Addis Ababa" ? 8.9806 : null),
        pickupLng:
          data.pickupLng ??
          (seller as any)?.shopLng ??
          (seller?.shopCity === "Addis Ababa" ? 38.7578 : null),
        pickupAddress:
          data.pickupAddress ??
          (seller as any)?.shopLandmark ??
          (seller as any)?.shopArea ??
          `${seller?.shopCity ?? "Addis Ababa"} pickup area`,
        pickupSubcity:
          data.pickupSubcity ??
          (seller as any)?.shopSubcity ??
          (seller?.shopCity === "Addis Ababa" ? "Bole" : undefined),
        weightKg: Number(data.weightKg ?? 0),
        fragile: !!data.fragile,
        deliveryAvailable:
          data.deliveryAvailable == null ? true : !!data.deliveryAvailable,
        deliveryMethods:
          Array.isArray(data.deliveryMethods) && data.deliveryMethods.length
            ? data.deliveryMethods
            : ["meet_up", "seller_delivers", "admin_rider_delivery"],
        status: "ACTIVE",
        rating: 0,
        reviewCount: 0,
        stock: Number(data.stock ?? 1),
        tags: Array.isArray(data.tags) ? data.tags : [],
        specs: data.specs ?? {},
        sellerId: seller?.id ?? "seller-1",
        categoryId: data.categoryId,
        images:
          imageUrls.length > 0
            ? imageUrls.map((url: string, imageIndex: number) => ({
                url,
                isThumbnail: imageIndex === 0,
              }))
            : [
                {
                  url:
                    category?.slug === "audio"
                      ? mockProducts[4].images[0].url
                      : mockProducts[0].images[0].url,
                  isThumbnail: true,
                },
              ],
        createdAt: new Date().toISOString(),
      };
      mockProducts.unshift(product);
      return mockSuccess(getMockProductDetail(id)!);
    }
    return api.post<ProductDetail>("/api/products", data);
  },
  update: async (id: string, data: any) => {
    if (USE_SUPABASE) {
      const updatePayload: Record<string, any> = {};
      if (data.title !== undefined) updatePayload.title = data.title;
      if (data.description !== undefined)
        updatePayload.description = data.description;
      if (data.price !== undefined) updatePayload.price = Number(data.price);
      if (data.stock !== undefined) updatePayload.stock = Number(data.stock);
      if (data.condition !== undefined)
        updatePayload.condition = data.condition;
      if (data.categoryId !== undefined)
        updatePayload.category_id = data.categoryId;
      if (data.status !== undefined) updatePayload.status = data.status;
      if (data.city !== undefined) updatePayload.city = data.city;
      if (data.pickupLat !== undefined)
        updatePayload.pickup_lat = data.pickupLat;
      if (data.pickupLng !== undefined)
        updatePayload.pickup_lng = data.pickupLng;
      if (data.pickupAddress !== undefined)
        updatePayload.pickup_address = data.pickupAddress;
      if (data.pickupSubcity !== undefined)
        updatePayload.pickup_subcity = data.pickupSubcity;

      const { error } = await supabase
        .from("products")
        .update(updatePayload)
        .eq("id", id);

      if (error) return { success: false, error: error.message };

      if (Array.isArray(data.images)) {
        const uploadedImages = await uploadSupabaseProductImages(
          data.images.filter(
            (item: unknown): item is string =>
              typeof item === "string" && item.trim().length > 0,
          ),
        );
        const { error: deleteImagesError } = await supabase
          .from("product_images")
          .delete()
          .eq("product_id", id);
        if (deleteImagesError)
          return { success: false, error: deleteImagesError.message };
        if (uploadedImages.length > 0) {
          const { error: imagesError } = await supabase
            .from("product_images")
            .insert(
              uploadedImages.map((url, index) => ({
                product_id: id,
                image_url: url,
                is_thumbnail: index === 0,
              })),
            );
          if (imagesError)
            return { success: false, error: imagesError.message };
        }
      }

      return productsApi.get(id);
    }
    if (USE_MOCK_API) {
      const index = mockProducts.findIndex((item) => item.id === id);
      if (index < 0) return { success: false, error: "Product not found" };
      mockProducts[index] = {
        ...mockProducts[index],
        ...data,
        images: Array.isArray(data.images)
          ? data.images.map((url: string, imageIndex: number) => ({
              url,
              isThumbnail: imageIndex === 0,
            }))
          : mockProducts[index].images,
      };
      return mockSuccess(getMockProductDetail(id)!);
    }
    return api.patch<ProductDetail>(`/api/products/${id}`, data);
  },
  delete: async (id: string) => {
    if (USE_SUPABASE) {
      const { error } = await supabase.from("products").delete().eq("id", id);
      return error
        ? { success: false, error: error.message }
        : { success: true };
    }
    if (USE_MOCK_API) {
      const index = mockProducts.findIndex((item) => item.id === id);
      if (index >= 0) mockProducts.splice(index, 1);
      return { success: true };
    }
    return api.delete(`/api/products/${id}`);
  },
};

// ── Categories ────────────────────────────────────────────────────────────────
export const categoriesApi = {
  list: async () => {
    if (USE_SUPABASE) {
      const { data, error } = await supabase
        .from("categories")
        .select("id, name, slug, icon, description")
        .order("name", { ascending: true });

      if (error) return { success: false, error: error.message };
      return mockSuccess(
        (data ?? []).map((item: any) => ({
          id: item.id,
          name: item.name,
          slug: item.slug,
          icon: item.icon ?? "grid-outline",
          description: item.description ?? undefined,
          _count: { products: 0 },
        })),
      );
    }
    return USE_MOCK_API
      ? mockSuccess(mockCategories)
      : api.get<CategoryItem[]>("/api/categories");
  },
};

// ── Orders ────────────────────────────────────────────────────────────────────
export const ordersApi = {
  list: async (params?: Record<string, string>) => {
    if (USE_SUPABASE) {
      const currentUser = await getSupabaseCurrentUser();
      if (!currentUser) return { success: false, error: "Not authenticated" };

      let query = supabase
        .from("orders")
        .select(
          `
          id,
          buyer_id,
          seller_id,
          subtotal,
          platform_fee,
          total_amount,
          seller_amount,
          status,
          shipping_address,
          shipping_city,
          delivery_method,
          buyer_lat,
          buyer_lng,
          zone_type,
          delivery_eta,
          delivery_breakdown,
          fragile_fee,
          weight_fee,
          assigned_rider_id,
          tracking_code,
          payment_method,
          tracking_number,
          created_at,
          buyer:profiles!orders_buyer_id_fkey(id, full_name, email, phone),
          seller:profiles!orders_seller_id_fkey(
            id,
            full_name,
            email,
            phone,
            seller_profile:seller_profiles(shop_name, shop_city)
          ),
          order_items(
            id,
            product_id,
            quantity,
            unit_price,
            product:products!order_items_product_id_fkey(
              id,
              seller_id,
              category_id,
              title,
              slug,
              description,
              price,
              original_price,
              discount,
              condition,
              city,
              pickup_lat,
              pickup_lng,
              pickup_address,
              pickup_subcity,
              weight_kg,
              fragile,
              delivery_available,
              delivery_methods,
              status,
              stock,
              rating_average,
              review_count,
              product_images(image_url, is_thumbnail),
              seller:profiles!products_seller_id_fkey(
                id,
                full_name,
                seller_profile:seller_profiles(shop_name, rating_average)
              ),
              category:categories!products_category_id_fkey(id, name)
            )
          ),
          payments(id, status, created_at),
          deliveries(
            id,
            order_id,
            status,
            courier,
            contact_method,
            courier_ref,
            buyer_address,
            buyer_city,
            seller_address,
            seller_city,
            notes,
            delivery_status_history(status, note, created_at)
          ),
          disputes(id, order_id, reason, description, status, resolution_notes, created_at),
          escrow_transactions(status, seller_payout)
        `,
        )
        .order("created_at", { ascending: false });

      if (params?.role === "buyer")
        query = query.eq("buyer_id", currentUser.id);
      if (params?.role === "seller")
        query = query.eq("seller_id", currentUser.id);
      if (params?.limit) query = query.limit(Number(params.limit));

      const { data, error } = await query;
      if (error) return { success: false, error: error.message };
      return mockSuccess((data ?? []).map(mapSupabaseOrder));
    }
    if (USE_MOCK_API) {
      const currentUser = await getMockCurrentUser();
      let orders = [...mockOrders];
      if (params?.role === "buyer" && currentUser)
        orders = orders.filter((item) => item.buyerId === currentUser.id);
      if (params?.role === "seller" && currentUser)
        orders = orders.filter((item) => item.sellerId === currentUser.id);
      if (params?.role === "admin") orders = [...mockOrders];
      if (params?.limit) orders = orders.slice(0, Number(params.limit));
      return mockSuccess(orders.map(getMockOrder));
    }
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return api.get<Order[]>(`/api/orders${qs}`);
  },
  get: async (id: string) => {
    if (USE_SUPABASE) {
      const { data, error } = await supabase
        .from("orders")
        .select(
          `
          id,
          buyer_id,
          seller_id,
          subtotal,
          platform_fee,
          total_amount,
          seller_amount,
          status,
          shipping_address,
          shipping_city,
          delivery_method,
          buyer_lat,
          buyer_lng,
          zone_type,
          delivery_eta,
          delivery_breakdown,
          fragile_fee,
          weight_fee,
          assigned_rider_id,
          tracking_code,
          payment_method,
          tracking_number,
          created_at,
          buyer:profiles!orders_buyer_id_fkey(id, full_name, email, phone),
          seller:profiles!orders_seller_id_fkey(
            id,
            full_name,
            email,
            phone,
            seller_profile:seller_profiles(shop_name, shop_city)
          ),
          order_items(
            id,
            product_id,
            quantity,
            unit_price,
            product:products!order_items_product_id_fkey(
              id,
              seller_id,
              category_id,
              title,
              slug,
              description,
              price,
              original_price,
              discount,
              condition,
              city,
              pickup_lat,
              pickup_lng,
              pickup_address,
              pickup_subcity,
              weight_kg,
              fragile,
              delivery_available,
              delivery_methods,
              status,
              stock,
              rating_average,
              review_count,
              product_images(image_url, is_thumbnail),
              seller:profiles!products_seller_id_fkey(
                id,
                full_name,
                seller_profile:seller_profiles(shop_name, rating_average)
              ),
              category:categories!products_category_id_fkey(id, name)
            )
          ),
          payments(id, status, created_at),
          deliveries(
            id,
            order_id,
            status,
            courier,
            contact_method,
            courier_ref,
            buyer_address,
            buyer_city,
            seller_address,
            seller_city,
            notes,
            delivery_status_history(status, note, created_at)
          ),
          disputes(id, order_id, reason, description, status, resolution_notes, created_at),
          escrow_transactions(status, seller_payout)
        `,
        )
        .eq("id", id)
        .maybeSingle();

      if (error) return { success: false, error: error.message };
      return data
        ? mockSuccess(mapSupabaseOrder(data))
        : { success: false, error: "Order not found" };
    }
    if (USE_MOCK_API) {
      const order = mockOrders.find((item) => item.id === id);
      return order
        ? mockSuccess(getMockOrder(order))
        : { success: false, error: "Order not found" };
    }
    return api.get<Order>(`/api/orders/${id}`);
  },
  create: async (data: any) => {
    if (USE_SUPABASE) {
      const currentUser = await getSupabaseCurrentUser();
      if (!currentUser) return { success: false, error: "Not authenticated" };
      const items = Array.isArray(data.items) ? data.items : [];
      if (items.length === 0)
        return { success: false, error: "No items to order" };

      const productIds = items.map((item: any) => item.productId);
      const { data: products, error: productsError } = await supabase
        .from("products")
        .select(
          `
          id,
          seller_id,
          price,
          title,
          product_images(image_url, is_thumbnail),
          seller:profiles!products_seller_id_fkey(
            id,
            full_name,
            phone,
            seller_profile:seller_profiles(shop_name)
          )
        `,
        )
        .in("id", productIds);
      if (productsError)
        return { success: false, error: productsError.message };
      if (!products || products.length !== productIds.length)
        return { success: false, error: "One or more products are missing" };

      const sellerId = products[0].seller_id;
      if (products.some((item) => item.seller_id !== sellerId)) {
        return {
          success: false,
          error: "Checkout currently supports one seller per order",
        };
      }

      const subtotal = items.reduce((sum: number, item: any) => {
        const product = products.find((p) => p.id === item.productId);
        return sum + Number(product?.price ?? 0) * Number(item.quantity ?? 1);
      }, 0);
      const shippingFee = Number(data.shippingFee ?? 0);
      const platformFee = Number(
        data.platformFee ??
          data.protectionFee ??
          Number((subtotal * 0.05).toFixed(2)),
      );
      const totalAmount = subtotal + shippingFee + platformFee;
      const sellerAmount = subtotal;
      const deliveryFee = Number(data.deliveryFee ?? shippingFee);
      const weightFee = Number(
        data.weightFee ?? data.deliveryBreakdown?.weightFee ?? 0,
      );
      const fragileFee = Number(
        data.fragileFee ?? data.deliveryBreakdown?.fragileFee ?? 0,
      );
      const deliveryBreakdown = {
        baseZoneFee: Number(
          data.deliveryBreakdown?.baseZoneFee ??
            Math.max(deliveryFee - weightFee - fragileFee, 0),
        ),
        weightFee,
        fragileFee,
      };

      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          buyer_id: currentUser.id,
          seller_id: sellerId,
          subtotal,
          platform_fee: platformFee,
          total_amount: totalAmount,
          seller_amount: sellerAmount,
          status: "PAID",
          shipping_address: data.deliveryAddress ?? data.shippingAddress ?? "",
          shipping_city: data.deliveryCity ?? "",
          delivery_method: data.deliveryMethod ?? null,
          buyer_lat: data.buyerLat ?? null,
          buyer_lng: data.buyerLng ?? null,
          zone_type: data.zoneType ?? null,
          delivery_eta: data.deliveryEta ?? null,
          delivery_breakdown: deliveryBreakdown,
          fragile_fee: fragileFee,
          weight_fee: weightFee,
          assigned_rider_id: data.assignedRiderId ?? null,
          tracking_code: data.trackingCode ?? null,
          payment_method: data.paymentMethod ?? "card",
        })
        .select("id")
        .single();

      if (orderError) return { success: false, error: orderError.message };

      const { error: itemsError } = await supabase.from("order_items").insert(
        items.map((item: any) => {
          const product = products.find((p) => p.id === item.productId)!;
          return {
            order_id: order.id,
            product_id: item.productId,
            quantity: Number(item.quantity ?? 1),
            unit_price: Number(product.price),
          };
        }),
      );
      if (itemsError) return { success: false, error: itemsError.message };

      await supabase.from("payments").insert({
        order_id: order.id,
        status: "PAID",
        provider: data.paymentMethod ?? "card",
        amount: totalAmount,
      });

      await supabase.from("escrow_transactions").insert({
        order_id: order.id,
        buyer_id: currentUser.id,
        seller_id: sellerId,
        amount: totalAmount,
        platform_fee: platformFee,
        seller_payout: sellerAmount,
        status: "FUNDS_HELD",
        held_at: new Date().toISOString(),
      });

      const primarySeller = products[0].seller as any;
      const primarySellerProfile = Array.isArray(primarySeller?.seller_profile)
        ? primarySeller.seller_profile[0]
        : primarySeller?.seller_profile;
      const notificationPayload: DeliveryCompanyNotificationPayload = {
        orderId: order.id,
        createdAt: new Date().toISOString(),
        paymentMethod: data.paymentMethod ?? "card",
        totalAmount,
        subtotal,
        platformFee,
        buyer: {
          name: currentUser.name,
          email: currentUser.email,
          phone: data.phone ?? currentUser.phone,
        },
        seller: {
          name: primarySeller?.full_name,
          shopName: primarySellerProfile?.shop_name,
          phone: primarySeller?.phone,
        },
        delivery: {
          address: data.deliveryAddress ?? data.shippingAddress ?? "",
          city: data.deliveryCity ?? "",
        },
        items: items.map((item: any) => {
          const product = products.find(
            (p: any) => p.id === item.productId,
          )! as any;
          const images = Array.isArray(product.product_images)
            ? product.product_images
            : [];
          const thumbnail =
            images.find((image: any) => image.is_thumbnail) ?? images[0];
          return {
            productId: product.id,
            title: product.title,
            quantity: Number(item.quantity ?? 1),
            unitPrice: Number(product.price),
            imageUrl: thumbnail?.image_url ?? undefined,
          };
        }),
      };
      void notifyDeliveryCompany(notificationPayload);

      return ordersApi.get(order.id);
    }
    if (USE_MOCK_API) {
      const currentUser = await getMockCurrentUser();
      const firstItem = data.items?.[0];
      const product = mockProducts.find(
        (item) => item.id === firstItem?.productId,
      );
      if (!currentUser || !product)
        return { success: false, error: "Could not create order" };
      const order = {
        id: `ORD-${String(mockOrders.length + 1).padStart(3, "0")}`,
        buyerId: currentUser.id,
        sellerId: product.sellerId,
        productId: product.id,
        quantity: firstItem.quantity ?? 1,
        subtotal: Number(data.subtotal ?? product.price),
        totalAmount: Number(
          data.totalAmount ??
            product.price +
              Number(data.shippingFee ?? 0) +
              Number(data.platformFee ?? 0),
        ),
        platformFee: Number(data.platformFee ?? 0),
        sellerAmount: Number(data.subtotal ?? product.price),
        status: "PAID",
        shippingAddress: data.shippingAddress ?? "Addis Ababa",
        paymentMethod: "Mock Checkout",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      mockOrders.unshift(order);
      return mockSuccess(getMockOrder(order));
    }
    return api.post<Order>("/api/orders", data);
  },
  confirmReceipt: async (id: string) => {
    if (USE_SUPABASE) {
      const { error: deliveryError } = await supabase
        .from("deliveries")
        .update({ status: "PAYMENT_RELEASED" })
        .eq("order_id", id);
      if (deliveryError)
        return { success: false, error: deliveryError.message };

      await supabase.from("delivery_status_history").insert(
        [
          {
            delivery_id: (
              await supabase
                .from("deliveries")
                .select("id")
                .eq("order_id", id)
                .single()
            ).data?.id,
            status: "BUYER_CONFIRMED",
            note: "Buyer confirmed the order.",
          },
          {
            delivery_id: (
              await supabase
                .from("deliveries")
                .select("id")
                .eq("order_id", id)
                .single()
            ).data?.id,
            status: "PAYMENT_RELEASED",
            note: "Payment released to the seller.",
          },
        ].filter((item) => item.delivery_id),
      );

      const { error: orderError } = await supabase
        .from("orders")
        .update({ status: "DELIVERED" })
        .eq("id", id);
      if (orderError) return { success: false, error: orderError.message };

      await supabase
        .from("escrow_transactions")
        .update({
          status: "RELEASED",
          confirmed_at: new Date().toISOString(),
          released_at: new Date().toISOString(),
        })
        .eq("order_id", id);

      return ordersApi.get(id);
    }
    if (USE_MOCK_API) {
      const order = mockOrders.find((item) => item.id === id);
      if (!order) return { success: false, error: "Order not found" };
      order.status = "DELIVERED";
      order.updatedAt = new Date().toISOString();
      appendDeliveryHistory(
        id,
        "BUYER_CONFIRMED",
        "Buyer confirmed the order.",
      );
      appendDeliveryHistory(
        id,
        "PAYMENT_RELEASED",
        "Payment released to the seller.",
      );
      return mockSuccess(getMockOrder(order));
    }
    return api.patch(`/api/orders/${id}`, { action: "confirm_receipt" });
  },
  cancel: async (id: string, reason?: string) => {
    if (USE_SUPABASE) {
      const { error } = await supabase
        .from("orders")
        .update({ status: "CANCELLED" })
        .eq("id", id);
      if (error) return { success: false, error: error.message };
      return ordersApi.get(id);
    }
    if (USE_MOCK_API) {
      const order = mockOrders.find((item) => item.id === id);
      if (!order) return { success: false, error: "Order not found" };
      order.status = "CANCELLED";
      order.updatedAt = new Date().toISOString();
      if (reason) {
        mockDisputes.push({
          id: `DIS-${String(mockDisputes.length + 1).padStart(3, "0")}`,
          orderId: id,
          reason,
          description: reason,
          status: "OPEN",
          createdAt: new Date().toISOString(),
        });
      }
      return mockSuccess(getMockOrder(order));
    }
    return api.patch(`/api/orders/${id}`, { action: "cancel", reason });
  },
  updateStatus: async (id: string, status: string, reason?: string) => {
    if (USE_SUPABASE) {
      const { error } = await supabase
        .from("orders")
        .update({ status })
        .eq("id", id);
      if (error) return { success: false, error: error.message };

      if (status === "READY_FOR_DELIVERY") {
        const existingDelivery = await supabase
          .from("deliveries")
          .select("id")
          .eq("order_id", id)
          .maybeSingle();

        if (!existingDelivery.data) {
          const order = await ordersApi.get(id);
          const firstItem = order.data?.items?.[0];
          await supabase.from("deliveries").insert({
            order_id: id,
            status: "PENDING_COURIER_REQUEST",
            buyer_address:
              (order.data as any)?.delivery?.deliveryAddress ?? undefined,
            buyer_city:
              (order.data as any)?.delivery?.deliveryCity ?? undefined,
            seller_address: order.data?.seller.shopName ?? undefined,
            seller_city: firstItem?.product.city ?? undefined,
            notes:
              reason ??
              "Seller confirmed the item is packed and ready for courier pickup.",
          });
        }

        const delivery = await supabase
          .from("deliveries")
          .select("id")
          .eq("order_id", id)
          .maybeSingle();
        if (delivery.data?.id) {
          await supabase.from("delivery_status_history").insert({
            delivery_id: delivery.data.id,
            status: "PENDING_COURIER_REQUEST",
            note:
              reason ??
              "Seller confirmed the item is packed and ready for courier pickup.",
          });
        }
      }
      return ordersApi.get(id);
    }
    if (USE_MOCK_API) {
      const order = mockOrders.find((item) => item.id === id);
      if (!order) return { success: false, error: "Order not found" };
      order.status = status;
      order.updatedAt = new Date().toISOString();
      if (status === "READY_FOR_DELIVERY") {
        ensureDeliveryRequest(
          id,
          reason ??
            "Seller confirmed the item is packed and ready for courier pickup.",
        );
      }
      return mockSuccess(getMockOrder(order));
    }
    return api.patch<Order>(`/api/orders/${id}`, { status, reason });
  },
};

// ── Payments ──────────────────────────────────────────────────────────────────
export const paymentsApi = {
  createIntent: async (orderId: string) =>
    USE_MOCK_API || USE_SUPABASE
      ? mockSuccess({
          clientSecret: `mock_secret_${orderId}`,
          paymentIntentId: `mock_pi_${orderId}`,
        })
      : api.post<{ clientSecret: string; paymentIntentId: string }>(
          "/api/payments/create-intent",
          { orderId },
        ),
};

// ── Disputes ──────────────────────────────────────────────────────────────────
export const disputesApi = {
  list: async (params?: Record<string, string>) => {
    if (USE_SUPABASE) {
      let query = supabase
        .from("disputes")
        .select(
          "id, order_id, reason, description, status, resolution_notes, created_at",
        )
        .order("created_at", { ascending: false });
      if (params?.limit) query = query.limit(Number(params.limit));
      const { data, error } = await query;
      if (error) return { success: false, error: error.message };
      return mockSuccess((data ?? []).map(mapSupabaseDispute));
    }
    if (USE_MOCK_API) {
      const items = [...mockDisputes]
        .slice(0, Number(params?.limit ?? mockDisputes.length))
        .map((item) => ({
          id: item.id,
          orderId: item.orderId,
          reason: item.reason,
          description: item.description,
          evidenceUrls: [],
          status: item.status,
          resolutionNotes: item.resolutionNotes,
          createdAt: item.createdAt,
        }));
      return mockSuccess(items);
    }
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return api.get<DisputeItem[]>(`/api/disputes${qs}`);
  },
  get: async (id: string) => {
    if (USE_SUPABASE) {
      const { data, error } = await supabase
        .from("disputes")
        .select(
          "id, order_id, reason, description, status, resolution_notes, created_at",
        )
        .eq("id", id)
        .maybeSingle();
      if (error) return { success: false, error: error.message };
      return data
        ? mockSuccess(mapSupabaseDispute(data))
        : { success: false, error: "Dispute not found" };
    }
    if (USE_MOCK_API) {
      const item = mockDisputes.find((dispute) => dispute.id === id);
      return item
        ? mockSuccess({ ...item, evidenceUrls: [] })
        : { success: false, error: "Dispute not found" };
    }
    return api.get<DisputeItem>(`/api/disputes/${id}`);
  },
  create: async (data: any) => {
    if (USE_SUPABASE) {
      const { data: created, error } = await supabase
        .from("disputes")
        .insert({
          order_id: data.orderId,
          reason: data.reason,
          description: data.description,
          status: "OPEN",
        })
        .select(
          "id, order_id, reason, description, status, resolution_notes, created_at",
        )
        .single();
      if (error) return { success: false, error: error.message };
      return mockSuccess(mapSupabaseDispute(created));
    }
    if (USE_MOCK_API) {
      const item = {
        id: `DIS-${String(mockDisputes.length + 1).padStart(3, "0")}`,
        orderId: data.orderId,
        reason: data.reason,
        description: data.description,
        status: "OPEN",
        createdAt: new Date().toISOString(),
      };
      mockDisputes.unshift(item);
      return mockSuccess({ ...item, evidenceUrls: [] });
    }
    return api.post<DisputeItem>("/api/disputes", data);
  },
  resolve: async (id: string, data: any) => {
    if (USE_SUPABASE) {
      const { error } = await supabase
        .from("disputes")
        .update({
          status: data.status ?? "RESOLVED",
          resolution_notes: data.resolutionNotes ?? null,
        })
        .eq("id", id);
      if (error) return { success: false, error: error.message };
      return disputesApi.get(id);
    }
    if (USE_MOCK_API) {
      const dispute = mockDisputes.find((item) => item.id === id);
      if (!dispute) return { success: false, error: "Dispute not found" };
      dispute.status = data.status ?? "RESOLVED";
      dispute.resolutionNotes = data.resolutionNotes ?? dispute.resolutionNotes;
      return mockSuccess({ ...dispute, evidenceUrls: [] });
    }
    return api.patch<DisputeItem>(`/api/disputes/${id}`, data);
  },
};

// ── Reviews ───────────────────────────────────────────────────────────────────
export const reviewsApi = {
  list: async (productId: string) => {
    if (USE_SUPABASE) {
      const { data, error } = await supabase
        .from("reviews")
        .select(
          `
          id,
          product_id,
          rating,
          comment,
          helpful,
          created_at,
          reviewer:profiles!reviews_user_id_fkey(id, full_name, avatar_url)
        `,
        )
        .eq("product_id", productId)
        .order("created_at", { ascending: false });
      if (error) return { success: false, error: error.message };
      return mockSuccess((data ?? []).map(mapSupabaseReview));
    }
    return USE_MOCK_API
      ? mockSuccess(mockReviews.filter((item) => item.productId === productId))
      : api.get<ReviewItem[]>(`/api/reviews?productId=${productId}`);
  },
  create: async (data: any) => {
    if (USE_SUPABASE) {
      const currentProfileId = await getSupabaseCurrentProfileId();
      if (!currentProfileId)
        return { success: false, error: "Not authenticated" };
      const { data: created, error } = await supabase
        .from("reviews")
        .insert({
          product_id: data.productId,
          user_id: currentProfileId,
          rating: Number(data.rating),
          comment: data.comment ?? null,
        })
        .select(
          `
          id,
          product_id,
          rating,
          comment,
          helpful,
          created_at,
          reviewer:profiles!reviews_user_id_fkey(id, full_name, avatar_url)
        `,
        )
        .single();
      if (error) return { success: false, error: error.message };
      return mockSuccess(mapSupabaseReview(created));
    }
    if (USE_MOCK_API) {
      const currentUser = await getMockCurrentUser();
      const review = {
        id: `r${mockReviews.length + 1}`,
        productId: data.productId,
        rating: data.rating,
        comment: data.comment,
        helpful: 0,
        createdAt: new Date().toISOString(),
        reviewer: {
          id: currentUser?.id ?? "buyer-1",
          name: currentUser?.name ?? "Buyer",
        },
      };
      mockReviews.unshift(review);
      return mockSuccess(review);
    }
    return api.post<ReviewItem>("/api/reviews", data);
  },
};

// ── Favorites ─────────────────────────────────────────────────────────────────
export const favoritesApi = {
  list: async () => {
    if (USE_SUPABASE) {
      const { data, error } = await supabase
        .from("favorites")
        .select(
          `
          id,
          product_id,
          product:products!favorites_product_id_fkey(
            id,
            seller_id,
            category_id,
            title,
            slug,
            description,
            price,
            original_price,
            discount,
            condition,
            city,
            status,
            stock,
            rating_average,
            review_count,
            product_images(image_url, is_thumbnail),
            seller:profiles!products_seller_id_fkey(
              id,
              full_name,
              seller_profile:seller_profiles(shop_name, rating_average)
            ),
            category:categories!products_category_id_fkey(id, name)
          )
        `,
        )
        .order("created_at", { ascending: false });
      if (error) return { success: false, error: error.message };
      return mockSuccess(
        (data ?? []).map((item: any) => ({
          id: item.id,
          productId: item.product_id,
          product: mapSupabaseProduct(item.product),
        })),
      );
    }
    if (USE_MOCK_API) {
      const currentUser = await getMockCurrentUser();
      const ids = currentUser
        ? (mockFavoriteIdsByUser[currentUser.id] ?? [])
        : [];
      const items = ids
        .map((id, index) => mockProducts.find((product) => product.id === id))
        .filter(Boolean)
        .map((product, index) => ({
          id: `fav-${index + 1}`,
          productId: product!.id,
          product: getMockProductListItem(product!),
        }));
      return mockSuccess(items);
    }
    return api.get<FavoriteItem[]>("/api/favorites");
  },
  toggle: async (productId: string) => {
    if (USE_SUPABASE) {
      const currentProfileId = await getSupabaseCurrentProfileId();
      if (!currentProfileId)
        return { success: false, error: "Not authenticated" };

      const { data: existing } = await supabase
        .from("favorites")
        .select("id")
        .eq("user_id", currentProfileId)
        .eq("product_id", productId)
        .maybeSingle();

      if (existing?.id) {
        const { error } = await supabase
          .from("favorites")
          .delete()
          .eq("id", existing.id);
        return error
          ? { success: false, error: error.message }
          : mockSuccess({ favorited: false });
      }

      const { error } = await supabase.from("favorites").insert({
        user_id: currentProfileId,
        product_id: productId,
      });
      return error
        ? { success: false, error: error.message }
        : mockSuccess({ favorited: true });
    }
    if (USE_MOCK_API) {
      const currentUser = await getMockCurrentUser();
      if (!currentUser) return { success: false, error: "Not logged in" };
      const ids = mockFavoriteIdsByUser[currentUser.id] ?? [];
      const exists = ids.includes(productId);
      mockFavoriteIdsByUser[currentUser.id] = exists
        ? ids.filter((id) => id !== productId)
        : [...ids, productId];
      return mockSuccess({ favorited: !exists });
    }
    return api.post<{ favorited: boolean }>("/api/favorites", { productId });
  },
  remove: async (productId: string) => {
    if (USE_SUPABASE) {
      const currentProfileId = await getSupabaseCurrentProfileId();
      if (!currentProfileId)
        return { success: false, error: "Not authenticated" };
      const { error } = await supabase
        .from("favorites")
        .delete()
        .eq("user_id", currentProfileId)
        .eq("product_id", productId);
      return error
        ? { success: false, error: error.message }
        : { success: true };
    }
    if (USE_MOCK_API) {
      const currentUser = await getMockCurrentUser();
      if (!currentUser) return { success: false, error: "Not logged in" };
      const ids = mockFavoriteIdsByUser[currentUser.id] ?? [];
      mockFavoriteIdsByUser[currentUser.id] = ids.filter(
        (id) => id !== productId,
      );
      return { success: true };
    }
    return api.delete("/api/favorites", { productId });
  },
};

export const profileApi = {
  updateSelf: async (data: {
    name?: string;
    email?: string;
    phone?: string;
    avatarUri?: string | null;
    shopName?: string;
    shopPhone?: string;
    shopRegion?: string;
    shopCity?: string;
    shopSubcity?: string;
    shopArea?: string;
    shopLandmark?: string;
    shopStreet?: string;
    shopPostalCode?: string;
    shopLat?: number | null;
    shopLng?: number | null;
    accountType?: MarketplaceAccountType;
  }) => {
    if (USE_SUPABASE) {
      let profileId = await getSupabaseCurrentProfileId();
      let currentUser = await getSupabaseCurrentUser();
      if (!profileId || !currentUser) {
        // Try to auto-create the profile row if missing
        const { data: authData } = await supabase.auth.getUser();
        const authUser = authData.user;
        if (authUser) {
          // Check again if profile exists
          const { data: existingProfile } = await supabase
            .from("profiles")
            .select("id")
            .eq("auth_user_id", authUser.id)
            .maybeSingle();
          if (!existingProfile) {
            await supabase.from("profiles").insert([
              {
                auth_user_id: authUser.id,
                full_name: authUser.user_metadata?.full_name || authUser.email,
                email: authUser.email,
                phone: authUser.user_metadata?.phone || null,
                account_type: "personal",
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              },
            ]);
          }
          // Refresh profileId and currentUser
          profileId = await getSupabaseCurrentProfileId();
          currentUser = await getSupabaseCurrentUser();
        }
      }
      if (!profileId || !currentUser)
        return { success: false, error: "Profile not found" };
      const publicShopArea =
        [
          data.shopSubcity?.trim() || currentUser.shopSubcity,
          data.shopCity?.trim() || currentUser.shopCity,
        ]
          .filter(Boolean)
          .join(", ") ||
        data.shopCity?.trim() ||
        currentUser.shopCity ||
        "Addis Ababa";

      const profileUpdate: Record<string, any> = {};
      if (data.name !== undefined) profileUpdate.full_name = data.name.trim();
      if (data.email !== undefined)
        profileUpdate.email = data.email.trim().toLowerCase();
      if (data.phone !== undefined) profileUpdate.phone = data.phone.trim();
      if (data.avatarUri !== undefined) {
        profileUpdate.avatar_url = data.avatarUri
          ? await uploadSupabaseProfileImage(data.avatarUri)
          : null;
      }

      if (Object.keys(profileUpdate).length > 0) {
        const { error } = await supabase
          .from("profiles")
          .update(profileUpdate)
          .eq("id", profileId);
        if (error) return { success: false, error: error.message };
      }

      if (
        data.shopName !== undefined ||
        data.shopCity !== undefined ||
        data.shopSubcity !== undefined ||
        data.shopPhone !== undefined ||
        data.shopRegion !== undefined ||
        data.shopArea !== undefined ||
        data.shopLandmark !== undefined ||
        data.shopStreet !== undefined ||
        data.shopPostalCode !== undefined ||
        data.shopLat !== undefined ||
        data.shopLng !== undefined
      ) {
        const { error: sellerError } = await supabase
          .from("seller_profiles")
          .upsert(
            {
              profile_id: profileId,
              shop_name:
                data.shopName?.trim() ||
                currentUser.shopName ||
                `${(data.name ?? currentUser.name).split(" ")[0]}'s Shop`,
              shop_phone:
                data.shopPhone?.trim() || currentUser.shopPhone || null,
              shop_bio: currentUser.shopBio ?? "Bazaar seller profile",
              shop_region:
                data.shopRegion?.trim() || currentUser.shopRegion || null,
              shop_city: publicShopArea,
              shop_subcity:
                data.shopSubcity?.trim() || currentUser.shopSubcity || null,
              shop_area: data.shopArea?.trim() || currentUser.shopArea || null,
              shop_landmark:
                data.shopLandmark?.trim() || currentUser.shopLandmark || null,
              shop_street:
                data.shopStreet?.trim() || currentUser.shopStreet || null,
              shop_postal_code:
                data.shopPostalCode?.trim() ||
                currentUser.shopPostalCode ||
                null,
              shop_lat: data.shopLat ?? currentUser.shopLat ?? null,
              shop_lng: data.shopLng ?? currentUser.shopLng ?? null,
              verification_status: currentUser.verificationStatus ?? "PENDING",
            },
            { onConflict: "profile_id" },
          );
        if (sellerError) return { success: false, error: sellerError.message };
      }

      const sellerLocation: SellerLocationProfile = {
        sellerId: profileId,
        shopName: data.shopName?.trim() || currentUser.shopName,
        shopPhone: data.shopPhone?.trim() || currentUser.shopPhone,
        country: "Ethiopia",
        region: data.shopRegion?.trim() || currentUser.shopRegion,
        city: data.shopCity?.trim() || currentUser.shopCity,
        subcity: data.shopSubcity?.trim() || currentUser.shopSubcity,
        area: data.shopArea?.trim() || currentUser.shopArea,
        landmark: data.shopLandmark?.trim() || currentUser.shopLandmark,
        street: data.shopStreet?.trim() || currentUser.shopStreet,
        postalCode: data.shopPostalCode?.trim() || currentUser.shopPostalCode,
        shopLat: data.shopLat ?? currentUser.shopLat,
        shopLng: data.shopLng ?? currentUser.shopLng,
      };
      sellerLocation.formattedAddress =
        [sellerLocation.landmark, sellerLocation.subcity, sellerLocation.city]
          .filter(Boolean)
          .join(", ") || sellerLocation.city;
      await sellerLocationStore.saveForUser(profileId, sellerLocation);
      if (data.accountType) {
        await accountTypeStore.saveForUser(profileId, data.accountType);
      }

      const user = await getSupabaseCurrentUser();
      if (!user)
        return { success: false, error: "Could not reload updated profile" };
      return mockSuccess(user);
    }

    if (USE_MOCK_API) {
      const currentUser = await getMockCurrentUser();
      if (!currentUser) return { success: false, error: "Profile not found" };
      const user = mockUsers.find((item) => item.id === currentUser.id);
      if (!user) return { success: false, error: "Profile not found" };

      if (data.name !== undefined) user.name = data.name.trim();
      if (data.email !== undefined)
        user.email = data.email.trim().toLowerCase();
      if (data.phone !== undefined) user.phone = data.phone.trim();
      if (data.avatarUri !== undefined)
        user.avatarUrl = data.avatarUri ?? undefined;
      if (data.shopName !== undefined)
        (user as any).shopName = data.shopName.trim();
      const publicShopArea =
        [
          data.shopSubcity?.trim() || (user as any).shopSubcity,
          data.shopCity?.trim() || (user as any).shopCity,
        ]
          .filter(Boolean)
          .join(", ") ||
        data.shopCity?.trim() ||
        (user as any).shopCity;
      if (data.shopCity !== undefined || data.shopSubcity !== undefined)
        (user as any).shopCity = publicShopArea;
      if (data.shopPhone !== undefined)
        (user as any).shopPhone = data.shopPhone.trim();
      if (data.shopRegion !== undefined)
        (user as any).shopRegion = data.shopRegion.trim();
      if (data.shopSubcity !== undefined)
        (user as any).shopSubcity = data.shopSubcity.trim();
      if (data.shopArea !== undefined)
        (user as any).shopArea = data.shopArea.trim();
      if (data.shopLandmark !== undefined)
        (user as any).shopLandmark = data.shopLandmark.trim();
      if (data.shopStreet !== undefined)
        (user as any).shopStreet = data.shopStreet.trim();
      if (data.shopPostalCode !== undefined)
        (user as any).shopPostalCode = data.shopPostalCode.trim();
      if (data.shopLat !== undefined) (user as any).shopLat = data.shopLat;
      if (data.shopLng !== undefined) (user as any).shopLng = data.shopLng;
      if (data.accountType !== undefined)
        (user as any).accountType = data.accountType;

      const sellerLocation: SellerLocationProfile = {
        sellerId: user.id,
        shopName: data.shopName?.trim() || (user as any).shopName,
        shopPhone: data.shopPhone?.trim() || (user as any).shopPhone,
        country: "Ethiopia",
        region: data.shopRegion?.trim() || (user as any).shopRegion,
        city: data.shopCity?.trim() || (user as any).shopCity,
        subcity: data.shopSubcity?.trim() || (user as any).shopSubcity,
        area: data.shopArea?.trim() || (user as any).shopArea,
        landmark: data.shopLandmark?.trim() || (user as any).shopLandmark,
        street: data.shopStreet?.trim() || (user as any).shopStreet,
        postalCode: data.shopPostalCode?.trim() || (user as any).shopPostalCode,
        shopLat: data.shopLat ?? (user as any).shopLat,
        shopLng: data.shopLng ?? (user as any).shopLng,
      };
      sellerLocation.formattedAddress =
        [sellerLocation.landmark, sellerLocation.subcity, sellerLocation.city]
          .filter(Boolean)
          .join(", ") || sellerLocation.city;
      await sellerLocationStore.saveForUser(user.id, sellerLocation);
      if (data.accountType) {
        await accountTypeStore.saveForUser(user.id, data.accountType);
      }

      return mockSuccess(
        await mergeAccountTypeIntoUser(
          mergeSellerLocationIntoUser(toUser(user), sellerLocation),
        ),
      );
    }

    return api.patch<User>("/api/account/profile", data);
  },
};

export const activityApi = {
  list: async (userId: string) => {
    const items = await activityStore.getForUser<ActivityEntry>(userId);
    items.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    return mockSuccess(items);
  },
  add: async (entry: ActivityEntry) => {
    const items = await activityStore.getForUser<ActivityEntry>(entry.userId);
    const next = [entry, ...items].slice(0, 60);
    await activityStore.saveForUser(entry.userId, next);
    return mockSuccess(entry);
  },
};

export const addressApi = {
  list: async () => {
    const user = await getCurrentMarketplaceUser();
    if (!user)
      return {
        success: false,
        error: "You must be signed in to view saved addresses.",
      };
    if (USE_SUPABASE) {
      const currentProfileId = await getSupabaseCurrentProfileId();
      if (!currentProfileId)
        return { success: false, error: "Not authenticated" };
      const { data, error } = await supabase
        .from("saved_addresses")
        .select(
          `
          id,
          label,
          full_name,
          phone,
          alt_phone,
          country,
          region,
          city,
          subcity,
          area,
          landmark,
          street,
          postal_code,
          note,
          formatted_address,
          latitude,
          longitude,
          is_default
        `,
        )
        .eq("user_id", currentProfileId)
        .order("is_default", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) return { success: false, error: error.message };
      return mockSuccess(
        (data ?? []).map(
          (item: any) =>
            ({
              id: item.id,
              label: item.label,
              fullName: item.full_name,
              phone: item.phone,
              altPhone: item.alt_phone ?? undefined,
              country: item.country ?? undefined,
              region: item.region ?? undefined,
              city: item.city,
              subcity: item.subcity,
              area: item.area ?? undefined,
              landmark: item.landmark,
              street: item.street ?? undefined,
              postalCode: item.postal_code ?? undefined,
              note: item.note ?? undefined,
              formattedAddress: item.formatted_address ?? undefined,
              latitude: Number(item.latitude),
              longitude: Number(item.longitude),
              isDefault: !!item.is_default,
            }) as SavedAddress,
        ),
      );
    }

    const stored = await addressStore.getForUser<SavedAddress>(user.id);
    const items =
      stored.length > 0
        ? stored
        : addresses.map((item: SavedAddress) => ({ ...item }));
    return mockSuccess(items);
  },
  get: async (id: string) => {
    const res = await addressApi.list();
    if (!res.success || !res.data) return res;
    return mockSuccess(
      res.data.find((item: SavedAddress) => item.id === id) ?? null,
    );
  },
  save: async (payload: SavedAddress) => {
    const user = await getCurrentMarketplaceUser();
    if (!user)
      return {
        success: false,
        error: "You must be signed in to save an address.",
      };
    if (USE_SUPABASE) {
      const currentProfileId = await getSupabaseCurrentProfileId();
      if (!currentProfileId)
        return { success: false, error: "Not authenticated" };
      if (payload.isDefault) {
        const { error: clearError } = await supabase
          .from("saved_addresses")
          .update({ is_default: false })
          .eq("user_id", currentProfileId);
        if (clearError) return { success: false, error: clearError.message };
      }
      const { data, error } = await supabase
        .from("saved_addresses")
        .upsert({
          id: payload.id,
          user_id: currentProfileId,
          label: payload.label,
          full_name: payload.fullName,
          phone: payload.phone,
          alt_phone: payload.altPhone ?? null,
          country: payload.country ?? null,
          region: payload.region ?? null,
          city: payload.city,
          subcity: payload.subcity,
          area: payload.area ?? null,
          landmark: payload.landmark,
          street: payload.street ?? null,
          postal_code: payload.postalCode ?? null,
          note: payload.note ?? null,
          formatted_address: payload.formattedAddress ?? null,
          latitude: payload.latitude,
          longitude: payload.longitude,
          is_default: !!payload.isDefault,
        })
        .select(
          `
          id,
          label,
          full_name,
          phone,
          alt_phone,
          country,
          region,
          city,
          subcity,
          area,
          landmark,
          street,
          postal_code,
          note,
          formatted_address,
          latitude,
          longitude,
          is_default
        `,
        )
        .single();
      if (error) return { success: false, error: error.message };
      return mockSuccess({
        id: data.id,
        label: data.label,
        fullName: data.full_name,
        phone: data.phone,
        altPhone: data.alt_phone ?? undefined,
        country: data.country ?? undefined,
        region: data.region ?? undefined,
        city: data.city,
        subcity: data.subcity,
        area: data.area ?? undefined,
        landmark: data.landmark,
        street: data.street ?? undefined,
        postalCode: data.postal_code ?? undefined,
        note: data.note ?? undefined,
        formattedAddress: data.formatted_address ?? undefined,
        latitude: Number(data.latitude),
        longitude: Number(data.longitude),
        isDefault: !!data.is_default,
      } as SavedAddress);
    }
    const existing = await addressStore.getForUser<SavedAddress>(user.id);
    const nextEntry = { ...payload };
    const normalized = nextEntry.isDefault
      ? existing.map((item) => ({ ...item, isDefault: false }))
      : [...existing];
    const index = normalized.findIndex((item) => item.id === nextEntry.id);
    if (index >= 0) {
      normalized[index] = nextEntry;
    } else {
      normalized.unshift(nextEntry);
    }
    await addressStore.saveForUser(user.id, normalized);
    return mockSuccess(nextEntry);
  },
  remove: async (id: string) => {
    const user = await getCurrentMarketplaceUser();
    if (!user)
      return {
        success: false,
        error: "You must be signed in to delete an address.",
      };
    if (USE_SUPABASE) {
      const currentProfileId = await getSupabaseCurrentProfileId();
      if (!currentProfileId)
        return { success: false, error: "Not authenticated" };
      const { error } = await supabase
        .from("saved_addresses")
        .delete()
        .eq("user_id", currentProfileId)
        .eq("id", id);
      return error
        ? { success: false, error: error.message }
        : { success: true };
    }
    const existing = await addressStore.getForUser<SavedAddress>(user.id);
    await addressStore.saveForUser(
      user.id,
      existing.filter((item) => item.id !== id),
    );
    return { success: true };
  },
};

export const sellerLocationApi = {
  getBySellerId: async (sellerId: string) => {
    if (USE_SUPABASE) {
      const { data, error } = await supabase
        .from("profiles")
        .select(
          `
          id,
          seller_profile:seller_profiles(
            shop_name,
            shop_phone,
            shop_region,
            shop_city,
            shop_subcity,
            shop_area,
            shop_landmark,
            shop_street,
            shop_postal_code,
            shop_lat,
            shop_lng
          )
        `,
        )
        .eq("id", sellerId)
        .maybeSingle();
      if (error) return { success: false, error: error.message };
      const sellerProfile = Array.isArray(data?.seller_profile)
        ? data.seller_profile[0]
        : data?.seller_profile;
      if (!data) return { success: false, error: "Seller not found" };
      return mockSuccess({
        sellerId,
        shopName: sellerProfile?.shop_name ?? undefined,
        shopPhone: sellerProfile?.shop_phone ?? undefined,
        region: sellerProfile?.shop_region ?? undefined,
        city: sellerProfile?.shop_city ?? undefined,
        subcity: sellerProfile?.shop_subcity ?? undefined,
        area: sellerProfile?.shop_area ?? undefined,
        landmark: sellerProfile?.shop_landmark ?? undefined,
        street: sellerProfile?.shop_street ?? undefined,
        postalCode: sellerProfile?.shop_postal_code ?? undefined,
        shopLat:
          sellerProfile?.shop_lat != null
            ? Number(sellerProfile.shop_lat)
            : undefined,
        shopLng:
          sellerProfile?.shop_lng != null
            ? Number(sellerProfile.shop_lng)
            : undefined,
        formattedAddress:
          [
            sellerProfile?.shop_landmark,
            sellerProfile?.shop_subcity,
            sellerProfile?.shop_city,
          ]
            .filter(Boolean)
            .join(", ") ||
          (sellerProfile?.shop_city ?? undefined),
      } satisfies SellerLocationProfile);
    }

    const stored = await getStoredSellerLocationProfile(sellerId);
    if (stored) return mockSuccess(stored);

    if (USE_MOCK_API) {
      const seller = mockUsers.find((item) => item.id === sellerId);
      if (!seller) return { success: false, error: "Seller not found" };
      return mockSuccess({
        sellerId,
        shopName: (seller as any).shopName,
        shopPhone: (seller as any).shopPhone,
        city: (seller as any).shopCity,
        subcity: (seller as any).shopSubcity,
        area: (seller as any).shopArea,
        landmark: (seller as any).shopLandmark,
        street: (seller as any).shopStreet,
        postalCode: (seller as any).shopPostalCode,
        shopLat: (seller as any).shopLat,
        shopLng: (seller as any).shopLng,
        formattedAddress:
          [
            (seller as any).shopLandmark,
            (seller as any).shopSubcity,
            (seller as any).shopCity,
          ]
            .filter(Boolean)
            .join(", ") || (seller as any).shopCity,
      } satisfies SellerLocationProfile);
    }

    return { success: false, error: "Seller location not available" };
  },
};

// ── Deliveries ────────────────────────────────────────────────────────────────
export const deliveriesApi = {
  list: async (params?: Record<string, string>) => {
    if (USE_SUPABASE) {
      let query = supabase
        .from("orders")
        .select(
          `
          id,
          status,
          shipping_address,
          shipping_city,
          created_at,
          buyer_id,
          seller_id,
          buyer:profiles!orders_buyer_id_fkey(id, full_name, email, phone),
          seller:profiles!orders_seller_id_fkey(
            id,
            full_name,
            email,
            phone,
            seller_profile:seller_profiles(shop_name, shop_city)
          ),
          order_items(
            id,
            product_id,
            product:products!order_items_product_id_fkey(
              id,
              title
            )
          ),
          deliveries(
            id,
            order_id,
            status,
            courier,
            contact_method,
            courier_ref,
            buyer_address,
            buyer_city,
            seller_address,
            seller_city,
            notes,
            delivery_status_history(status, note, created_at)
          )
        `,
        )
        .order("created_at", { ascending: false });
      if (params?.limit) query = query.limit(Number(params.limit));
      const { data, error } = await query;
      if (error) return { success: false, error: error.message };
      return mockSuccess((data ?? []).map(mapSupabaseOrderToDeliveryItem));
    }
    if (USE_MOCK_API) {
      return mockSuccess(
        [...mockOrders]
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          )
          .map(getMockOrderAsDeliveryItem),
      );
    }
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return api.get<DeliveryItem[]>(`/api/deliveries${qs}`);
  },
  get: async (orderId: string) => {
    if (USE_SUPABASE) {
      const { data, error } = await supabase
        .from("deliveries")
        .select(
          `
          id,
          order_id,
          status,
          courier,
          contact_method,
          courier_ref,
          buyer_address,
          buyer_city,
          seller_address,
          seller_city,
          notes,
          delivery_status_history(status, note, created_at),
          order:orders(
            id,
            buyer_id,
            seller_id,
            buyer:profiles!orders_buyer_id_fkey(id, full_name, email, phone),
            seller:profiles!orders_seller_id_fkey(
              id,
              full_name,
              email,
              phone,
              seller_profile:seller_profiles(shop_name, shop_city)
            ),
            order_items(
              id,
              product_id,
              product:products!order_items_product_id_fkey(
                id,
                title
              )
            )
          )
        `,
        )
        .eq("order_id", orderId)
        .maybeSingle();
      if (error) return { success: false, error: error.message };
      return data
        ? mockSuccess(mapSupabaseDelivery(data))
        : { success: false, error: "Delivery not found" };
    }
    if (USE_MOCK_API) {
      const item = deliveryRecords.find((record) => record.orderId === orderId);
      return item
        ? mockSuccess({
            id: item.id,
            orderId: item.orderId,
            productTitle: item.productTitle,
            productImage: item.productImage,
            buyerName: item.buyerName,
            buyerPhone: item.buyerPhone,
            status: item.status,
            sellerName: item.sellerName,
            sellerShop: item.sellerShop,
            sellerPhone: item.sellerPhone,
            courier: item.courier ?? undefined,
            contactMethod: item.contactMethod ?? undefined,
            courierRef: item.courierRef || undefined,
            deliveryAddress: item.buyerAddress,
            deliveryCity: item.buyerCity,
            sellerAddress: item.sellerAddress,
            sellerCity: item.sellerCity,
            notes: item.notes,
            statusHistory: item.statusHistory.map((history) => ({
              status: history.status,
              note: history.note,
              createdAt: history.timestamp,
            })),
          })
        : { success: false, error: "Delivery not found" };
    }
    return api.get<DeliveryItem>(`/api/deliveries/${orderId}`);
  },
  update: async (orderId: string, data: any) => {
    if (USE_SUPABASE) {
      const { data: delivery, error: lookupError } = await supabase
        .from("deliveries")
        .select("id, status")
        .eq("order_id", orderId)
        .maybeSingle();
      if (lookupError) return { success: false, error: lookupError.message };
      let deliveryId = delivery?.id;
      const nextStatus =
        data.status ?? delivery?.status ?? "PENDING_COURIER_REQUEST";

      if (!delivery) {
        const { data: order, error: orderError } = await supabase
          .from("orders")
          .select(
            `
            id,
            shipping_address,
            shipping_city,
            seller:profiles!orders_seller_id_fkey(
              id,
              seller_profile:seller_profiles(shop_city)
            )
          `,
          )
          .eq("id", orderId)
          .maybeSingle();

        if (orderError) return { success: false, error: orderError.message };
        if (!order) return { success: false, error: "Order not found" };

        const seller = Array.isArray(order.seller)
          ? order.seller[0]
          : order.seller;
        const sellerProfile = Array.isArray(seller?.seller_profile)
          ? seller.seller_profile[0]
          : seller?.seller_profile;
        const { data: inserted, error: insertError } = await supabase
          .from("deliveries")
          .insert({
            order_id: orderId,
            status: nextStatus,
            courier: data.courier ?? null,
            courier_ref: data.courierRef ?? null,
            contact_method: data.contactMethod ?? null,
            notes: data.note ?? getDerivedDeliveryNote(undefined),
            buyer_address: order.shipping_address ?? null,
            buyer_city: order.shipping_city ?? null,
            seller_address: sellerProfile?.shop_city ?? null,
            seller_city: sellerProfile?.shop_city ?? null,
          })
          .select("id")
          .single();
        if (insertError) return { success: false, error: insertError.message };
        deliveryId = inserted.id;
      } else {
        const { error } = await supabase
          .from("deliveries")
          .update({
            status: nextStatus,
            courier: data.courier ?? null,
            courier_ref: data.courierRef ?? null,
            contact_method: data.contactMethod ?? null,
            notes: data.note ?? undefined,
          })
          .eq("id", delivery.id);
        if (error) return { success: false, error: error.message };
      }

      await supabase.from("delivery_status_history").insert({
        delivery_id: deliveryId,
        status: nextStatus,
        note:
          data.note ??
          `Status updated to ${String(nextStatus).replace(/_/g, " ").toLowerCase()}.`,
      });

      const nextOrderStatus = getOrderStatusForDeliveryStatus(nextStatus);
      if (nextOrderStatus) {
        const { error: orderStatusError } = await supabase
          .from("orders")
          .update({ status: nextOrderStatus })
          .eq("id", orderId);
        if (orderStatusError)
          return { success: false, error: orderStatusError.message };
      }
      return deliveriesApi.get(orderId);
    }
    if (USE_MOCK_API) {
      const item =
        deliveryRecords.find((record) => record.orderId === orderId) ??
        ensureDeliveryRequest(orderId, data.note);
      if (!item) return { success: false, error: "Order not found" };
      appendDeliveryHistory(orderId, data.status ?? item.status, data.note, {
        courier: data.courier,
        courierRef: data.courierRef,
        contactMethod: data.contactMethod,
      });

      const order = mockOrders.find((record) => record.id === orderId);
      const nextOrderStatus = getOrderStatusForDeliveryStatus(
        data.status ?? item.status,
      );
      if (order && nextOrderStatus) {
        order.status = nextOrderStatus as any;
        order.updatedAt = new Date().toISOString();
      }
      return deliveriesApi.get(orderId);
    }
    return api.patch<DeliveryItem>(`/api/deliveries/${orderId}`, data);
  },
};

// ── Admin ─────────────────────────────────────────────────────────────────────
export const adminApi = {
  dashboard: async () => {
    if (USE_SUPABASE) {
      const [
        usersRes,
        productsRes,
        ordersRes,
        disputesRes,
        deliveriesRes,
        payoutsRes,
        recentOrdersRes,
      ] = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase
          .from("orders")
          .select("id,total_amount,status", { count: "exact" }),
        supabase.from("disputes").select("id,status", { count: "exact" }),
        supabase.from("deliveries").select("id,status", { count: "exact" }),
        supabase
          .from("escrow_transactions")
          .select("id,status", { count: "exact" }),
        supabase
          .from("orders")
          .select(
            `
            id,
            buyer_id,
            seller_id,
            subtotal,
            platform_fee,
            total_amount,
            seller_amount,
            status,
            shipping_address,
            shipping_city,
            payment_method,
            tracking_number,
            created_at,
            buyer:profiles!orders_buyer_id_fkey(id, full_name, email, phone),
            seller:profiles!orders_seller_id_fkey(
              id,
              full_name,
              email,
              phone,
              seller_profile:seller_profiles(shop_name, shop_city)
            ),
            order_items(
              id,
              product_id,
              quantity,
              unit_price,
              product:products!order_items_product_id_fkey(
                id,
                seller_id,
                category_id,
                title,
                slug,
                description,
                price,
                original_price,
                discount,
                condition,
                city,
                status,
                stock,
                rating_average,
                review_count,
                product_images(image_url, is_thumbnail),
                seller:profiles!products_seller_id_fkey(
                  id,
                  full_name,
                  seller_profile:seller_profiles(shop_name, rating_average)
                ),
                category:categories!products_category_id_fkey(id, name)
              )
            ),
            payments(id, status, created_at),
            deliveries(
              id,
              order_id,
              status,
              courier,
              contact_method,
              courier_ref,
              buyer_address,
              buyer_city,
              seller_address,
              seller_city,
              notes,
              delivery_status_history(status, note, created_at)
            ),
            disputes(id, order_id, reason, description, status, resolution_notes, created_at),
            escrow_transactions(status, seller_payout)
          `,
          )
          .order("created_at", { ascending: false })
          .limit(5),
      ]);

      if (
        usersRes.error ||
        productsRes.error ||
        ordersRes.error ||
        disputesRes.error ||
        deliveriesRes.error ||
        payoutsRes.error ||
        recentOrdersRes.error
      ) {
        return {
          success: false,
          error:
            usersRes.error?.message ||
            productsRes.error?.message ||
            ordersRes.error?.message ||
            disputesRes.error?.message ||
            deliveriesRes.error?.message ||
            payoutsRes.error?.message ||
            recentOrdersRes.error?.message ||
            "Could not load dashboard",
        };
      }

      const orderRows = ordersRes.data ?? [];
      return mockSuccess({
        totalUsers: usersRes.count ?? 0,
        totalProducts: productsRes.count ?? 0,
        totalOrders: ordersRes.count ?? 0,
        totalRevenue: orderRows.reduce(
          (sum: number, item: any) => sum + Number(item.total_amount ?? 0),
          0,
        ),
        pendingDisputes: (disputesRes.data ?? []).filter((item: any) =>
          ["OPEN", "UNDER_REVIEW"].includes(item.status),
        ).length,
        pendingDeliveries: (deliveriesRes.data ?? []).filter(
          (item: any) => item.status === "PENDING_COURIER_REQUEST",
        ).length,
        pendingPayouts: (payoutsRes.data ?? []).filter((item: any) =>
          ["FUNDS_HELD", "BUYER_CONFIRMED"].includes(item.status),
        ).length,
        recentOrders: (recentOrdersRes.data ?? []).map(mapSupabaseOrder),
      });
    }
    if (USE_MOCK_API) {
      const recentOrders = [...mockOrders]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        .slice(0, 5)
        .map(getMockOrder);
      return mockSuccess({
        totalUsers: mockUsers.length,
        totalProducts: mockProducts.length,
        totalOrders: mockOrders.length,
        totalRevenue: mockOrders.reduce(
          (sum, item) => sum + item.totalAmount,
          0,
        ),
        pendingDisputes: mockDisputes.filter((item) =>
          ["OPEN", "UNDER_REVIEW"].includes(item.status),
        ).length,
        pendingDeliveries: deliveryRecords.filter(
          (item) => item.status === "PENDING_COURIER_REQUEST",
        ).length,
        pendingPayouts: mockOrders.filter((item) =>
          ["DELIVERED", "PAID"].includes(item.status),
        ).length,
        recentOrders,
      });
    }
    return api.get<AdminDashboard>("/api/admin/dashboard");
  },
  users: async (params?: Record<string, string>) => {
    if (USE_SUPABASE) {
      let query = supabase
        .from("profiles")
        .select(
          `
          id,
          full_name,
          email,
          role,
          phone,
          avatar_url,
          is_verified,
          is_active,
          created_at,
          seller_profile:seller_profiles(
            shop_name,
            shop_phone,
            shop_bio,
            shop_region,
            shop_city,
            shop_subcity,
            shop_area,
            shop_landmark,
            shop_street,
            shop_postal_code,
            shop_lat,
            shop_lng,
            rating_average,
            total_sales,
            verification_status
          )
        `,
        )
        .order("created_at", { ascending: false });
      if (params?.limit) query = query.limit(Number(params.limit));
      const { data, error } = await query;
      if (error) return { success: false, error: error.message };
      return mockSuccess(
        (data ?? []).map((item: any) => {
          const sellerProfile = Array.isArray(item.seller_profile)
            ? item.seller_profile[0]
            : item.seller_profile;
          return mapSupabaseProfile(item, sellerProfile);
        }),
      );
    }
    if (USE_MOCK_API) {
      return mockSuccess(
        mockUsers
          .slice(0, Number(params?.limit ?? mockUsers.length))
          .map(toUser),
      );
    }
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return api.get<User[]>(`/api/admin/users${qs}`);
  },
  updateUser: async (userId: string, data: any) => {
    if (USE_SUPABASE) {
      const profileUpdate: Record<string, any> = {};
      if (data.isActive !== undefined) profileUpdate.is_active = data.isActive;
      if (data.isVerified !== undefined)
        profileUpdate.is_verified = data.isVerified;

      if (Object.keys(profileUpdate).length > 0) {
        const { error } = await supabase
          .from("profiles")
          .update(profileUpdate)
          .eq("id", userId);
        if (error) return { success: false, error: error.message };
      }

      if (data.verificationStatus !== undefined) {
        await supabase
          .from("seller_profiles")
          .update({
            verification_status:
              data.verificationStatus === "APPROVED"
                ? "VERIFIED"
                : data.verificationStatus,
          })
          .eq("profile_id", userId);
      }

      const { data: user, error } = await supabase
        .from("profiles")
        .select(
          `
          id,
          full_name,
          email,
          role,
          phone,
          avatar_url,
          is_verified,
          is_active,
          created_at,
          seller_profile:seller_profiles(
            shop_name,
            shop_phone,
            shop_bio,
            shop_region,
            shop_city,
            shop_subcity,
            shop_area,
            shop_landmark,
            shop_street,
            shop_postal_code,
            shop_lat,
            shop_lng,
            rating_average,
            total_sales,
            verification_status
          )
        `,
        )
        .eq("id", userId)
        .maybeSingle();
      if (error) return { success: false, error: error.message };
      const sellerProfile = Array.isArray(user?.seller_profile)
        ? user.seller_profile[0]
        : user?.seller_profile;
      return user
        ? mockSuccess(mapSupabaseProfile(user, sellerProfile))
        : { success: false, error: "User not found" };
    }
    if (USE_MOCK_API) {
      const user = mockUsers.find((item) => item.id === userId);
      if (!user) return { success: false, error: "User not found" };
      Object.assign(user, data);
      return mockSuccess(toUser(user));
    }
    return api.patch(`/api/admin/users/${userId}`, data);
  },
  payouts: (params?: Record<string, string>) => {
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return api.get(`/api/admin/payouts${qs}`);
  },
  releasePayout: (payoutId: string, data: unknown) =>
    api.patch(`/api/admin/payouts/${payoutId}`, data),
};

export const chatApi = {
  listThreads: async () => {
    const currentUser = await getCurrentMarketplaceUser();
    if (!currentUser) return { success: false, error: "Not authenticated" };

    if (USE_SUPABASE) {
      const { data, error } = await supabase
        .from("chat_threads")
        .select(
          `
          id,
          product_id,
          order_id,
          buyer_id,
          seller_id,
          status,
          safety_flag_count,
          created_at,
          updated_at,
          buyer_last_read_at,
          seller_last_read_at,
          buyer:profiles!chat_threads_buyer_id_fkey(id, full_name, is_verified, avatar_url),
          seller:profiles!chat_threads_seller_id_fkey(id, full_name, is_verified, avatar_url),
          product:products(
            id,
            title,
            city,
            seller_id,
            product_images(image_url, is_thumbnail),
            seller:profiles!products_seller_id_fkey(
              id,
              full_name,
              is_verified,
              seller_profile:seller_profiles(shop_name, rating_average, verification_status)
            )
          ),
          chat_messages(
            id,
            thread_id,
            sender_id,
            message,
            sanitized_message,
            message_type,
            is_read,
            is_masked,
            is_flagged,
            flag_reason,
            offer_amount,
            offer_status,
            created_at,
            sender:profiles!chat_messages_sender_id_fkey(id, full_name)
          )
        `,
        )
        .or(`buyer_id.eq.${currentUser.id},seller_id.eq.${currentUser.id}`)
        .order("updated_at", { ascending: false })
        .order("created_at", {
          foreignTable: "chat_messages",
          ascending: false,
        })
        .limit(1, { foreignTable: "chat_messages" });

      if (error) return { success: false, error: error.message };
      return mockSuccess((data ?? []).map(mapSupabaseChatThread));
    }

    const threads = localChatThreads
      .filter(
        (item) =>
          item.buyerId === currentUser.id || item.sellerId === currentUser.id,
      )
      .map((item) => updateLocalThreadSnapshot(item.id) ?? item)
      .sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt));

    return mockSuccess(threads);
  },
  getOrCreateProductThread: async (productId: string) => {
    if (USE_SUPABASE) {
      const currentProfileId = await getSupabaseCurrentProfileId();
      if (!currentProfileId)
        return { success: false, error: "Not authenticated" };

      const productRes = await supabase
        .from("products")
        .select(
          `
          id,
          title,
          status,
          seller_id,
          city,
          product_images(image_url, is_thumbnail),
          seller:profiles!products_seller_id_fkey(
            id,
            full_name,
            is_verified,
            avatar_url,
            seller_profile:seller_profiles(shop_name, rating_average, verification_status)
          )
        `,
        )
        .eq("id", productId)
        .maybeSingle();

      if (productRes.error)
        return { success: false, error: productRes.error.message };
      if (!productRes.data)
        return { success: false, error: "Product not found" };
      if (productRes.data.seller_id === currentProfileId)
        return {
          success: false,
          error: "You cannot start a chat with your own listing.",
        };
      if (!["ACTIVE", "SOLD"].includes(productRes.data.status))
        return {
          success: false,
          error: "This listing is not available for chat.",
        };

      const blockRes = await getSupabaseBlockBetween(
        currentProfileId,
        productRes.data.seller_id,
      );
      if (blockRes.blocked)
        return {
          success: false,
          error: "Messaging is unavailable for this member.",
        };

      const existing = await supabase
        .from("chat_threads")
        .select("id")
        .eq("product_id", productId)
        .eq("buyer_id", currentProfileId)
        .eq("seller_id", productRes.data.seller_id)
        .maybeSingle();

      if (existing.error)
        return { success: false, error: existing.error.message };
      if (existing.data?.id) return getSupabaseChatThreadById(existing.data.id);

      const created = await supabase
        .from("chat_threads")
        .insert({
          product_id: productId,
          buyer_id: currentProfileId,
          seller_id: productRes.data.seller_id,
          status: "ACTIVE",
        })
        .select("id")
        .single();

      if (created.error)
        return { success: false, error: created.error.message };

      await supabase.from("chat_messages").insert({
        thread_id: created.data.id,
        sender_id: currentProfileId,
        message_type: "SYSTEM",
        message:
          "This conversation is monitored for safety. Stay in Bazaar and do not share phone numbers or external payment details.",
        sanitized_message:
          "This conversation is monitored for safety. Stay in Bazaar and do not share phone numbers or external payment details.",
      });

      return getSupabaseChatThreadById(created.data.id);
    }
    return ensureLocalProductThread(productId);
  },
  getOrCreateThread: async (orderId: string) => {
    if (USE_SUPABASE) {
      const existing = await supabase
        .from("chat_threads")
        .select("id")
        .eq("order_id", orderId)
        .maybeSingle();
      if (existing.error)
        return { success: false, error: existing.error.message };
      if (existing.data?.id) return getSupabaseChatThreadById(existing.data.id);

      const order = await supabase
        .from("orders")
        .select("id, buyer_id, seller_id, order_items(product_id)")
        .eq("id", orderId)
        .maybeSingle();
      if (order.error) return { success: false, error: order.error.message };
      if (!order.data) return { success: false, error: "Order not found" };

      const productId = Array.isArray(order.data.order_items)
        ? order.data.order_items[0]?.product_id
        : undefined;
      const currentProfileId = await getSupabaseCurrentProfileId();
      if (!currentProfileId)
        return { success: false, error: "Not authenticated" };
      if (
        ![order.data.buyer_id, order.data.seller_id].includes(currentProfileId)
      )
        return { success: false, error: "Forbidden" };

      const created = await supabase
        .from("chat_threads")
        .insert({
          product_id: productId ?? null,
          order_id: order.data.id,
          buyer_id: order.data.buyer_id,
          seller_id: order.data.seller_id,
          status: "ACTIVE",
        })
        .select("id")
        .single();

      if (created.error)
        return { success: false, error: created.error.message };
      return getSupabaseChatThreadById(created.data.id);
    }
    return {
      success: false,
      error: "Chat is only available with Supabase mode.",
    };
  },
  listMessages: async (threadId: string) => {
    if (threadId.startsWith("product-thread-")) {
      return mockSuccess(getThreadMessages(threadId));
    }
    if (USE_SUPABASE) {
      const { data, error } = await supabase
        .from("chat_messages")
        .select(
          `
          id,
          thread_id,
          sender_id,
          message,
          sanitized_message,
          message_type,
          is_read,
          is_masked,
          is_flagged,
          flag_reason,
          offer_amount,
          offer_status,
          created_at,
          sender:profiles!chat_messages_sender_id_fkey(id, full_name)
        `,
        )
        .eq("thread_id", threadId)
        .order("created_at", { ascending: true });
      if (error) return { success: false, error: error.message };
      return mockSuccess((data ?? []).map(mapSupabaseChatMessage));
    }
    return {
      success: false,
      error: "Chat is only available with Supabase mode.",
    };
  },
  sendMessage: async (threadId: string, message: string) => {
    const checked = inspectOutgoingChatMessage(message);
    if (!checked.allowed) return { success: false, error: checked.message };

    if (threadId.startsWith("product-thread-")) {
      const currentUser = await getCurrentMarketplaceUser();
      if (!currentUser) return { success: false, error: "Not authenticated" };
      const rate = consumeChatRateLimit(currentUser.id);
      if (!rate.allowed) return { success: false, error: rate.message };

      const next: ChatMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        threadId,
        senderId: currentUser.id,
        senderName: currentUser.name,
        message: checked.sanitized,
        isRead: false,
        createdAt: new Date().toISOString(),
        kind: "TEXT",
        isFlagged: checked.isFlagged,
        flagReason: checked.flagReason,
        isMasked: false,
      };
      localChatMessages.push(next);
      updateLocalThreadSnapshot(threadId);
      return mockSuccess(next);
    }
    if (USE_SUPABASE) {
      const currentProfileId = await getSupabaseCurrentProfileId();
      if (!currentProfileId)
        return { success: false, error: "Not authenticated" };
      const rate = consumeChatRateLimit(currentProfileId);
      if (!rate.allowed) return { success: false, error: rate.message };

      const threadRes = await getSupabaseChatThreadById(threadId);
      if (!threadRes.success || !threadRes.data)
        return { success: false, error: threadRes.error };
      if (threadRes.data.status !== "ACTIVE")
        return {
          success: false,
          error: "Messaging is disabled for this conversation.",
        };

      const { data, error } = await supabase
        .from("chat_messages")
        .insert({
          thread_id: threadId,
          sender_id: currentProfileId,
          message: checked.normalized,
          sanitized_message: checked.sanitized,
          message_type: "TEXT",
          is_flagged: checked.isFlagged,
          flag_reason: checked.flagReason ?? null,
        })
        .select(
          `
          id,
          thread_id,
          sender_id,
          message,
          sanitized_message,
          message_type,
          is_read,
          is_masked,
          is_flagged,
          flag_reason,
          offer_amount,
          offer_status,
          created_at,
          sender:profiles!chat_messages_sender_id_fkey(id, full_name)
        `,
        )
        .single();

      if (error) return { success: false, error: error.message };

      return mockSuccess(mapSupabaseChatMessage(data));
    }
    return {
      success: false,
      error: "Chat is only available with Supabase mode.",
    };
  },
  markThreadRead: async (threadId: string) => {
    if (threadId.startsWith("product-thread-")) {
      const currentUser = await getCurrentMarketplaceUser();
      if (!currentUser) return { success: false, error: "Not authenticated" };
      localChatMessages.forEach((item) => {
        if (item.threadId === threadId && item.senderId !== currentUser.id)
          item.isRead = true;
      });
      return { success: true };
    }
    if (USE_SUPABASE) {
      const currentProfileId = await getSupabaseCurrentProfileId();
      if (!currentProfileId)
        return { success: false, error: "Not authenticated" };
      const threadRes = await getSupabaseChatThreadById(threadId);
      if (!threadRes.success || !threadRes.data)
        return { success: false, error: threadRes.error };
      const { error } = await supabase
        .from("chat_messages")
        .update({ is_read: true })
        .eq("thread_id", threadId)
        .neq("sender_id", currentProfileId);
      if (error) return { success: false, error: error.message };

      const readColumn =
        currentProfileId === threadRes.data.buyerId
          ? "buyer_last_read_at"
          : "seller_last_read_at";
      const updateRes = await supabase
        .from("chat_threads")
        .update({ [readColumn]: new Date().toISOString() })
        .eq("id", threadId);

      return updateRes.error
        ? { success: false, error: updateRes.error.message }
        : { success: true };
    }
    return {
      success: false,
      error: "Chat is only available with Supabase mode.",
    };
  },
  sendOffer: async (threadId: string, amount: number) => {
    const currentUser = await getCurrentMarketplaceUser();
    if (!currentUser) return { success: false, error: "Not authenticated" };

    if (USE_SUPABASE && !threadId.startsWith("product-thread-")) {
      const currentProfileId = await getSupabaseCurrentProfileId();
      if (!currentProfileId)
        return { success: false, error: "Not authenticated" };
      const threadRes = await getSupabaseChatThreadById(threadId);
      if (!threadRes.success || !threadRes.data)
        return { success: false, error: threadRes.error };
      if (threadRes.data.status !== "ACTIVE")
        return {
          success: false,
          error: "Messaging is disabled for this conversation.",
        };
      if (currentProfileId !== threadRes.data.buyerId)
        return { success: false, error: "Only the buyer can send an offer." };

      const { data, error } = await supabase
        .from("chat_messages")
        .insert({
          thread_id: threadId,
          sender_id: currentProfileId,
          message: `Offer sent for ETB ${Number(amount).toLocaleString()}.`,
          sanitized_message: `Offer sent for ETB ${Number(amount).toLocaleString()}.`,
          message_type: "OFFER",
          offer_amount: Number(amount),
          offer_status: "PENDING",
        })
        .select(
          `
          id,
          thread_id,
          sender_id,
          message,
          sanitized_message,
          message_type,
          is_read,
          is_masked,
          is_flagged,
          flag_reason,
          offer_amount,
          offer_status,
          created_at,
          sender:profiles!chat_messages_sender_id_fkey(id, full_name)
        `,
        )
        .single();

      if (error) return { success: false, error: error.message };
      return mockSuccess(mapSupabaseChatMessage(data));
    }

    const thread = localChatThreads.find((item) => item.id === threadId);
    if (!thread) return { success: false, error: "Thread not found" };

    const message: ChatMessage = {
      id: `offer-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      threadId,
      senderId: currentUser.id,
      senderName: currentUser.name,
      message: `Offer sent for ${amount}`,
      isRead: false,
      createdAt: new Date().toISOString(),
      kind: "OFFER",
      offer: {
        amount: Number(amount),
        status: "PENDING",
        buyerId: thread.buyerId,
        sellerId: thread.sellerId,
      },
    };
    localChatMessages.push(message);
    updateLocalThreadSnapshot(threadId);
    return mockSuccess(message);
  },
  respondToOffer: async (
    threadId: string,
    messageId: string,
    action: "accept" | "decline",
  ) => {
    const currentUser = await getCurrentMarketplaceUser();
    if (!currentUser) return { success: false, error: "Not authenticated" };

    if (USE_SUPABASE && !threadId.startsWith("product-thread-")) {
      const currentProfileId = await getSupabaseCurrentProfileId();
      if (!currentProfileId)
        return { success: false, error: "Not authenticated" };
      const threadRes = await getSupabaseChatThreadById(threadId);
      if (!threadRes.success || !threadRes.data)
        return { success: false, error: threadRes.error };
      if (currentProfileId !== threadRes.data.sellerId)
        return {
          success: false,
          error: "Only the seller can respond to this offer.",
        };

      const updateRes = await supabase
        .from("chat_messages")
        .update({
          offer_status: action === "accept" ? "ACCEPTED" : "DECLINED",
          is_read: false,
        })
        .eq("id", messageId)
        .eq("thread_id", threadId)
        .eq("message_type", "OFFER")
        .select(
          `
          id,
          thread_id,
          sender_id,
          message,
          sanitized_message,
          message_type,
          is_read,
          is_masked,
          is_flagged,
          flag_reason,
          offer_amount,
          offer_status,
          created_at,
          sender:profiles!chat_messages_sender_id_fkey(id, full_name)
        `,
        )
        .maybeSingle();

      if (updateRes.error)
        return { success: false, error: updateRes.error.message };
      if (!updateRes.data) return { success: false, error: "Offer not found" };

      await supabase.from("chat_messages").insert({
        thread_id: threadId,
        sender_id: currentProfileId,
        message_type: "SYSTEM",
        message:
          action === "accept"
            ? `Offer accepted for ETB ${Number(updateRes.data.offer_amount ?? 0).toLocaleString()}. Buyer can continue to checkout.`
            : "Offer declined.",
        sanitized_message:
          action === "accept"
            ? `Offer accepted for ETB ${Number(updateRes.data.offer_amount ?? 0).toLocaleString()}. Buyer can continue to checkout.`
            : "Offer declined.",
      });

      return mockSuccess(mapSupabaseChatMessage(updateRes.data));
    }

    const thread = localChatThreads.find((item) => item.id === threadId);
    if (!thread) return { success: false, error: "Thread not found" };

    const message = localChatMessages.find(
      (item) =>
        item.id === messageId &&
        item.threadId === threadId &&
        item.kind === "OFFER" &&
        item.offer,
    );
    if (!message?.offer) return { success: false, error: "Offer not found" };
    if (currentUser.id !== thread.sellerId)
      return {
        success: false,
        error: "Only the seller can respond to this offer",
      };

    message.offer = {
      ...message.offer,
      status: action === "accept" ? "ACCEPTED" : "DECLINED",
    };
    message.isRead = false;

    localChatMessages.push({
      id: `sys-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      threadId,
      senderId: "system",
      senderName: "Bazaar",
      message:
        action === "accept"
          ? `Offer accepted for ${message.offer.amount}. Buyer can complete checkout now.`
          : `Offer declined.`,
      isRead: false,
      createdAt: new Date().toISOString(),
      kind: "SYSTEM",
    });
    updateLocalThreadSnapshot(threadId);
    return mockSuccess(message);
  },
  reportThread: async (
    threadId: string,
    reason: string,
    details?: string,
    messageId?: string,
  ) => {
    if (USE_SUPABASE) {
      const currentProfileId = await getSupabaseCurrentProfileId();
      if (!currentProfileId)
        return { success: false, error: "Not authenticated" };
      const threadRes = await getSupabaseChatThreadById(threadId);
      if (!threadRes.success || !threadRes.data)
        return { success: false, error: threadRes.error };
      const reportedUserId =
        currentProfileId === threadRes.data.buyerId
          ? threadRes.data.sellerId
          : threadRes.data.buyerId;
      const { error } = await supabase.from("chat_reports").insert({
        reporter_id: currentProfileId,
        thread_id: threadId,
        message_id: messageId ?? null,
        reported_user_id: reportedUserId,
        reason,
        details: details ?? null,
      });
      return error
        ? { success: false, error: error.message }
        : { success: true };
    }
    return { success: true };
  },
  blockParticipant: async (threadId: string, reason?: string) => {
    const currentUser = await getCurrentMarketplaceUser();
    if (!currentUser) return { success: false, error: "Not authenticated" };

    if (USE_SUPABASE && !threadId.startsWith("product-thread-")) {
      const currentProfileId = await getSupabaseCurrentProfileId();
      if (!currentProfileId)
        return { success: false, error: "Not authenticated" };
      const threadRes = await getSupabaseChatThreadById(threadId);
      if (!threadRes.success || !threadRes.data)
        return { success: false, error: threadRes.error };
      const blockedId =
        currentProfileId === threadRes.data.buyerId
          ? threadRes.data.sellerId
          : threadRes.data.buyerId;

      const blockInsert = await supabase.from("chat_participant_blocks").upsert(
        {
          blocker_id: currentProfileId,
          blocked_id: blockedId,
          reason: reason ?? "Blocked from marketplace chat",
        },
        { onConflict: "blocker_id,blocked_id" },
      );
      if (blockInsert.error)
        return { success: false, error: blockInsert.error.message };

      const threadUpdate = await supabase
        .from("chat_threads")
        .update({ status: "BLOCKED" })
        .eq("id", threadId);
      return threadUpdate.error
        ? { success: false, error: threadUpdate.error.message }
        : { success: true };
    }

    const thread = localChatThreads.find((item) => item.id === threadId);
    if (thread) thread.status = "BLOCKED";
    return { success: true };
  },
  archiveThread: async (threadId: string) => {
    if (USE_SUPABASE && !threadId.startsWith("product-thread-")) {
      const { error } = await supabase
        .from("chat_threads")
        .update({ status: "ARCHIVED" })
        .eq("id", threadId);
      return error
        ? { success: false, error: error.message }
        : { success: true };
    }
    const thread = localChatThreads.find((item) => item.id === threadId);
    if (thread) thread.status = "ARCHIVED";
    return { success: true };
  },
};

// ── Types ─────────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  name: string;
  email: string;
  role: "CUSTOMER" | "ADMIN";
  avatarUrl?: string;
  isVerified: boolean;
  phone?: string;
  accountType?: MarketplaceAccountType;
  shopName?: string;
  shopBio?: string;
  shopCity?: string;
  shopPhone?: string;
  shopRegion?: string;
  shopSubcity?: string;
  shopArea?: string;
  shopLandmark?: string;
  shopStreet?: string;
  shopPostalCode?: string;
  shopLat?: number | null;
  shopLng?: number | null;
  ratingAverage?: number;
  totalSales?: number;
  verificationStatus?: string;
  isActive?: boolean;
  createdAt?: string;
}

export interface SellerLocationProfile {
  sellerId: string;
  shopName?: string;
  shopPhone?: string;
  country?: string;
  region?: string;
  city?: string;
  subcity?: string;
  area?: string;
  landmark?: string;
  street?: string;
  postalCode?: string;
  shopLat?: number | null;
  shopLng?: number | null;
  formattedAddress?: string;
}

export interface ProductListItem {
  id: string;
  title: string;
  slug: string;
  price: number;
  originalPrice?: number;
  discount: number;
  condition: string;
  city?: string;
  status: string;
  rating: number;
  reviewCount: number;
  createdAt?: string;
  pickupLat?: number | null;
  pickupLng?: number | null;
  pickupAddress?: string;
  pickupSubcity?: string;
  weightKg?: number;
  fragile?: boolean;
  deliveryAvailable?: boolean;
  deliveryMethods?: EthiopiaDeliveryMethod[];
  images: { url: string; isThumbnail: boolean }[];
  seller: {
    id: string;
    name: string;
    shopName?: string;
    ratingAverage: number;
  };
  category: { id: string; name: string };
  _count?: { favorites: number };
}

export interface ProductDetail extends ProductListItem {
  description: string;
  stock: number;
  tags: string[];
  specs?: Record<string, string>;
  reviews: ReviewItem[];
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description?: string;
  _count: { products: number };
}

export interface Order {
  id: string;
  status: string;
  totalAmount: number;
  subtotal: number;
  platformFee: number;
  sellerAmount: number;
  createdAt: string;
  deliveryMethod?: EthiopiaDeliveryMethod;
  buyerLat?: number | null;
  buyerLng?: number | null;
  zoneType?: EthiopiaZoneType;
  deliveryEta?: string;
  deliveryFee?: number;
  weightFee?: number;
  fragileFee?: number;
  deliveryBreakdown?: ShippingQuoteBreakdown | Record<string, unknown>;
  assignedRiderId?: string | null;
  trackingCode?: string | null;
  buyer: { id: string; name: string; email: string };
  seller: { id: string; name: string; shopName?: string; email: string };
  items: OrderItem[];
  payment?: { status: string; paidAt?: string };
  delivery?: DeliveryItem;
  dispute?: DisputeItem;
  review?: ReviewItem;
  escrow?: { status: string };
  payout?: { status: string; netAmount: number };
}

export interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  product: ProductListItem & { description: string };
}

export interface DisputeItem {
  id: string;
  orderId: string;
  reason: string;
  description: string;
  evidenceUrls: string[];
  status: string;
  resolutionNotes?: string;
  createdAt: string;
}

export interface ReviewItem {
  id: string;
  productId: string;
  rating: number;
  comment?: string;
  helpful: number;
  createdAt: string;
  reviewer: { id: string; name: string; avatarUrl?: string };
}

export interface FavoriteItem {
  id: string;
  productId: string;
  product: ProductListItem;
}

export interface DeliveryItem {
  id: string;
  orderId: string;
  productTitle?: string;
  productImage?: string;
  status: string;
  buyerName?: string;
  buyerPhone?: string;
  sellerName?: string;
  sellerShop?: string;
  sellerPhone?: string;
  sellerAddress?: string;
  sellerCity?: string;
  notes?: string;
  courier?: string;
  contactMethod?: "phone" | "whatsapp" | "email";
  courierRef?: string;
  deliveryAddress?: string;
  deliveryCity?: string;
  eta?: string;
  zoneType?: EthiopiaZoneType;
  assignedRiderId?: string | null;
  trackingCode?: string | null;
  statusHistory: { status: string; note?: string; createdAt: string }[];
  order?: Order;
}

export interface AdminDashboard {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  pendingDisputes: number;
  pendingDeliveries: number;
  pendingPayouts: number;
  recentOrders: Order[];
}

export interface ChatThread {
  id: string;
  orderId?: string;
  productId?: string;
  buyerId: string;
  sellerId: string;
  buyerName?: string;
  sellerName?: string;
  productTitle?: string;
  productImage?: string;
  status?: "ACTIVE" | "BLOCKED" | "ARCHIVED" | "CLOSED";
  safetyFlagCount?: number;
  sellerVerified?: boolean;
  sellerRating?: number;
  updatedAt: string;
  createdAt: string;
  lastMessage?: ChatMessage;
}

export type ChatOfferStatus = "PENDING" | "ACCEPTED" | "DECLINED";

export interface ChatOffer {
  amount: number;
  status: ChatOfferStatus;
  buyerId?: string;
  sellerId?: string;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  senderId: string;
  senderName?: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  kind?: "TEXT" | "OFFER" | "SYSTEM" | "SAFETY_WARNING";
  isFlagged?: boolean;
  flagReason?: string;
  isMasked?: boolean;
  offer?: ChatOffer;
}
