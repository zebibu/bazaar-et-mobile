# Bazaar.ET — React Native Frontend App

Ethiopia's peer-to-peer marketplace mobile frontend. Built with **Expo SDK 54** + **Expo Router 6**.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native 0.81 + Expo SDK 54 |
| Navigation | Expo Router 6 (file-based routing) |
| Language | TypeScript 5.3 |
| Auth Storage | `expo-secure-store` (JWT tokens) |
| Images | `expo-image` (CDN-cached, fast) |
| Gradients | `expo-linear-gradient` |
| Icons | `@expo/vector-icons` (Ionicons) |
| State | React Context (AppContext + LanguageContext) |
| API | Supabase-first client access with mock-mode fallback |
| Builds | EAS Build (Expo Application Services) |
| OTA Updates | EAS Update |

---

## Folder Structure

```
mobile-app/
├── app/                          # Expo Router screens (file-based routing)
│   ├── _layout.tsx               # Root layout — wraps all screens in providers
│   ├── index.tsx                 # Entry redirect (→ onboarding / role dashboard)
│   ├── onboarding.tsx            # 4-slide onboarding carousel
│   ├── (auth)/
│   │   ├── login.tsx             # Sign in with demo quick-login chips
│   │   ├── register.tsx          # 2-step role-select + details registration
│   │   └── forgot-password.tsx
│   ├── (buyer)/                  # Bottom tab navigator (5 tabs)
│   │   ├── home.tsx              # Hero, categories, hot deals, featured products
│   │   ├── products/
│   │   │   ├── index.tsx         # Searchable, filterable, infinite-scroll product grid
│   │   │   └── [id].tsx          # Product detail — images, specs, reviews, cart
│   │   ├── cart.tsx              # Cart with ETB summary + checkout CTA
│   │   ├── orders/
│   │   │   ├── index.tsx         # All buyer orders
│   │   │   └── [id].tsx          # Order detail with progress tracker + actions
│   │   ├── favorites.tsx         # Wishlist grid
│   │   ├── checkout.tsx          # 2-step checkout: address → payment
│   │   ├── disputes.tsx          # Open/view disputes
│   │   └── profile.tsx           # User profile, settings, role switching
│   ├── (seller)/                 # Bottom tab navigator (5 tabs)
│   │   ├── index.tsx             # Seller dashboard — stats, quick actions, recent orders
│   │   ├── products.tsx          # My listings with edit/delete
│   │   ├── new-product.tsx       # Create listing form
│   │   ├── orders.tsx            # Orders received as seller
│   │   ├── payouts.tsx           # Payout history with earned/pending totals
│   │   └── settings.tsx          # Shop profile + preferences
│   └── (admin)/                  # Bottom tab navigator (5 tabs)
│       ├── index.tsx             # Admin dashboard — full platform stats
│       ├── users.tsx             # User management — ban/activate/verify sellers
│       ├── orders.tsx            # All orders — update status
│       ├── disputes.tsx          # All disputes — resolve/escalate
│       └── deliveries.tsx        # Manual delivery tracking system
│
├── src/
│   ├── components/
│   │   ├── shared/
│   │   │   ├── AppButton.tsx     # Btn component — primary/secondary/outline/gold/danger
│   │   │   ├── AppInput.tsx      # Labelled input with icon + password toggle
│   │   │   ├── GradientHeader.tsx # Ethiopian green gradient screen header
│   │   │   ├── ProductCard.tsx   # 2-column product card with favorite button
│   │   │   ├── OrderCard.tsx     # Order summary card with status badge
│   │   │   ├── StatCard.tsx      # KPI stat card with gradient icon
│   │   │   ├── Badge.tsx         # StatusBadge — color-coded status pill
│   │   │   ├── EmptyState.tsx    # Empty list placeholder with CTA
│   │   │   └── NotificationToast.tsx  # Animated global toast overlay
│   │   └── ai/
│   │       └── AIAssistant.tsx   # Floating AI chatbot (Selam) — bottom sheet modal
│   │
│   ├── context/
│   │   ├── AppContext.tsx        # Auth, cart, favorites, notifications
│   │   └── LanguageContext.tsx   # English ↔ Amharic toggle
│   │
│   ├── services/
│   │   └── api.ts                # Full API client — same endpoints as web app
│   │
│   ├── constants/
│   │   ├── colors.ts             # Ethiopian brand palette (greens, gold, red)
│   │   └── i18n.ts               # All EN + AM translations
│   │
│   └── utils/
│       ├── formatETB.ts          # ETB currency formatting (same as web)
│       └── storage.ts            # expo-secure-store token wrapper
│
├── assets/                       # App icon, splash, placeholder image
├── scripts/
│   └── generate-assets.js        # Node script to generate placeholder PNG assets
├── app.json                      # Expo config
├── eas.json                      # EAS Build profiles
├── babel.config.js
├── metro.config.js
├── tsconfig.json
└── package.json
```

