import { EthiopiaZoneType, ShippingQuote, ShippingQuoteBreakdown, ShippingQuoteInput } from '../types';

const SAME_SUBCITY_FEE = 80;
const NEARBY_SUBCITY_FEE = 120;
const FAR_ADDIS_FEE = 180;
const FRAGILE_FEE = 50;

const ADDIS_NEIGHBORS: Record<string, string[]> = {
  Arada: ['Kirkos', 'Addis Ketema', 'Yeka'],
  'Addis Ketema': ['Arada', 'Lideta', 'Kolfe Keranio'],
  Bole: ['Yeka', 'Kirkos', 'Nifas Silk-Lafto'],
  Gullele: ['Yeka', 'Arada', 'Kolfe Keranio'],
  Kirkos: ['Bole', 'Arada', 'Lideta', 'Nifas Silk-Lafto'],
  Lideta: ['Kirkos', 'Kolfe Keranio', 'Addis Ketema'],
  'Nifas Silk-Lafto': ['Bole', 'Kirkos', 'Kolfe Keranio'],
  'Kolfe Keranio': ['Lideta', 'Nifas Silk-Lafto', 'Addis Ketema', 'Gullele'],
  Yeka: ['Bole', 'Arada', 'Gullele'],
};

export function calculateDistanceKm(fromLat: number, fromLng: number, toLat: number, toLng: number): number {
  const toRadians = (value: number) => (value * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRadians(toLat - fromLat);
  const dLng = toRadians(toLng - fromLng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(fromLat)) * Math.cos(toRadians(toLat)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((earthRadiusKm * c).toFixed(1));
}

export function getZoneType(
  buyerCity?: string,
  buyerSubcity?: string,
  sellerCity?: string,
  sellerSubcity?: string
): EthiopiaZoneType {
  if (!buyerCity || !sellerCity) return 'outside_addis_custom';
  if (buyerCity.toLowerCase() !== 'addis ababa' || sellerCity.toLowerCase() !== 'addis ababa') {
    return 'outside_addis_custom';
  }

  if (buyerSubcity && sellerSubcity && buyerSubcity === sellerSubcity) {
    return 'same_subcity';
  }

  if (buyerSubcity && sellerSubcity) {
    const sellerNeighbors = ADDIS_NEIGHBORS[sellerSubcity] ?? [];
    if (sellerNeighbors.includes(buyerSubcity)) {
      return 'nearby_subcity';
    }
  }

  return 'far_addis_route';
}

export function getBaseZoneFee(zoneType: EthiopiaZoneType): number {
  switch (zoneType) {
    case 'same_subcity':
      return SAME_SUBCITY_FEE;
    case 'nearby_subcity':
      return NEARBY_SUBCITY_FEE;
    case 'far_addis_route':
      return FAR_ADDIS_FEE;
    case 'outside_addis_custom':
    default:
      return 0;
  }
}

export function getWeightFee(weightKg = 0): number {
  if (weightKg <= 2) return 0;
  if (weightKg <= 5) return 40;
  if (weightKg <= 10) return 80;
  return 120;
}

export function getFragileFee(fragile = false): number {
  return fragile ? FRAGILE_FEE : 0;
}

export function getEstimatedDeliveryTime(
  zoneType: EthiopiaZoneType,
  deliveryMethod: ShippingQuoteInput['deliveryMethod']
): string {
  if (deliveryMethod === 'meet_up') return 'Arrange with seller';
  if (deliveryMethod === 'third_party_courier') return 'Quoted after review';
  if (deliveryMethod === 'seller_delivers') {
    return zoneType === 'outside_addis_custom' ? '1-2 days' : 'Same day';
  }
  switch (zoneType) {
    case 'same_subcity':
      return '1-3 hours';
    case 'nearby_subcity':
      return '2-4 hours';
    case 'far_addis_route':
      return '4-8 hours';
    case 'outside_addis_custom':
    default:
      return 'Admin review required';
  }
}

export function buildShippingQuote(input: ShippingQuoteInput): ShippingQuote {
  const distanceKm =
    input.sellerLat != null && input.sellerLng != null
      ? calculateDistanceKm(input.buyerLat, input.buyerLng, input.sellerLat, input.sellerLng)
      : 0;

  if (input.deliveryMethod === 'meet_up') {
    return {
      distanceKm,
      zoneType: getZoneType(input.buyerCity, input.buyerSubcity, input.sellerCity, input.sellerSubcity),
      deliveryFee: 0,
      eta: 'Coordinate directly with seller',
      breakdown: {
        baseZoneFee: 0,
        weightFee: 0,
        fragileFee: 0,
      },
    };
  }

  const zoneType = getZoneType(input.buyerCity, input.buyerSubcity, input.sellerCity, input.sellerSubcity);
  const breakdown: ShippingQuoteBreakdown = {
    baseZoneFee: getBaseZoneFee(zoneType),
    weightFee: getWeightFee(input.weightKg),
    fragileFee: getFragileFee(input.fragile),
  };

  return {
    distanceKm,
    zoneType,
    deliveryFee: breakdown.baseZoneFee + breakdown.weightFee + breakdown.fragileFee,
    eta: getEstimatedDeliveryTime(zoneType, input.deliveryMethod),
    breakdown,
  };
}
