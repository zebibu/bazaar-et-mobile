#!/usr/bin/env node
/**
 * generate-assets.js  —  Bazaar.ET branded PNG asset generator
 *
 * Outputs:
 *   assets/icon.png           1024 × 1024   App icon (hexagonal mark on green)
 *   assets/adaptive-icon.png  1024 × 1024   Android adaptive icon (same)
 *   assets/splash.png         1242 × 2688   Splash screen (full lockup)
 *   assets/favicon.png          64 ×   64   Web favicon
 *   assets/placeholder.png     400 ×  300   Product image placeholder
 *
 * Design: matches the "On Dark Green" logo variant —
 *   • Deep green gradient background  (#033D14 → #055C1F → #078930)
 *   • Flat-top hexagon mark with gold (#FCDD09) border + white "B" glyph
 *   • "BAZAAR" wordmark in white + ".ET" tag in gold
 *   • Amharic subtitle bar  (ባዛር — የኢትዮጵያ ገበያ)
 *
 * Pure Node.js — no external packages needed.
 * Run: node scripts/generate-assets.js
 */

'use strict';
const fs   = require('fs');
const path = require('path');
const zlib = require('zlib');

// ── Output directory ─────────────────────────────────────────────────────────
const ASSETS_DIR = path.join(__dirname, '..', 'assets');
if (!fs.existsSync(ASSETS_DIR)) {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  console.log('✓ Created assets/ directory');
}

// ══════════════════════════════════════════════════════════════════════════════
//  PNG ENCODER  (pure Node.js, no native deps)
// ══════════════════════════════════════════════════════════════════════════════

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[i] = c;
  }
  return t;
})();

function crc32(buf) {
  let crc = 0xFFFFFFFF;
  for (const b of buf) crc = CRC_TABLE[(crc ^ b) & 0xFF] ^ (crc >>> 8);
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function pngChunk(type, data) {
  const tb  = Buffer.from(type, 'ascii');
  const lb  = Buffer.alloc(4); lb.writeUInt32BE(data.length);
  const cb  = Buffer.alloc(4); cb.writeUInt32BE(crc32(Buffer.concat([tb, data])));
  return Buffer.concat([lb, tb, data, cb]);
}

const PNG_SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

/**
 * buildPng(w, h, getPixel) → Buffer
 * getPixel(x, y) must return { r, g, b }  (integers 0-255)
 * RGBA is also supported: { r, g, b, a } — a defaults to 255.
 */
function buildPng(width, height, getPixel, withAlpha = false) {
  const colorType = withAlpha ? 6 : 2; // RGBA : RGB
  const bpp = withAlpha ? 4 : 3;

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width,  0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8]  = 8;
  ihdr[9]  = colorType;
  ihdr[10] = ihdr[11] = ihdr[12] = 0;

  const rows = [];
  for (let y = 0; y < height; y++) {
    const row = Buffer.alloc(1 + width * bpp);
    row[0] = 0; // filter: None
    for (let x = 0; x < width; x++) {
      const p = getPixel(x, y);
      row[1 + x * bpp]     = p.r;
      row[2 + x * bpp] = p.g;
      row[3 + x * bpp] = p.b;
      if (withAlpha) row[4 + x * bpp] = p.a !== undefined ? p.a : 255;
    }
    rows.push(row);
  }

  const raw  = Buffer.concat(rows);
  const comp = zlib.deflateSync(raw, { level: 7 });

  return Buffer.concat([
    PNG_SIG,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', comp),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// ══════════════════════════════════════════════════════════════════════════════
//  MATH / COLOUR HELPERS
// ══════════════════════════════════════════════════════════════════════════════

function lerp(a, b, t) { return Math.round(a + (b - a) * t); }

function hexToRgb(hex) {
  const v = parseInt(hex.replace('#', ''), 16);
  return { r: (v >> 16) & 255, g: (v >> 8) & 255, b: v & 255 };
}

/** Multi-stop gradient. stops = [{t, hex}, …] sorted by t. */
function gradientAt(t, stops) {
  if (t <= stops[0].t)                  return hexToRgb(stops[0].hex);
  if (t >= stops[stops.length - 1].t)  return hexToRgb(stops[stops.length - 1].hex);
  for (let i = 0; i < stops.length - 1; i++) {
    const s0 = stops[i], s1 = stops[i + 1];
    if (t >= s0.t && t <= s1.t) {
      const lt = (t - s0.t) / (s1.t - s0.t);
      const c0 = hexToRgb(s0.hex), c1 = hexToRgb(s1.hex);
      return { r: lerp(c0.r, c1.r, lt), g: lerp(c0.g, c1.g, lt), b: lerp(c0.b, c1.b, lt) };
    }
  }
  return hexToRgb(stops[stops.length - 1].hex);
}

function dist2(ax, ay, bx, by) {
  return Math.sqrt((ax - bx) ** 2 + (ay - by) ** 2);
}

/** Clamp a value to [lo, hi] */
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

/** Mix two rgb colours by factor t (0=a, 1=b) */
function mix(a, b, t) {
  return { r: lerp(a.r, b.r, t), g: lerp(a.g, b.g, t), b: lerp(a.b, b.b, t) };
}

// ══════════════════════════════════════════════════════════════════════════════
//  POLYGON HELPERS
// ══════════════════════════════════════════════════════════════════════════════

/** Regular hexagon vertices. offsetAngle=0 → flat-top (pointy sides). */
function hexVerts(cx, cy, r, offsetAngle = 0) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i + offsetAngle;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
}

/** Ray-casting point-in-polygon. */
function inPoly(px, py, verts) {
  let inside = false;
  for (let i = 0, j = verts.length - 1; i < verts.length; j = i++) {
    const [xi, yi] = verts[i], [xj, yj] = verts[j];
    if ((yi > py) !== (yj > py) &&
        px < (xj - xi) * (py - yi) / (yj - yi) + xi)
      inside = !inside;
  }
  return inside;
}

/** Shortest distance from point (px,py) to a line segment (ax,ay)→(bx,by). */
function distSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy;
  if (len2 === 0) return dist2(px, py, ax, ay);
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / len2, 0, 1);
  return dist2(px, py, ax + t * dx, ay + t * dy);
}

