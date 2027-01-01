'use strict';

const COLOR_PRESETS = [
  { key: 'amber', name: 'Industrial Amber', hex: '#d97706' },
  { key: 'gold', name: 'Safety Gold', hex: '#ca8a04' },
  { key: 'rust', name: 'Copper Rust', hex: '#c2410c' },
  { key: 'red', name: 'Trade Red', hex: '#dc2626' },
  { key: 'navy', name: 'Classic Navy', hex: '#1e3a8a' },
  { key: 'cobalt', name: 'Steel Blue', hex: '#1d4ed8' },
  { key: 'forest', name: 'Forest Green', hex: '#15803d' },
  { key: 'slate', name: 'Charcoal Slate', hex: '#334155' }
];

function normalizeHex(val) {
  if (typeof val !== 'string') return null;
  let cleaned = val.trim().toLowerCase();
  if (!cleaned) return null;
  if (!cleaned.startsWith('#')) cleaned = '#' + cleaned;
  if (/^#[0-9a-f]{3}$/.test(cleaned)) {
    cleaned = '#' + cleaned[1] + cleaned[1] + cleaned[2] + cleaned[2] + cleaned[3] + cleaned[3];
  }
  return /^#[0-9a-f]{6}$/.test(cleaned) ? cleaned : null;
}

function defaultColorForTrade(tradeKey = '', tradeDisplay = '') {
  const hay = `${tradeKey} ${tradeDisplay}`.toLowerCase();
  if (/\b(electric|electrical|electrician)\b|\belectric/.test(hay)) return '#d97706';
  if (/\b(roof|roofing|masonry|mason|concrete|chimney|stucco|siding|demolition|excavation|excavat|paving|asphalt)\b|\b(roof|mason|excavat)/.test(hay)) return '#c2410c';
  if (/\b(plumbing|plumber|plumb|pool|restoration|water|drain|septic|glass)\b|\bplumb/.test(hay)) return '#1e3a8a';
  if (/\b(landscaping|landscape|landscaper|tree|lawn|irrigation|pest|junk|turf|arborist|arbor)\b|\blandscap/.test(hay)) return '#15803d';
  if (/\b(hvac|air|heating|cooling|insulation|solar|ac)\b/.test(hay)) return '#1d4ed8';
  if (/\b(auto_detailing|auto_detail|auto_repair|detailing|window_tint|tint|garage|welding|welder|locksmith|auto)\b/.test(hay)) return '#dc2626';
  if (/\b(painting|painter|paint|flooring|floor|general)\b/.test(hay)) return '#1e3a8a';
  if (/\b(carpentry|carpenter|cabinet|cabinets|remodel|remodeling|handyman|fencing|fence|deck|decks)\b/.test(hay)) return '#b45309';
  return '#c2410c';
}

function hexToRgb(hex) {
  const norm = normalizeHex(hex) || '#d97706';
  return {
    r: parseInt(norm.slice(1, 3), 16),
    g: parseInt(norm.slice(3, 5), 16),
    b: parseInt(norm.slice(5, 7), 16)
  };
}

