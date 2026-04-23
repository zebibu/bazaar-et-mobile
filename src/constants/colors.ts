// ─── Bazaar.ET Brand Colors ────────────────────────────────────────────────────
// Ethiopian flag palette: deep green, gold, red + neutral grays

export const Colors = {
  // ── Primary greens (Ethiopian flag) ─────────────────────────────────────────
  primary:        '#055C1F',   // main brand green
  primaryDark:    '#033D14',   // darkest green (gradient start)
  primaryMid:     '#055C1F',   // mid green
  primaryLight:   '#078930',   // brightest green (gradient end)
  primaryFaint:   '#E8F5EC',   // very light green tint (backgrounds)
  primaryBorder:  '#C3E6CB',   // light green border

  // ── Gold / Yellow (Ethiopian flag) ──────────────────────────────────────────
  gold:           '#FCDD09',   // primary accent
  goldDark:       '#D4B800',   // darker gold (pressed states)
  goldLight:      '#FFF3B0',   // very light gold (tint backgrounds)

  // ── Red (Ethiopian flag) ─────────────────────────────────────────────────────
  danger:         '#EF2118',   // errors, destructive actions
  dangerLight:    '#FDECEA',   // error background tint
  dangerBorder:   '#F5C6C4',

  // ── Neutrals ─────────────────────────────────────────────────────────────────
  white:          '#FFFFFF',
  gray50:         '#F9FAFB',
  gray100:        '#F3F4F6',
  gray200:        '#E5E7EB',
  gray300:        '#D1D5DB',
  gray400:        '#9CA3AF',
  gray500:        '#6B7280',
  gray600:        '#4B5563',
  gray700:        '#374151',
  gray800:        '#1F2937',
  gray900:        '#111827',
  black:          '#000000',

  // ── Semantic ─────────────────────────────────────────────────────────────────
  success:        '#10B981',
  successLight:   '#D1FAE5',
  warning:        '#F59E0B',
  warningLight:   '#FEF3C7',
  info:           '#3B82F6',
  infoLight:      '#DBEAFE',

  // ── Gradient helpers (use with expo-linear-gradient) ─────────────────────────
  gradientGreen:  ['#033D14', '#055C1F', '#078930'] as const,
  gradientGold:   ['#FCDD09', '#D4B800']             as const,
  gradientCard:   ['#FFFFFF', '#F9FAFB']             as const,

  // ── Status badge colors ───────────────────────────────────────────────────────
  statusColors: {
    PENDING:    { bg: '#FEF3C7', text: '#92400E', dot: '#F59E0B' },
    PENDING_COURIER_REQUEST: { bg: '#FEF3C7', text: '#92400E', dot: '#F59E0B' },
    COURIER_ASSIGNED: { bg: '#DBEAFE', text: '#1E40AF', dot: '#3B82F6' },
    PICKED_UP: { bg: '#E0E7FF', text: '#3730A3', dot: '#6366F1' },
    IN_TRANSIT: { bg: '#E0F2FE', text: '#0369A1', dot: '#0EA5E9' },
    PAID:       { bg: '#D1FAE5', text: '#065F46', dot: '#10B981' },
    PROCESSING: { bg: '#DBEAFE', text: '#1E40AF', dot: '#3B82F6' },
    READY_FOR_DELIVERY: { bg: '#FEF3C7', text: '#92400E', dot: '#F59E0B' },
    SHIPPED:    { bg: '#E0E7FF', text: '#3730A3', dot: '#6366F1' },
    DELIVERED:  { bg: '#D1FAE5', text: '#065F46', dot: '#10B981' },
    BUYER_CONFIRMED: { bg: '#D1FAE5', text: '#065F46', dot: '#10B981' },
    PAYMENT_RELEASED: { bg: '#DCFCE7', text: '#166534', dot: '#16A34A' },
    CANCELLED:  { bg: '#FEE2E2', text: '#991B1B', dot: '#EF4444' },
    DISPUTED:   { bg: '#FEF3C7', text: '#92400E', dot: '#F59E0B' },
    REFUNDED:   { bg: '#F3F4F6', text: '#374151', dot: '#9CA3AF' },
    OPEN:       { bg: '#FEF3C7', text: '#92400E', dot: '#F59E0B' },
    RESOLVED:   { bg: '#D1FAE5', text: '#065F46', dot: '#10B981' },
    ESCALATED:  { bg: '#FEE2E2', text: '#991B1B', dot: '#EF4444' },
    ACTIVE:     { bg: '#D1FAE5', text: '#065F46', dot: '#10B981' },
    INACTIVE:   { bg: '#F3F4F6', text: '#374151', dot: '#9CA3AF' },
  },
} as const;

export type StatusKey = keyof typeof Colors.statusColors;