/** Is the pixel within `half` units of ANY side of the polygon? */
function onPolyStroke(px, py, verts, half) {
  for (let i = 0; i < verts.length; i++) {
    const [ax, ay] = verts[i];
    const [bx, by] = verts[(i + 1) % verts.length];
    if (distSeg(px, py, ax, ay, bx, by) <= half) return true;
  }
  return false;
}

// ══════════════════════════════════════════════════════════════════════════════
//  BITMAP FONT  (pixel glyph data)
//  Each glyph is rows of 0/1.  Width = GLYPH_W, Height = GLYPH_H.
// ══════════════════════════════════════════════════════════════════════════════
const GLYPH_W = 5, GLYPH_H = 7;

const GLYPHS = {
  //         col→  0 1 2 3 4
  B: [ [1,1,1,1,0],   // ████░
       [1,0,0,0,1],   // █░░░█
       [1,0,0,0,1],   // █░░░█
       [1,1,1,1,0],   // ████░
       [1,0,0,0,1],   // █░░░█
       [1,0,0,0,1],   // █░░░█
       [1,1,1,1,0] ], // ████░

  A: [ [0,1,1,1,0],
       [1,0,0,0,1],
       [1,0,0,0,1],
       [1,1,1,1,1],
       [1,0,0,0,1],
       [1,0,0,0,1],
       [1,0,0,0,1] ],

  Z: [ [1,1,1,1,1],
       [0,0,0,0,1],
       [0,0,0,1,0],
       [0,0,1,0,0],
       [0,1,0,0,0],
       [1,0,0,0,0],
       [1,1,1,1,1] ],

  R: [ [1,1,1,1,0],
       [1,0,0,0,1],
       [1,0,0,0,1],
       [1,1,1,1,0],
       [1,0,1,0,0],
       [1,0,0,1,0],
       [1,0,0,0,1] ],

  // dot (.)
  DOT: [ [0,0,0,0,0],
         [0,0,0,0,0],
         [0,0,0,0,0],
         [0,0,0,0,0],
         [0,0,0,0,0],
         [0,1,0,0,0],
         [0,1,0,0,0] ],

  // E
  E: [ [1,1,1,1,1],
       [1,0,0,0,0],
       [1,0,0,0,0],
       [1,1,1,0,0],
       [1,0,0,0,0],
       [1,0,0,0,0],
       [1,1,1,1,1] ],

  // T
  T: [ [1,1,1,1,1],
       [0,0,1,0,0],
       [0,0,1,0,0],
       [0,0,1,0,0],
       [0,0,1,0,0],
       [0,0,1,0,0],
       [0,0,1,0,0] ],
};