function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    switch (max) {
      case rn:
        h = ((gn - bn) / delta + (gn < bn ? 6 : 0)) / 6;
        break;
      case gn:
        h = ((bn - rn) / delta + 2) / 6;
        break;
      default:
        h = ((rn - gn) / delta + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

function hslToHex(h, s, l) {
  const hn = ((h % 360) + 360) % 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;

  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (hn < 60) [r1, g1, b1] = [c, x, 0];
  else if (hn < 120) [r1, g1, b1] = [x, c, 0];
  else if (hn < 180) [r1, g1, b1] = [0, c, x];
  else if (hn < 240) [r1, g1, b1] = [0, x, c];
  else if (hn < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];

  const toHex = n => Math.round((n + m) * 255).toString(16).padStart(2, '0');
  return `#${toHex(r1)}${toHex(g1)}${toHex(b1)}`;
}

function relativeLuminance({ r, g, b }) {
  const linearize = channel => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

function contrastRatio(lumA, lumB) {
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

function hexToHslPalette(hex) {
  const norm = normalizeHex(hex) || '#d97706';
  const rgb = hexToRgb(norm);
  const { h, s, l } = rgbToHsl(rgb.r, rgb.g, rgb.b);

  const deepL = Math.max(8, l - 10);
  const deepS = Math.min(100, s + (s > 10 ? 4 : 0));

  // Vivid accent tuned for dark (#0f172a) hero banners & footer — guarantees >= 4.5:1 WCAG AA contrast
  const darkBgLum = relativeLuminance({ r: 15, g: 23, b: 42 });
  let accentS = s < 15 ? s : Math.min(92, Math.max(62, s + 8));
  let accentL = Math.min(72, Math.max(58, l + 16));
  for (let step = 0; step < 8; step += 1) {
    const candidateRgb = hexToRgb(hslToHex(h, accentS, accentL));
    if (contrastRatio(relativeLuminance(candidateRgb), darkBgLum) >= 4.8) break;
    accentL = Math.min(88, accentL + 4);
  }

  // Ultra-light background tint for callouts/chips on white surfaces
  const softL = 94;
  const softS = s < 15 ? s : Math.min(80, Math.max(30, Math.round(s * 0.7)));

  const lum = relativeLuminance(rgb);
  const useDarkText = contrastRatio(lum, darkBgLum) > contrastRatio(lum, 1.0);

  return {
    hex: norm,
    primary: `${h} ${s}% ${l}%`,
    primaryDeep: `${h} ${deepS}% ${deepL}%`,
    primaryLight: `${h} ${accentS}% ${accentL}%`,
    primarySoft: `${h} ${softS}% ${softL}%`,
    primaryForeground: useDarkText ? '222 47% 11%' : '0 0% 100%',
    ring: `${h} ${s}% ${l}%`,
    hoverHex: hslToHex(h, deepS, deepL),
    accentHex: hslToHex(h, accentS, accentL)
  };
}

function slugifyService(title = '') {
  const slug = String(title || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '');
  return slug || 'service';
}

function buildServiceHighlights(serviceTitle = 'Service', tradeDisplay = 'Contracting', city = 'your area') {
  const svc = String(serviceTitle || 'Service').trim();
  const trade = String(tradeDisplay || 'trade').trim().toLowerCase();
  const place = String(city || 'your area').trim();

  return [
    `On-site walkthrough and straightforward scope for ${svc.toLowerCase()} in ${place}`,
    `Clear written quote before work begins with no surprise add-ons`,
    `Quality ${trade} materials installed to local code and manufacturer specs`,
    `Thorough jobsite protection, daily progress updates, and complete cleanup`
  ];
}

function buildServiceFaqs(serviceTitle = 'Service', businessName = 'Our Team', city = 'your area', state = '', phone = '') {
  const svc = String(serviceTitle || 'this service').trim();
  const name = String(businessName || 'Our team').trim();
  const place = state ? `${city}, ${state}` : String(city || 'your area').trim();
  const tel = String(phone || '').trim();
  const callLine = tel ? ` Call us at ${tel} to schedule a quick look.` : ' Reach out to schedule a quick look.';

  return [
    {
      q: `How do estimates work for ${svc} in ${city}?`,
      a: `${name} reviews the site in person, explains your practical options, and gives you a clear written quote before any work starts.${callLine}`
    },
    {
      q: `How long does ${svc} usually take?`,
      a: `Most standard jobs in ${place} wrap up on the schedule discussed during your walkthrough. We confirm exact timing, crew arrival, and material lead times upfront.`
    },
    {
      q: `Do you leave the property clean when ${svc} is finished?`,
      a: `Yes. Our crew protects surrounding areas while working and handles full debris haul-off and final cleanup before we walk you through the completed job.`
    }
  ];
}

function buildBusinessFaqs(biz = {}) {
  const name = String(biz.businessName || 'Our team').trim();
  const trade = String(biz.tradeLower || biz.tradeDisplay || 'contracting').trim().toLowerCase();
  const city = String(biz.city || 'your area').trim();
  const location = String(biz.location || city).trim();
  const phone = String(biz.phone || '').trim();
  const contactText = phone ? `Call ${phone} or request a callback online` : 'Request a callback online';

  return [
    {
      q: `Do you offer free estimates for ${trade} work in ${city}?`,
      a: `Yes. ${name} provides free, no-obligation estimates across ${location}. We inspect the job, answer your questions directly, and lay out pricing in writing before work begins.`
    },
    {
      q: `Is ${name} experienced with local codes and standards in ${location}?`,
      a: `Yes. We handle residential and commercial ${trade} projects throughout ${location} and build every job to meet applicable local codes and manufacturer requirements.`
    },
    {
      q: `How soon can your crew get started on a project?`,
      a: `Scheduling depends on job size and material availability, and urgent repairs are prioritized whenever possible. We confirm realistic start and completion dates when you approve the quote.`
    },
    {
      q: `How do I book an appointment with ${name}?`,
      a: `${contactText} and share a quick description of what you need done. A member of our ${city} team will follow up promptly to confirm a convenient time.`
    }
  ];
}

function schemaTypeForTrade(tradeKey = '', tradeDisplay = '') {
  const hay = `${tradeKey} ${tradeDisplay}`.toLowerCase();
  if (/\broof/.test(hay)) return 'RoofingContractor';
  if (/\belectric/.test(hay)) return 'Electrician';
  if (/\b(plumb|drain|septic)/.test(hay)) return 'Plumber';
  if (/\b(hvac|air conditioning|heating|cooling)\b/.test(hay)) return 'HVACBusiness';
  if (/\bpaint/.test(hay)) return 'HousePainter';
  if (/\b(auto_repair|auto_detail|auto repair|mechanic|window_tint|tint)\b/.test(hay)) return 'AutoRepair';
  if (/\blocksmith/.test(hay)) return 'Locksmith';
  if (/\b(moving|mover|junk)\b/.test(hay)) return 'MovingCompany';
  if (/\b(general|remodel|carpenter|carpentry|cabinet|handyman|fenc|concrete|mason|siding|deck)/.test(hay)) return 'GeneralContractor';
  if (/\b(landscap|tree|lawn|irrigation|pool|restoration|insulation|solar|garage|weld|glass|chimney|stucco|demolition|excavat|clean|wash)/.test(hay)) {
    return 'HomeAndConstructionBusiness';
  }
  return 'LocalBusiness';
}

module.exports = {
  COLOR_PRESETS,
  normalizeHex,
  defaultColorForTrade,
  hexToHslPalette,
  slugifyService,
  buildServiceHighlights,
  buildServiceFaqs,
  buildBusinessFaqs,
  schemaTypeForTrade
};
