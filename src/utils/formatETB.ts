// ─── Ethiopian Birr Formatting ────────────────────────────────────────────────
// Mirrors the web app's currency.ts exactly.

export const ETB_RATE = 57; // 1 USD ≈ 57 ETB (2025)

export const ETHIOPIAN_CITIES = [
  'Addis Ababa', 'Dire Dawa', 'Bahir Dar', 'Hawassa', 'Mekelle',
  'Adama (Nazret)', 'Jimma', 'Gondar', 'Harar', 'Dessie',
  'Bishoftu', 'Sodo', 'Arba Minch', 'Hosaena', 'Asella',
  'Debre Birhan', 'Debre Markos', 'Woldia', 'Nekemte',
];

/** Convert USD to ETB (numeric, for math) */
export function toETB(usdAmount: number): number {
  return Math.round(usdAmount * ETB_RATE);
}

/**
 * Format a USD amount as ETB string → "ETB 37,293"
 * Prices stored in DB are USD; multiply by rate for display.
 */
export function formatETB(usdAmount: number): string {
  const etb = Math.round(usdAmount * ETB_RATE);
  return `ETB ${etb.toLocaleString('en-ET')}`;
}

/** Format a raw ETB amount (no conversion) → "ETB 5,700" */
export function formatETBRaw(etbAmount: number): string {
  return `ETB ${Math.round(etbAmount).toLocaleString('en-ET')}`;
}

/** Compact format for large amounts → "ETB 1.2M" */
export function formatETBCompact(usdAmount: number): string {
  const etb = Math.round(usdAmount * ETB_RATE);
  if (etb >= 1_000_000) return `ETB ${(etb / 1_000_000).toFixed(1)}M`;
  if (etb >= 1_000)     return `ETB ${(etb / 1_000).toFixed(1)}K`;
  return `ETB ${etb}`;
}