/**
 * Render a word onto a pixel canvas.
 * word: array of glyph keys, e.g. ['B','A','Z','A','A','R']
 * Returns true if pixel (px,py) is lit, within bounding box starting (ox,oy),
 * with each pixel scaled to `scale` real pixels, and `gap` pixel gap between chars.
 */
function glyphPixel(word, px, py, ox, oy, scale, gap = 1) {
  const charStride = (GLYPH_W + gap) * scale;
  const col = Math.floor((px - ox) / charStride);
  if (col < 0 || col >= word.length) return false;
  const innerX = Math.floor((px - ox - col * charStride) / scale);
  const innerY = Math.floor((py - oy) / scale);
  if (innerX < 0 || innerX >= GLYPH_W) return false;
  if (innerY < 0 || innerY >= GLYPH_H) return false;
  const g = GLYPHS[word[col]];
  return g ? g[innerY][innerX] === 1 : false;
}

// ══════════════════════════════════════════════════════════════════════════════
//  BRAND PALETTE
// ══════════════════════════════════════════════════════════════════════════════
const GREEN_STOPS = [
  { t: 0.00, hex: '#033D14' },
  { t: 0.45, hex: '#055C1F' },
  { t: 1.00, hex: '#078930' },
];
const GOLD  = { r: 252, g: 221, b:   9 };
const WHITE = { r: 255, g: 255, b: 255 };
const DARK  = { r:   3, g:  61, b:  20 };

// ══════════════════════════════════════════════════════════════════════════════
//  HEXAGONAL "B" MARK RENDERER
//  Draws the flat-top hexagon mark at any position / size.
//  Returns the pixel colour for point (px, py), or null if outside mark area.
// ══════════════════════════════════════════════════════════════════════════════

/**
 * markPixel(px, py, cx, cy, outerR)
 * Returns a colour object { r, g, b } if this pixel is part of the mark,
 * or null if the pixel is in the background.
 *
 * outerR  — circumradius of the outer hexagon
 */
function markPixel(px, py, cx, cy, outerR) {
  // Flat-top: offsetAngle = 0 (first vertex points right)
  const outerVerts = hexVerts(cx, cy, outerR, 0);
  const borderVerts = hexVerts(cx, cy, outerR * 0.93, 0);
  const innerVerts  = hexVerts(cx, cy, outerR * 0.78, 0);
  const innerInnerVerts = hexVerts(cx, cy, outerR * 0.72, 0);

  const inOuter  = inPoly(px, py, outerVerts);
  const inBorder = inPoly(px, py, borderVerts);
  const inInner  = inPoly(px, py, innerVerts);

  if (!inOuter) return null; // outside hex entirely

  // Gold outer ring (between outerVerts and borderVerts)
  if (!inBorder) return GOLD;

  // Thin dark separator line
  if (onPolyStroke(px, py, innerVerts, outerR * 0.012)) return DARK;

  if (inInner) {
    // Inside the hex fill — slightly lighter green
    const fillR = { r: 5, g: 92, b: 31 };

    // "B" glyph centred inside the hex
    // Glyph scale: each pixel = outerR * 0.115
    const gScale = Math.max(1, Math.round(outerR * 0.115));
    const glyphPxW = GLYPH_W * gScale;
    const glyphPxH = GLYPH_H * gScale;
    const gox = Math.round(cx - glyphPxW / 2);
    const goy = Math.round(cy - glyphPxH / 2);

    if (glyphPixel(['B'], px, py, gox, goy, gScale, 0)) return WHITE;

    return fillR;
  }

  // Gold accent dots at alternating hex corners (every other vertex)
  for (let i = 0; i < 6; i += 2) {
    if (dist2(px, py, outerVerts[i][0], outerVerts[i][1]) < outerR * 0.06) {
      return GOLD;
    }
  }

  // Ring area between borderVerts and innerVerts — dark green
  return DARK;
}

// ══════════════════════════════════════════════════════════════════════════════
//  1. APP ICON  1024 × 1024
// ══════════════════════════════════════════════════════════════════════════════
console.log('\nGenerating icon.png (1024×1024)…');

const ICON_W = 1024, ICON_H = 1024;

function iconPixel(px, py) {
  const cx = ICON_W / 2, cy = ICON_H / 2;
  const bg = gradientAt(py / ICON_H, GREEN_STOPS);

  // Slight radial lighten at top-left
  const radD = dist2(px, py, ICON_W * 0.25, ICON_H * 0.2) / (ICON_W * 0.9);
  const bgBoosted = mix(bg, { r: 8, g: 110, b: 45 }, Math.max(0, 0.25 - radD));

  // Hexagon mark — fills ~78% of icon
  const hexR = ICON_W * 0.38;
  const mark = markPixel(px, py, cx, cy, hexR);
  if (mark) return mark;

  return bgBoosted;
}

