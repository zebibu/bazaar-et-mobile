# Bazaar.ET Mobile — Assets & Image Setup

## Step 1 — Generate local PNG assets (required for Expo to start)

```bash
cd mobile-app
node scripts/generate-assets.js
```

This creates in `./assets/`:
| File | Size | Description |
|---|---|---|
| `icon.png` | 1024×1024 | App icon — green gradient + gold "B" badge |
| `adaptive-icon.png` | 1024×1024 | Android adaptive layer |
| `splash.png` | 1242×2688 | Portrait splash with BAZAAR wordmark + flag colours |
| `favicon.png` | 64×64 | Web tab icon |
| `placeholder.png` | 400×300 | Offline product image fallback |

## Step 2 — Start the development server (no login needed)

```bash
npx expo start --go
# Scan QR code with Expo Go app
```

## Image system

All remote images are defined in `src/constants/images.ts`:

```ts
import { Images } from '../constants/images';

// Onboarding
Images.onboarding.slide1  // Ethiopian marketplace photo
Images.onboarding.slide2  // Seller / entrepreneur
Images.onboarding.slide3  // Delivery / escrow
Images.onboarding.slide4  // Addis Ababa city

// Auto-scrolling home banners (4 slides)
Images.banners            // Array of { id, title, subtitle, cta, image, route, overlay }

// Category thumbnails (keyed by slug)
Images.categories.phones
Images.categories.laptops
Images.categories.audio
// … etc.

// Fallback for products with no uploaded image
Images.productPlaceholder
```

## Screens updated

| Screen | What changed |
|---|---|
| `app/onboarding.tsx` | Real full-bleed Unsplash photos + gradient overlay per slide |
| `app/(buyer)/home.tsx` | `BannerSlider` hero + category image chips + trust badges |
| `src/components/shared/BannerSlider.tsx` | **New** — auto-scrolling 4-slide banner |
| `src/components/shared/ProductCard.tsx` | Remote Unsplash placeholder instead of broken local asset |
| `src/components/shared/EmptyState.tsx` | Contextual Unsplash illustration per screen type |

## Replacing with production assets

1. Open Figma → export your brand icon as 1024×1024 PNG → replace `assets/icon.png`
2. Upload product photos via the Cloudinary integration in `src/services/api.ts`
3. Update `src/constants/images.ts` with your Cloudinary base URL