---

## Getting Started

### 1. Prerequisites

- Node.js 20+
- `npm install -g expo-cli eas-cli`
- Expo Go app on your phone ([iOS](https://apps.apple.com/app/expo-go/id982107779) / [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))

### 2. Install dependencies

```bash
cd mobile-app
npm install
```

### 3. Configure environment

```bash
cp .env.example .env
# Edit .env — set your Supabase URL and anon key
```

### 4. Generate placeholder assets

```bash
npm install canvas   # dev only
node scripts/generate-assets.js
```

### 5. Start the development server

```bash
npm start
# Scan the QR code with Expo Go
```

### 6. Run on simulators

```bash
npm run ios       # Requires Xcode (macOS only)
npm run android   # Requires Android Studio
```

---

## Building for Production

### Configure EAS

```bash
eas login
eas build:configure   # creates eas.json — already included
```

### Internal preview build (APK for Android testers)

```bash
npm run build:android
# Share the APK link from the EAS dashboard
```

### Production builds

```bash
npm run build:prod   # Builds both iOS + Android
```

### Over-the-Air (OTA) updates (no app store review)

```bash
eas update --branch production --message "Fix cart bug"
```

---

## Authentication Flow

```
App Launch
    ↓
index.tsx checks isAuthLoading
    ↓
No token → /onboarding → /(auth)/login
Token OK  → authApi.me()
    ↓
user.role === 'BUYER'  → /(buyer)/home
user.role === 'SELLER' → /(seller)/
user.role === 'ADMIN'  → /(admin)/
```

Demo accounts (same as web app):
| Role   | Email                  | Password |
|--------|------------------------|----------|
| Buyer  | buyer@bazaar.com       | demo123  |
| Seller | seller@bazaar.com      | demo123  |
| Admin  | admin@bazaar.com       | demo123  |

---

## Brand Identity

| Element | Value |
|---------|-------|
| Primary green | `#033D14` → `#055C1F` → `#078930` |
| Gold accent | `#FCDD09` |
| Ethiopian red | `#EF2118` |
| Currency | Ethiopian Birr (ETB) via `formatETB()` |
| Languages | English 🇬🇧 + Amharic 🇪🇹 |

---

## API Integration

The mobile app uses Supabase directly for the current live data flow.

All API calls go through `/src/services/api.ts` which:

- uses Supabase when `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` are set
- uses mock mode when `EXPO_PUBLIC_USE_MOCK_DATA=true`
- leaves `EXPO_PUBLIC_API_URL` unset for the current frontend-only setup

---

## Key Features

### Buyer
- Onboarding carousel with Ethiopian brand identity
- Home feed: categories, hot deals, featured products
- Infinite-scroll searchable product grid with sort/filter
- Full product detail: images, specs, reviews, escrow info
- Cart with ETB pricing, free shipping logic, platform fee
- 2-step checkout (address → payment method)
- Order tracking with 5-step progress bar
- Wishlist (synced with API)
- Dispute submission + tracking
- English/Amharic language toggle

### Seller
- Dashboard with revenue, orders, products, pending KPIs
- Product listings management (create/edit/delete)
- Payout history with earned vs pending breakdown
- Shop profile editor
- Order management

### Admin
- Full platform KPI dashboard
- User management: ban/activate/verify sellers
- Order status management
- Dispute resolution (resolve/escalate) with notes
- Manual delivery tracking: assign courier, tracking number, status updates

### All roles
- Floating AI Assistant "Selam" — answers questions about Bazaar in EN/AM
- Animated notification toast for all actions
- Secure token storage via `expo-secure-store`
- Deep linking via `bazaar://` scheme

---

## Deployment Checklist

- [ ] Fill in `.env` with real `EXPO_PUBLIC_API_URL`
- [ ] Replace `YOUR_EAS_PROJECT_ID` in `app.json`
- [ ] Generate real app icon + splash with your designer
- [ ] Configure EAS project: `eas build:configure`
- [ ] Set up Apple Developer account (iOS) + Google Play account (Android)
- [ ] Submit builds: `npm run submit:android` / `npm run submit:ios`

---

© 2026 Bazaar.ET — Made in Ethiopia 🇪🇹