const iconPng = buildPng(ICON_W, ICON_H, iconPixel);
fs.writeFileSync(path.join(ASSETS_DIR, 'icon.png'), iconPng);
fs.writeFileSync(path.join(ASSETS_DIR, 'adaptive-icon.png'), iconPng);
console.log('✓ assets/icon.png');
console.log('✓ assets/adaptive-icon.png');

// ══════════════════════════════════════════════════════════════════════════════
//  2. SPLASH SCREEN  1242 × 2688
//  Layout (top→bottom, % of height):
//    0–18%   top padding
//   18–36%   hexagon mark (large)
//   36–44%   gap
//   44–52%   "BAZAAR" wordmark (gold pixel letters)
//   52–56%   ".ET" tag (gold, smaller)
//   56–62%   Amharic subtitle bar (ባዛር — የኢትዮጵያ ገበያ)
//   62–85%   bottom padding
//   85–88%   gold divider line
//   88–100%  Ethiopian flag stripe (green / gold / red)
// ══════════════════════════════════════════════════════════════════════════════
console.log('Generating splash.png (1242×2688)…');

const SP_W = 1242, SP_H = 2688;

// Pre-compute layout metrics
const sp_cx = SP_W / 2;
const sp_hexCY = SP_H * 0.28;
const sp_hexR  = SP_W * 0.20;   // hex circumradius

// BAZAAR wordmark
const sp_bazW  = ['B','A','Z','A','A','R'];
const sp_bazScale = Math.round(SP_W * 0.033);      // ~41 px per glyph pixel
const sp_bazGap   = Math.round(sp_bazScale * 0.4);
const sp_bazTotalW = (GLYPH_W * sp_bazScale + sp_bazGap) * sp_bazW.length - sp_bazGap;
const sp_bazTotalH = GLYPH_H * sp_bazScale;
const sp_bazOX = Math.round(sp_cx - sp_bazTotalW / 2);
const sp_bazOY = Math.round(SP_H * 0.475);

// ".ET" tag  (small, gold)
const sp_etW   = ['DOT','E','T'];
const sp_etScale = Math.round(sp_bazScale * 0.52);
const sp_etGap   = Math.round(sp_etScale * 0.4);
const sp_etTotalW = (GLYPH_W * sp_etScale + sp_etGap) * sp_etW.length - sp_etGap;
const sp_etOX = Math.round(sp_cx - sp_etTotalW / 2);
const sp_etOY = sp_bazOY + sp_bazTotalH + Math.round(sp_bazScale * 0.9);

// Amharic subtitle band (simulated as a soft white bar with rounded ends)
// ባዛር — የኢትዮጵያ ገበያ  → rendered as a decorative pill
const sp_amhOY = sp_etOY + GLYPH_H * sp_etScale + Math.round(sp_bazScale * 1.1);
const sp_amhH  = Math.round(sp_bazScale * 0.9);
const sp_amhW  = Math.round(SP_W * 0.52);
const sp_amhOX = sp_cx - sp_amhW / 2;

// Divider line Y
const sp_divY = Math.round(SP_H * 0.868);
const sp_divH = Math.max(3, Math.round(SP_H * 0.004));

// Flag stripe starts at
const sp_flagY = Math.round(SP_H * 0.88);
const sp_sectorH = (SP_H - sp_flagY) / 3;

