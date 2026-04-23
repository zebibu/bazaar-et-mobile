/**
 * images.ts — Bazaar.ET Remote Image URLs
 *
 * All photos sourced from Unsplash (free-to-use licence).
 * Resize hints appended via Unsplash API (w=800 for banners, w=400 for cards).
 *
 * When the Cloudinary integration is complete, swap these with your
 * Cloudinary transformation URLs.
 */
// ── Unsplash photo IDs (from fetch results) ──────────────────────────────────
export const Images = {

  // ── Onboarding slides ──────────────────────────────────────────────────────
  onboarding: {
    /** Slide 1 – Shop with Confidence (Ethiopian marketplace) */
    slide1: 'https://images.unsplash.com/photo-1771495604392-2008757fb32a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxFdGhpb3BpYW4lMjBtYXJrZXRwbGFjZSUyMHNob3BwaW5nJTIwbW9kZXJufGVufDF8fHx8MTc3Mzc1NjUzNHww&ixlib=rb-4.1.0&q=80&w=800',
    /** Slide 2 – Sell & Earn More (Ethiopian entrepreneur) */
    slide2: 'https://images.unsplash.com/photo-1633980990916-74317cba1ea3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxFdGhpb3BpYW4lMjBlbnRyZXByZW5ldXIlMjBzZWxsZXIlMjBidXNpbmVzc3xlbnwxfHx8fDE3NzM3NTY1MzV8MA&ixlib=rb-4.1.0&q=80&w=800',
    /** Slide 3 – Protected by Escrow (delivery / courier) */
    slide3: 'https://images.unsplash.com/photo-1711852700869-17004fc26e44?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYWNrYWdlJTIwZGVsaXZlcnklMjBjb3VyaWVyJTIwZXNjcm93JTIwc2VjdXJlfGVufDF8fHx8MTc3Mzc1NjUzNXww&ixlib=rb-4.1.0&q=80&w=800',
    /** Slide 4 – Made for Ethiopia (Addis Ababa city) */
    slide4: 'https://images.unsplash.com/photo-1771495604385-0945b2330541?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxBZGRpcyUyMEFiYWJhJTIwRXRoaW9waWElMjBjaXR5JTIwbW9kZXJufGVufDF8fHx8MTc3Mzc1NjUzNnww&ixlib=rb-4.1.0&q=80&w=800',
  },

  // ── Home screen banners ────────────────────────────────────────────────────
  banners: [
    {
      id: 'b1',
      title: 'Shop the Latest Electronics',
      subtitle: 'Up to 40% off top brands',
      cta: 'Shop Now',
      image: 'https://images.unsplash.com/photo-1768137348738-ce11911f54f6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzbWFydHBob25lJTIwZWxlY3Ryb25pY3MlMjBzdG9yZSUyMHByb2R1Y3RzfGVufDF8fHx8MTc3Mzc1NjUzNnww&ixlib=rb-4.1.0&q=80&w=800',
      route: '/(profile)/products/index' as const,
      overlay: 'rgba(3,61,20,0.55)' as const,
    },
    {
      id: 'b2',
      title: 'African Fashion Arrivals',
      subtitle: 'Handcrafted, Ethiopian-made',
      cta: 'Explore',
      image: 'https://images.unsplash.com/photo-1763256293894-33a149cd9fc7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxBZnJpY2FuJTIwZmFzaGlvbiUyMGNsb3RoaW5nJTIwY29sb3JmdWx8ZW58MXx8fHwxNzczNzU2NTM3fDA&ixlib=rb-4.1.0&q=80&w=800',
      route: '/(profile)/products/index' as const,
      overlay: 'rgba(90,20,70,0.50)' as const,
    },
    {
      id: 'b3',
      title: 'Fresh Food & Groceries',
      subtitle: 'Ethiopian spices & produce delivered',
      cta: 'Order Now',
      image: 'https://images.unsplash.com/photo-1692672166630-0bbbbf30e860?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxFdGhpb3BpYW4lMjBmb29kJTIwc3BpY2VzJTIwZnJlc2glMjBtYXJrZXR8ZW58MXx8fHwxNzczNzU2NTM3fDA&ixlib=rb-4.1.0&q=80&w=800',
      route: '/(profile)/products/index' as const,
      overlay: 'rgba(80,40,0,0.50)' as const,
    },
    {
      id: 'b4',
      title: 'Start Selling Today',
      subtitle: 'List for free · Pay 5% only on sale',
      cta: 'Become a Seller',
      image: 'https://images.unsplash.com/photo-1638191646677-707fca49a03e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvbmxpbmUlMjBzaG9wcGluZyUyMGNhcnQlMjBwYXltZW50JTIwc3VjY2Vzc3xlbnwxfHx8fDE3NzM3NTY1NDV8MA&ixlib=rb-4.1.0&q=80&w=800',
      route: '/(auth)/register' as const,
      overlay: 'rgba(3,61,20,0.60)' as const,
    },
  ],

  // ── Category images ────────────────────────────────────────────────────────
  categories: {
    phones:      'https://images.unsplash.com/photo-1768137348738-ce11911f54f6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200',
    laptops:     'https://images.unsplash.com/photo-1658124974726-d96bc44783cf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200',
    tablets:     'https://images.unsplash.com/photo-1768137348738-ce11911f54f6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200',
    cameras:     'https://images.unsplash.com/photo-1532272278764-53cd1fe53f72?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200',
    audio:       'https://images.unsplash.com/photo-1640300065113-738f2abb8ba6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200',
    gaming:      'https://images.unsplash.com/photo-1695028644151-1ec92bae9fb0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200',
    wearables:   'https://images.unsplash.com/photo-1758348844355-2ef28345979d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200',
    accessories: 'https://images.unsplash.com/photo-1768137348738-ce11911f54f6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200',
    fashion:     'https://images.unsplash.com/photo-1763256293894-33a149cd9fc7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200',
    food:        'https://images.unsplash.com/photo-1692672166630-0bbbbf30e860?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200',
    home:        'https://images.unsplash.com/photo-1617364852223-75f57e78dc96?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200',
    default:     'https://images.unsplash.com/photo-1638191646677-707fca49a03e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=200',
  } as Record<string, string>,

  // ── App logo / brand ───────────────────────────────────────────────────────
  heroBg: 'https://images.unsplash.com/photo-1712145078469-4c4ec081834f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
} as const;

export type BannerItem = (typeof Images.banners)[number];