function splashPixel(px, py) {
  const bg = gradientAt(py / SP_H, GREEN_STOPS);

  // ── Ethiopian flag stripe at bottom ──────────────────────────────────────
  if (py >= sp_flagY) {
    const rel = py - sp_flagY;
    if (rel < sp_sectorH)     return { r: 7,   g: 137, b: 48  }; // green
    if (rel < sp_sectorH * 2) return { r: 252, g: 221, b: 9   }; // gold
    return                           { r: 218, g: 41,  b: 28  }; // red
  }

  // ── Gold divider line ─────────────────────────────────────────────────────
  if (py >= sp_divY && py < sp_divY + sp_divH) return GOLD;

  // ── Hexagon mark ──────────────────────────────────────────────────────────
  const mark = markPixel(px, py, sp_cx, sp_hexCY, sp_hexR);
  if (mark) return mark;

  // ── "BAZAAR" wordmark ─────────────────────────────────────────────────────
  const inBazaarY = py >= sp_bazOY && py < sp_bazOY + sp_bazTotalH;
  if (inBazaarY && glyphPixel(sp_bazW, px, py, sp_bazOX, sp_bazOY, sp_bazScale, sp_bazGap)) {
    return WHITE;
  }

  // ── ".ET" tag ─────────────────────────────────────────────────────────────
  const inEtY = py >= sp_etOY && py < sp_etOY + GLYPH_H * sp_etScale;
  if (inEtY && glyphPixel(sp_etW, px, py, sp_etOX, sp_etOY, sp_etScale, sp_etGap)) {
    return GOLD;
  }

  // ── Amharic subtitle pill (simulated) ────────────────────────────────────
  // A softly glowing rounded pill — represents: ባዛር — የኢትዮጵያ ገበያ
  if (py >= sp_amhOY && py < sp_amhOY + sp_amhH) {
    const relX = px - sp_amhOX;
    const relY = py - sp_amhOY;
    const r    = sp_amhH / 2;
    // Rounded ends
    if (relX >= 0 && relX <= sp_amhW) {
      // left cap
      if (relX < r) {
        if (dist2(sp_amhOX + r, sp_amhOY + r, px, py) <= r)
          return { r: 255, g: 255, b: 255 };
      }
      // right cap
      else if (relX > sp_amhW - r) {
        if (dist2(sp_amhOX + sp_amhW - r, sp_amhOY + r, px, py) <= r)
          return { r: 255, g: 255, b: 255 };
      }
      // body
      else {
        return { r: 255, g: 255, b: 255 };
      }
    }
    // Render three short pixel rows inside pill as stand-in for Amharic glyphs
    // (very simplified to avoid needing Ethiopic bitmap font data)
    // We just show the white pill — apps will render real text over the splash anyway.
  }

  // ── Subtle dot-grid texture ───────────────────────────────────────────────
  if (px % 28 < 2 && py % 28 < 2) {
    return mix(bg, WHITE, 0.06);
  }

  return bg;
}

const splashPng = buildPng(SP_W, SP_H, splashPixel);
fs.writeFileSync(path.join(ASSETS_DIR, 'splash.png'), splashPng);
console.log('✓ assets/splash.png');

// ══════════════════════════════════════════════════════════════════════════════
//  3. FAVICON  64 × 64
// ══════════════════════════════════════════════════════════════════════════════
console.log('Generating favicon.png (64×64)…');

function faviconPixel(px, py) {
  const cx = 32, cy = 32;
  const bg = gradientAt(py / 64, GREEN_STOPS);
  const mark = markPixel(px, py, cx, cy, 28);
  return mark || bg;
}

const faviconPng = buildPng(64, 64, faviconPixel);
fs.writeFileSync(path.join(ASSETS_DIR, 'favicon.png'), faviconPng);
console.log('✓ assets/favicon.png');

// ══════════════════════════════════════════════════════════════════════════════
//  4. PRODUCT PLACEHOLDER  400 × 300
// ══════════════════════════════════════════════════════════════════════════════
console.log('Generating placeholder.png (400×300)…');

const PH_STOPS = [
  { t: 0.0, hex: '#F3F4F6' },
  { t: 1.0, hex: '#E5E7EB' },
];

function placeholderPixel(px, py) {
  const bg  = gradientAt(py / 300, PH_STOPS);
  const cx  = 200, cy = 150;
  const d   = dist2(px, py, cx, cy);
  // Camera icon
  if (d < 22)  return { r: 156, g: 163, b: 175 }; // lens
  if (d < 35)  return { r: 209, g: 213, b: 219 }; // inner ring
  if (d < 38)  return { r: 180, g: 185, b: 193 }; // ring border
  // Body rectangle
  if (px > 155 && px < 245 && py > 130 && py < 170)
    return { r: 229, g: 231, b: 235 };
  return bg;
}

const phPng = buildPng(400, 300, placeholderPixel);
fs.writeFileSync(path.join(ASSETS_DIR, 'placeholder.png'), phPng);
console.log('✓ assets/placeholder.png');

// ══════════════════════════════════════════════════════════════════════════════
console.log('\n✅ All assets generated in ./assets/');
console.log('   icon.png + adaptive-icon.png  — app icons (hexagon mark on green gradient)');
console.log('   splash.png                    — splash lockup: hex mark + BAZAAR .ET');
console.log('   favicon.png                   — 64×64 web favicon');
console.log('   placeholder.png               — product image placeholder');
console.log('\n   Replace with production artwork before App Store / Play Store submission.\n');
