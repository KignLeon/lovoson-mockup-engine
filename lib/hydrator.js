'use strict';

const fs = require('node:fs');
const path = require('node:path');
const config = require('./config');
const {
  normalizeHex,
  defaultColorForTrade,
  hexToHslPalette,
  slugifyService,
  buildServiceHighlights,
  buildServiceFaqs,
  buildBusinessFaqs,
  schemaTypeForTrade
} = require('./color-utils');

let TEMPLATE_CACHE = null;
let SSR_CACHE = null;

const STATIC_ROUTES = ['/', '/about', '/services', '/service-areas', '/projects', '/contact'];

function normalizeRoute(routePath = '/') {
  let r = String(routePath || '/').split('?')[0].split('#')[0];
  if (!r.startsWith('/')) r = `/${r}`;
  r = r.replace(/\/{2,}/g, '/');
  if (r.length > 1) r = r.replace(/\/+$/, '');
  return r;
}

function isValidRoute(siteData, routePath) {
  const r = normalizeRoute(routePath);
  if (STATIC_ROUTES.includes(r)) return true;
  const m = r.match(/^\/services\/([a-z0-9-]+)$/);
  if (m) return siteData.services.some(s => s.slug === m[1]);
  const a = r.match(/^\/service-areas\/([a-z0-9-]+)$/);
  return Boolean(a && siteData.serviceAreas.some(x => x.slug === a[1]));
}

function loadSsrModule() {
  const file = path.join(config.TEMPLATES_DIR, `${config.TEMPLATE_ID}-ssr`, 'entry-server.mjs');
  if (!fs.existsSync(file)) return null;
  const mtimeMs = fs.statSync(file).mtimeMs;
  if (SSR_CACHE && SSR_CACHE.mtimeMs === mtimeMs) return SSR_CACHE.mod;
  // Node >= 22.12 can require() ES modules synchronously.
  const mod = require(file);
  SSR_CACHE = { mtimeMs, mod };
  return mod;
}

function renderRouteToHtml(siteData, route) {
  try {
    const mod = loadSsrModule();
    if (!mod) return { html: '', seo: null };
    const basename = `/m/${siteData.slug}`;
    return mod.render(route === '/' ? basename : `${basename}${route}`, basename, siteData);
  } catch (err) {
    console.error('[hydrator] SSR failed for', route, err && err.message);
    return { html: '', seo: null };
  }
}

function absoluteUrl(url, base) {
  const u = String(url || '');
  if (/^https?:\/\//i.test(u)) return u;
  if (u.startsWith('//')) return `https:${u}`;
  if (u.startsWith('/')) return `${base.replace(/\/m\/[^/]+$/, '')}${u}`;
  return u;
}


function getAssetVersion() {
  try {
    const dir = path.join(config.TEMPLATES_DIR, config.TEMPLATE_ID, 'assets');
    const t = ['app.js', 'app.css'].map(f => fs.statSync(path.join(dir, f)).mtimeMs);
    return Math.round(Math.max(...t)).toString(36);
  } catch {
    return Date.now().toString(36);
  }
}

function loadTemplateHtml() {
  const filePath = path.join(config.TEMPLATES_DIR, config.TEMPLATE_ID, 'index.html');
  const stat = fs.statSync(filePath);
  if (TEMPLATE_CACHE && TEMPLATE_CACHE.mtimeMs === stat.mtimeMs) {
    return TEMPLATE_CACHE.html;
  }
  const html = fs.readFileSync(filePath, 'utf8');
  TEMPLATE_CACHE = { mtimeMs: stat.mtimeMs, html };
  return html;
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(str = '') {
  return escapeHtml(str);
}

function truncateClean(str = '', maxLen = 68) {
  const clean = String(str || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const cut = lastSpace > Math.floor(maxLen * 0.55) ? sliced.slice(0, lastSpace) : sliced;
  return cut.replace(/[|,\-:;]+$/, '').trim();
}

function getInitials(name = '') {
  const cleaned = String(name)
    .replace(/\b(llc|inc|corp|co|ltd)\b\.?/gi, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (!parts.length) return 'LM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function resolveBrandColor(biz = {}) {
  return normalizeHex(biz.brandColor) || defaultColorForTrade(biz.tradeKey, biz.tradeDisplay);
}

function resolveBaseUrl(baseUrl = '') {
  return String(baseUrl || config.PUBLIC_BASE_URL || '').replace(/\/+$/, '');
}

function buildFaviconIconPath(tradeKey = '', tradeDisplay = '') {
  const t = `${tradeKey} ${tradeDisplay}`.toLowerCase();
  if (/(electric|wiring|breaker|lighting|panel)/.test(t)) {
    return `<polygon points='35,13 18,35 30,35 28,51 46,28 34,28' fill='currentColor'/>`;
  }
  if (/(roof|siding|gutter|shingle)/.test(t)) {
    return `<path d='M14 33L32 16l18 17h-5v15H19V33h-5zm13 15v-9h10v9H27z' fill='currentColor'/>`;
  }
  if (/(plumb|drain|pipe|sewer|faucet|handyman|repair|maintenance)/.test(t)) {
    return `<path d='M40.5 17.5a8.5 8.5 0 0 0-9.6 10.6L19 40a3.5 3.5 0 1 0 5 5l11.9-11.9a8.5 8.5 0 0 0 10.6-9.6l-4.5 4.5-4.5-4.5 3-6z' fill='currentColor'/>`;
  }
  if (/(hvac|heat|cool|air\s*cond|furnace|duct|\bac\b)/.test(t)) {
    return `<path d='M32 15a5 5 0 0 1 5 5c0 2.5-1.5 5-3.5 7 3.5-.5 7.5 1 9 4.5 1.5 3.5-.5 7.5-4 8.5-2.5.8-5.5-.5-7.5-3 .5 3.5-1 7.5-4.5 9-3.5 1.5-7.5-.5-8.5-4-.8-2.5.5-5.5 3-7.5-3.5.5-7.5-1-9-4.5-1.5-3.5.5-7.5 4-8.5 2.5-.8 5.5.5 7.5 3-.5-3.5 1-7.5 4.5-9A5 5 0 0 1 32 15z' fill='currentColor'/>`;
  }
  if (/(paint|coat|drywall|stucco)/.test(t)) {
    return `<path d='M16 18h26v10H16V18zm26 4h5v9l-14 4v5h4v10H27V40h4v-8l11-3v-7z' fill='currentColor'/>`;
  }
  if (/(tree|landscap|lawn|yard|irrigat|arbor|garden)/.test(t)) {
    return `<path d='M32 13L18 33h8l-6 11h10v7h4v-7h10l-6-11h8L32 13z' fill='currentColor'/>`;
  }
  if (/(concrete|floor|mason|tile|pave|brick|epox|stone|asphalt)/.test(t)) {
    return `<path d='M14 20h17v10H14V20zm19 0h17v10H33V20zM14 32h11v10H14V32zm13 0h23v10H27V32z' fill='currentColor'/>`;
  }
  if (/(carpent|remodel|construct|build|deck|cabinet|kitchen|bath|framing|general\s*contract)/.test(t)) {
    return `<path d='M17 20l14-4 15 4-3 6h-7v24h-8V26h-8l-3-6z' fill='currentColor'/>`;
  }
  return `<path d='M40.5 17.5a8.5 8.5 0 0 0-9.6 10.6L19 40a3.5 3.5 0 1 0 5 5l11.9-11.9a8.5 8.5 0 0 0 10.6-9.6l-4.5 4.5-4.5-4.5 3-6z' fill='currentColor'/>`;
}

function buildFaviconDataUri(initials, brandColor = '#d97706', useDarkText = false, tradeKey = '', tradeDisplay = '') {
  const safeColor = normalizeHex(brandColor) || '#d97706';
  const fg = useDarkText ? '#0f172a' : '#ffffff';
  const innerStroke = useDarkText ? 'rgba(15,23,42,0.22)' : 'rgba(255,255,255,0.26)';
  const iconMarkup = buildFaviconIconPath(tradeKey, tradeDisplay).replace(/currentColor/g, fg);
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'><polygon points='32,3 58,17.5 58,46.5 32,61 6,46.5 6,17.5' fill='${safeColor}' stroke='${innerStroke}' stroke-width='2' stroke-linejoin='round'/><polygon points='32,8 53,20 53,44 32,56 11,44 11,20' fill='none' stroke='${innerStroke}' stroke-width='1.5' stroke-linejoin='round'/>${iconMarkup}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/**
 * Resolves effective Hero, About, Service, and Gallery image URLs.
 * Prefers live Google Business Profile photos (/api/photo/:slug/:idx) or customPhotoUrls when enabled,
 * seamlessly filling any remaining slots with curated trade stock so layouts never break.
 */
function resolveMediaUrls(record) {
  const biz = record.business;
  const slug = encodeURIComponent(record.slug);
  const useGbp = biz.useGooglePhotos !== false;
  const gbpPhotos = useGbp && Array.isArray(biz.googlePhotos) ? biz.googlePhotos : [];
  const customUrls = useGbp && Array.isArray(biz.customPhotoUrls) ? biz.customPhotoUrls : [];

  const realPool = [];
  if (gbpPhotos.length > 0) {
    gbpPhotos.forEach((p, idx) => {
      realPool.push({
        heroUrl: `/api/photo/${slug}/${idx}?w=1600`,
        cardUrl: `/api/photo/${slug}/${idx}?w=900`,
        attribution: p.attribution?.name || null
      });
    });
  } else if (customUrls.length > 0) {
    customUrls.forEach(url => {
      realPool.push({ heroUrl: url, cardUrl: url, attribution: null });
    });
  }

  const galleryFallback = Array.isArray(biz.media?.gallery) && biz.media.gallery.length
    ? biz.media.gallery
    : [biz.media?.heroImage].filter(Boolean);

  const pickHero = () => realPool[0]?.heroUrl || biz.media.heroImage;
  const pickAbout = () => realPool[1]?.cardUrl || realPool[0]?.cardUrl || biz.media.aboutImage || biz.media.heroImage;
  const pickService = idx => {
    const slotIdx = idx + 1;
    if (realPool[slotIdx]) return realPool[slotIdx].cardUrl;
    if (realPool.length >= 3) return realPool[idx % realPool.length].cardUrl;
    return biz.services[idx]?.image || galleryFallback[idx % galleryFallback.length];
  };
  const pickGallery = idx => {
    if (realPool[idx]) return realPool[idx].cardUrl;
    return galleryFallback[idx % galleryFallback.length];
  };

  const attributions = [...new Set(realPool.map(p => p.attribution).filter(Boolean))].slice(0, 3);
  const galleryCount = Math.max(4, Math.min(9, realPool.length || galleryFallback.length));

  return {
    heroImage: pickHero(),
    ogImage: biz.media.heroImage,
    aboutImage: pickAbout(),
    fallbackImage: biz.media.heroImage,
    serviceImages: Array.from({ length: 6 }, (_, i) => pickService(i)),
    galleryImages: Array.from({ length: galleryCount }, (_, i) => pickGallery(i)),
    usingGooglePhotos: gbpPhotos.length > 0,
    attributions
  };
}

function buildServiceAreas(biz = {}) {
  const seen = new Set();
  const out = [];
  [biz.city, ...(biz.areas || []).slice(0, 12)].forEach(name => {
    const clean = String(name || '').replace(/,\s*[A-Z]{2}$/, '').trim();
    const slug = slugifyService(clean);
    if (!clean || !slug || seen.has(slug)) return;
    seen.add(slug);
    out.push({ name: clean, slug });
  });
  return out;
}

function buildSiteData(record, baseUrl = '') {
  const biz = record.business;
  const initials = getInitials(biz.businessName);
  const media = resolveMediaUrls(record);
  const year = String(new Date().getFullYear());
  const brandColor = resolveBrandColor(biz);
  const resolvedBase = resolveBaseUrl(baseUrl);
  const canonicalUrl = `${resolvedBase}/m/${encodeURIComponent(record.slug)}`;

  const photoAttribution = media.usingGooglePhotos
    ? (media.attributions.length
        ? `Photos via Google Business Profile (${media.attributions.join(', ')})`
        : 'Photos via Google Business Profile')
    : '';

  const mapQuery = biz.address && biz.address !== biz.location
    ? `${biz.businessName}, ${biz.address}`
    : `${biz.businessName}, ${biz.location}`;

  const usedSlugs = new Set();
  const services = (biz.services || []).slice(0, 6).map((s, idx) => {
    const baseSlug = slugifyService(s.slug || s.title || `service-${idx + 1}`);
    let uniqueSlug = baseSlug;
    let suffix = 2;
    while (usedSlugs.has(uniqueSlug)) {
      uniqueSlug = `${baseSlug.slice(0, 56)}-${suffix}`;
      suffix += 1;
    }
    usedSlugs.add(uniqueSlug);

    const highlights = Array.isArray(s.highlights) && s.highlights.length >= 3
      ? s.highlights.slice(0, 5)
      : buildServiceHighlights(s.title, biz.tradeDisplay, biz.city);

    const faqs = Array.isArray(s.faqs) && s.faqs.length >= 2
      ? s.faqs.slice(0, 4)
      : buildServiceFaqs(s.title, biz.businessName, biz.city, biz.state, biz.phone);

    return {
      slug: uniqueSlug,
      title: s.title,
      desc: s.desc,
      image: media.serviceImages[idx] || media.fallbackImage,
      highlights,
      faqs
    };
  });

  const faqs = buildBusinessFaqs(biz);

  return {
    slug: record.slug,
    tradeKey: biz.tradeKey || '',
    brandColor,
    brandHex: brandColor,
    canonicalUrl,
    businessName: biz.businessName,
    initials,
    tradeDisplay: biz.tradeDisplay,
    tradeLower: biz.tradeLower,
    city: biz.city,
    state: biz.state,
    location: biz.location,
    address: biz.address || biz.location,
    phone: biz.phone,
    phoneRaw: biz.phoneRaw,
    email: biz.email,
    hours: biz.hours || 'Mon to Fri, 8:00 AM to 5:00 PM',
    weekdayHours: Array.isArray(biz.weekdayHours) && biz.weekdayHours.length
      ? biz.weekdayHours
      : ['Mon - Fri: 8:00 AM - 5:00 PM', 'Sat - Sun: By Appointment'],
    rating: String(biz.rating || '5.0'),
    reviewCount: Number(biz.reviewCount || 0),
    yearsExp: Number(biz.yearsExp || 10),
    googleMapsUri: biz.googleMapsUri || 'https://www.google.com/maps',
    googleReviewUrl: biz.googleReviewUrl || biz.googleMapsUri || 'https://www.google.com/maps',
    mapQueryEncoded: encodeURIComponent(mapQuery),
    year,
    photoAttribution,
    media: {
      heroImage: media.heroImage,
      aboutImage: media.aboutImage,
      fallbackImage: media.fallbackImage,
      serviceImages: media.serviceImages,
      galleryImages: media.galleryImages
    },
    ogImage: media.ogImage,
    copy: {
      heroSubheadline: biz.copy?.heroSubheadline || `Quality workmanship, honest pricing, and results you can trust in ${biz.location}.`,
      aboutParagraph1: biz.copy?.aboutParagraph1 || `${biz.businessName} serves homeowners and businesses across ${biz.location} with dependable ${biz.tradeLower} work.`,
      aboutParagraph2: biz.copy?.aboutParagraph2 || 'Our crew shows up on time, communicates clearly, and leaves every jobsite spotless.',
      servicesIntro: biz.copy?.servicesIntro || `Comprehensive ${biz.tradeLower} solutions tailored to ${biz.city} homes and businesses.`,
      ctaHeadline: biz.copy?.ctaHeadline || `Ready to Get Started? Get Your Free Quote Today.`,
      ctaSubtext: biz.copy?.ctaSubtext || `Contact ${biz.businessName} today to schedule your free consultation in ${biz.location}.`
    },
    services,
    faqs,
    reviews: (biz.reviews || []).slice(0, 6).map(r => ({
      author: r.author,
      location: r.location || biz.city,
      text: r.text,
      rating: Number(r.rating || 5),
      isGoogleReview: Boolean(r.isGoogleReview)
    })),
    areas: (biz.areas || []).slice(0, 12),
    serviceAreas: buildServiceAreas(biz),
    conversion: {
      vslUrl: config.VSL_DESTINATION_URL,
      enrollUrl: config.ENROLL_URL,
      bookingUrl: config.BOOKING_URL
    }
  };
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAY_MAP = {
  sun: 0, sunday: 0,
  mon: 1, monday: 1,
  tue: 2, tues: 2, tuesday: 2,
  wed: 3, weds: 3, wednesday: 3,
  thu: 4, thur: 4, thurs: 4, thursday: 4,
  fri: 5, friday: 5,
  sat: 6, saturday: 6
};

function parseTime24(raw = '') {
  const m = String(raw || '').trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
  if (!m) return null;
  let hour = parseInt(m[1], 10);
  const minute = parseInt(m[2] || '0', 10);
  const meridiem = m[3].toUpperCase();
  if (hour < 1 || hour > 12 || minute < 0 || minute > 59) return null;
  if (meridiem === 'AM' && hour === 12) hour = 0;
  if (meridiem === 'PM' && hour !== 12) hour += 12;
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function expandDayRange(dayPart = '') {
  const clean = String(dayPart || '').trim().toLowerCase().replace(/\./g, '');
  const rangeMatch = clean.match(/^([a-z]+)\s*(?:-|to|–|—)\s*([a-z]+)$/);
  if (rangeMatch && DAY_MAP[rangeMatch[1]] !== undefined && DAY_MAP[rangeMatch[2]] !== undefined) {
    const start = DAY_MAP[rangeMatch[1]];
    const end = DAY_MAP[rangeMatch[2]];
    const days = [];
    let cur = start;
    for (let i = 0; i < 7; i += 1) {
      days.push(DAY_NAMES[cur]);
      if (cur === end) break;
      cur = (cur + 1) % 7;
    }
    return days;
  }
  if (DAY_MAP[clean] !== undefined) return [DAY_NAMES[DAY_MAP[clean]]];
  return [];
}

function parseOpeningHoursSpec(weekdayHours = []) {
  if (!Array.isArray(weekdayHours)) return [];
  const specs = [];
  for (const line of weekdayHours) {
    const text = String(line || '').replace(/[\u2013\u2014\u202f]/g, m => (m === '\u202f' ? ' ' : '-')).trim();
    const colonIdx = text.indexOf(':');
    if (colonIdx === -1) continue;
    const dayPart = text.slice(0, colonIdx).trim();
    const timePart = text.slice(colonIdx + 1).trim();
    if (!timePart || /closed|appointment/i.test(timePart)) continue;
    const days = expandDayRange(dayPart);
    if (!days.length) continue;

    if (/open\s*24\s*hours/i.test(timePart)) {
      specs.push({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: days,
        opens: '00:00',
        closes: '23:59'
      });
      continue;
    }

    const parts = timePart.split(/\s*-\s*/);
    if (parts.length !== 2) continue;
    const opens = parseTime24(parts[0]);
    const closes = parseTime24(parts[1]);
    if (!opens || !closes) continue;

    specs.push({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: days,
      opens,
      closes
    });
  }
  return specs;
}

function buildMetaDescription(siteData) {
  const ratingSnippet = siteData.reviewCount > 0 ? ` Rated ${siteData.rating}/5 from ${siteData.reviewCount} reviews.` : '';
  const full = `${siteData.businessName} provides trusted ${siteData.tradeLower} services in ${siteData.location}.${ratingSnippet} Call ${siteData.phone} for a free estimate.`;
  if (full.length <= 160) return full;
  const concise = `${siteData.businessName}: ${siteData.tradeDisplay} in ${siteData.location}.${ratingSnippet} Call ${siteData.phone} for a free quote.`;
  return truncateClean(concise, 160);
}

function buildSeoHead(siteData, palette, metaDescription, ctx = {}) {
  const canonicalUrl = siteData.canonicalUrl;
  const route = ctx.route || '/';
  const pageUrl = route === '/' ? canonicalUrl : `${canonicalUrl}${route}`;
  const businessId = `${canonicalUrl}#business`;
  const websiteId = `${canonicalUrl}#website`;
  const schemaType = schemaTypeForTrade(siteData.tradeKey, siteData.tradeDisplay);

  const areaNames = [...new Set([siteData.city, ...(siteData.areas || [])].filter(Boolean))].slice(0, 12);
  const openingHoursSpecification = parseOpeningHoursSpec(siteData.weekdayHours);

  const localBusiness = {
    '@type': schemaType,
    '@id': businessId,
    name: siteData.businessName,
    description: metaDescription,
    url: canonicalUrl,
    telephone: siteData.phone,
    email: siteData.email,
    priceRange: '$$',
    image: siteData.ogImage || siteData.media.fallbackImage,
    knowsAbout: siteData.services.map(s => s.title),
    address: {
      '@type': 'PostalAddress',
      streetAddress: siteData.address !== siteData.location ? siteData.address : undefined,
      addressLocality: siteData.city,
      addressRegion: siteData.state,
      addressCountry: 'US'
    },
    areaServed: areaNames.map(name => ({
      '@type': 'City',
      name
    })),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: `${siteData.tradeDisplay} Services`,
      itemListElement: siteData.services.map(s => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: s.title,
          description: s.desc,
          url: `${canonicalUrl}/services/${s.slug}`
        }
      }))
    }
  };

  if (openingHoursSpecification.length > 0) {
    localBusiness.openingHoursSpecification = openingHoursSpecification;
  }

  // NOTE: no aggregateRating / review markup. Self-served review schema is ineligible
  // for rich results and risks a manual action (Ranked SEO Playbook #398/#307).

  if (siteData.googleMapsUri && /^https?:\/\//i.test(siteData.googleMapsUri)) {
    localBusiness.sameAs = [siteData.googleMapsUri];
    localBusiness.hasMap = siteData.googleMapsUri;
  }

  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      localBusiness,
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: canonicalUrl,
        name: siteData.businessName,
        publisher: { '@id': businessId }
      },
    ]
  };

  // Home has no breadcrumb. Service pages ship their own BreadcrumbList via page JSON-LD.
  const labels = { '/about': 'About', '/services': 'Services', '/service-areas': 'Service Areas', '/projects': 'Projects', '/contact': 'Contact' };
  if (labels[route]) {
    graph['@graph'].push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: canonicalUrl },
        { '@type': 'ListItem', position: 2, name: labels[route], item: pageUrl }
      ]
    });
  }

  const safeLdJson = JSON.stringify(graph).replace(/</g, '\\u003c');
  const pageLd = ctx.seo && ctx.seo.jsonLd
    ? `\n    <script type="application/ld+json" id="route-jsonld">${JSON.stringify(ctx.seo.jsonLd).replace(/</g, '\\u003c')}</script>`
    : '';
  const robotsContent = ctx.noindex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  const heroPreload = route === '/' && siteData.media.heroImage
    ? `\n    <link rel="preload" as="image" href="${escapeHtml(siteData.media.heroImage)}" fetchpriority="high" />`
    : '';
  const ogAlt = `${siteData.businessName} ${siteData.tradeDisplay} in ${siteData.location}`;
  const sitemapUrl = `${canonicalUrl}/sitemap.xml`;

  return [
    `<link rel="canonical" href="${escapeHtml(pageUrl)}" />`,
    `<link rel="sitemap" type="application/xml" title="Sitemap" href="${escapeHtml(sitemapUrl)}" />`,
    `<meta name="robots" content="${robotsContent}" />`,
    `<meta name="geo.region" content="US-${escapeHtml(siteData.state)}" />`,
    `<meta name="geo.placename" content="${escapeHtml(siteData.location)}" />`,
    `<meta name="theme-color" content="${palette.hex}" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:site_name" content="${escapeHtml(siteData.businessName)}" />`,
    `<meta property="og:url" content="${escapeHtml(pageUrl)}" />`,
    `<meta name="twitter:url" content="${escapeHtml(pageUrl)}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(ogAlt)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<script type="application/ld+json">${safeLdJson}</script>${pageLd}${heroPreload}`,
    `<style id="brand-theme">html:root { --primary: ${palette.primary}; --primary-deep: ${palette.primaryDeep}; --primary-light: ${palette.primaryLight}; --primary-soft: ${palette.primarySoft}; --primary-foreground: ${palette.primaryForeground}; --ring: ${palette.ring}; --radius: 0.25rem; --brand-hex: ${palette.hex}; }</style>`
  ].join('\n    ');
}

function buildPreviewInjections(record, siteData, palette) {
  const slug = record.slug;
  const vslUrl = config.VSL_DESTINATION_URL;
  const enrollUrl = `${config.ENROLL_URL}${config.ENROLL_URL.includes('?') ? '&' : '?'}client_reference_id=${encodeURIComponent(slug)}`;
  const vslBtnFg = palette.primaryForeground === '222 47% 11%' ? '#0f172a' : '#ffffff';

  const safeJson = JSON.stringify(siteData).replace(/</g, '\\u003c');
  const headInject = `<script>window.__MOCKUP_DATA__ = ${safeJson};</script>`;

  const bodyInject = `
<!-- Lovoson Custom Preview Bar & Real-Human View/VSL Tracking -->
<style>
  #lovoson-preview-bar{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:99998;display:flex;align-items:center;gap:12px;background:rgba(15,23,42,.95);color:#f8fafc;border:1px solid rgba(255,255,255,.16);border-radius:6px;padding:8px 10px 8px 16px;box-shadow:0 16px 40px rgba(0,0,0,.45);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);font-family:Inter,system-ui,-apple-system,sans-serif;font-size:13px;max-width:calc(100vw - 24px);white-space:nowrap}
  #lovoson-preview-bar .lpb-dot{width:8px;height:8px;border-radius:2px;background:#22c55e;box-shadow:0 0 10px #22c55e;flex-shrink:0}
  #lovoson-preview-bar .lpb-label{overflow:hidden;text-overflow:ellipsis;color:#cbd5e1}
  #lovoson-preview-bar .lpb-label strong{color:#fff}
  #lovoson-preview-bar .lpb-btn{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:4px;font-weight:700;font-size:12px;text-decoration:none;transition:transform .15s ease,opacity .15s ease;flex-shrink:0}
  #lovoson-preview-bar .lpb-btn:hover{transform:translateY(-1px);opacity:.95}
  #lovoson-preview-bar .lpb-vsl{background:${palette.hex};color:${vslBtnFg}}
  #lovoson-preview-bar .lpb-claim{background:#ffffff;color:#0f172a}
  #lovoson-preview-bar .lpb-close{background:transparent;border:none;color:#94a3b8;font-size:16px;line-height:1;padding:4px 6px;cursor:pointer;flex-shrink:0}
  #lovoson-preview-bar .lpb-close:hover{color:#fff}
  @media(max-width:1023px){
    #lovoson-preview-bar{bottom:74px;padding:7px 8px 7px 12px;gap:8px;font-size:12px}
    #lovoson-preview-bar .lpb-label{display:none}
    #lovoson-preview-bar .lpb-btn{padding:6px 11px;font-size:11px}
  }
</style>
<div id="lovoson-preview-bar" role="region" aria-label="Custom website preview">
  <span class="lpb-dot" aria-hidden="true"></span>
  <span class="lpb-label">Preview built for <strong>${escapeHtml(siteData.businessName)}</strong></span>
  <a id="lpb-vsl-link" href="${escapeHtml(vslUrl)}" target="_blank" rel="noopener" class="lpb-btn lpb-vsl">Watch 2 Min Walkthrough &#8594;</a>
  <a id="lpb-claim-link" href="${escapeHtml(enrollUrl)}" target="_blank" rel="noopener" class="lpb-btn lpb-claim">Claim Site ($0 Setup)</a>
  <button type="button" class="lpb-close" aria-label="Dismiss preview bar" onclick="document.getElementById('lovoson-preview-bar').remove()">&times;</button>
</div>
<script>
(function(){
  try {
    var vslLink = document.getElementById('lpb-vsl-link');
    if (vslLink) {
      vslLink.addEventListener('click', function(){
        var p = JSON.stringify({ slug: ${JSON.stringify(slug)}, percent: 25, clicked: true });
        if (navigator.sendBeacon) navigator.sendBeacon('/api/track/vsl', new Blob([p], { type: 'application/json' }));
        else fetch('/api/track/vsl', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: p, keepalive: true }).catch(function(){});
      });
    }
    var claimLink = document.getElementById('lpb-claim-link');
    if (claimLink) {
      claimLink.addEventListener('click', function(){
        var p = JSON.stringify({ slug: ${JSON.stringify(slug)}, percent: 100, clicked: true });
        if (navigator.sendBeacon) navigator.sendBeacon('/api/track/vsl', new Blob([p], { type: 'application/json' }));
        else fetch('/api/track/vsl', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: p, keepalive: true }).catch(function(){});
      });
    }
    var key = 'lovoson_viewed_${slug.replace(/[^a-z0-9-]/gi, '')}';
    if (!sessionStorage.getItem(key)) {
      setTimeout(function(){
        sessionStorage.setItem(key, '1');
        var payload = JSON.stringify({ slug: ${JSON.stringify(slug)}, path: location.pathname, referrer: document.referrer || '' });
        if (navigator.sendBeacon) {
          navigator.sendBeacon('/api/track/view', new Blob([payload], { type: 'application/json' }));
        } else {
          fetch('/api/track/view', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true }).catch(function(){});
        }
      }, 1500);
    }
  } catch (e) {}
})();
</script>`;

  return { headInject, bodyInject };
}

function validateRenderedHtml(html, businessName) {
  const issues = [];

  const doubleBraceMatches = html.match(/\{\{[A-Z0-9_]+\}\}/g) || [];
  if (doubleBraceMatches.length > 0) {
    issues.push(`Unreplaced double-brace tokens: ${[...new Set(doubleBraceMatches)].join(', ')}`);
  }

  const singleBracePatterns = [
    /\{Business Name\}/i,
    /\{City,\s*ST\}/i,
    /\{City\}/i,
    /\{Industry\}/i,
    /\{X\}/,
    /\{phone\}/i
  ];
  for (const pat of singleBracePatterns) {
    if (pat.test(html)) issues.push(`Unreplaced legacy token matched: ${pat}`);
  }

  const forbiddenLegacy = [
    'vibe.filesafe.space',
    'zPqU5AxZwOmTtrOkE2BZ',
    'AoJ8ncfkdDqnQTAhRvaB',
    '(000) 000-0000',
    'info@yourbusiness.com',
    'Cbass Electric',
    'Your City, ST'
  ];
  for (const literal of forbiddenLegacy) {
    if (html.includes(literal)) issues.push(`Legacy template string found: ${literal}`);
  }

  if (businessName && !html.includes(escapeHtml(businessName))) {
    issues.push('Rendered HTML does not contain business name');
  }

  if (!html.includes('window.__MOCKUP_DATA__')) {
    issues.push('Rendered HTML missing window.__MOCKUP_DATA__ hydration payload');
  }

  return {
    ok: issues.length === 0,
    issues,
    byteLength: Buffer.byteLength(html, 'utf8')
  };
}

function renderMockup(record, baseUrl = '', routePath = '/') {
  const rawHtml = loadTemplateHtml();
  const siteData = buildSiteData(record, baseUrl);
  const palette = hexToHslPalette(siteData.brandColor);
  const useDarkText = palette.primaryForeground === '222 47% 11%';

  const route = normalizeRoute(routePath);
  const ssr = renderRouteToHtml(siteData, route);
  const seo = ssr.seo || null;

  const rawTitle = `${siteData.businessName} | ${siteData.tradeDisplay} in ${siteData.location}`;
  let pageTitle = truncateClean(rawTitle, 68);
  let metaDescription = buildMetaDescription(siteData);
  if (route !== '/' && seo && seo.title) {
    pageTitle = truncateClean(seo.title, 70);
    metaDescription = truncateClean(seo.description || metaDescription, 160);
  }

  let ogImage = siteData.ogImage || siteData.media.fallbackImage;
  const svcMatch = route.match(/^\/services\/([a-z0-9-]+)$/);
  if (svcMatch) {
    const svc = siteData.services.find(x => x.slug === svcMatch[1]);
    if (svc && svc.image) ogImage = svc.image;
  }
  ogImage = absoluteUrl(ogImage, siteData.canonicalUrl);

  const noindex = Boolean(record.noindex || record.business?.noindex || process.env.MOCKUP_NOINDEX === 'true');
  const seoHead = buildSeoHead(siteData, palette, metaDescription, { route, seo, noindex });
  const { headInject, bodyInject } = buildPreviewInjections(record, siteData, palette);

  const hasSeoSlot = rawHtml.includes('{{MOCKUP_SEO_HEAD}}');

  const tokens = {
    TITLE: escapeHtml(pageTitle),
    BUSINESS_NAME: escapeHtml(siteData.businessName),
    TRADE_DISPLAY: escapeHtml(siteData.tradeDisplay),
    CITY: escapeHtml(siteData.city),
    META_DESCRIPTION: escapeHtml(metaDescription),
    FAVICON_DATA_URI: buildFaviconDataUri(siteData.initials, palette.hex, useDarkText, siteData.tradeKey, siteData.tradeDisplay),
    OG_IMAGE_URL: escapeHtml(ogImage),
    MOCKUP_ROOT_HTML: ssr.html || '',
    MOCKUP_SEO_HEAD: seoHead,
    MOCKUP_HEAD_INJECT: hasSeoSlot ? headInject : `${seoHead}\n    ${headInject}`,
    MOCKUP_BODY_INJECT: bodyInject
  };

  const assetVersion = getAssetVersion();
  const versionedHtml = rawHtml.replace(/(\/static\/pro-contractor\/assets\/app\.(?:js|css))(?=["'])/g, `$1?v=${assetVersion}`);

  const rendered = versionedHtml.replace(/\{\{([A-Z0-9_]+)\}\}/g, (match, key) => {
    return Object.prototype.hasOwnProperty.call(tokens, key) ? tokens[key] : match;
  });

  const validation = validateRenderedHtml(rendered, siteData.businessName);
  return { html: rendered, validation, siteData, route };
}

function renderSitemapXml(record, baseUrl = '') {
  const siteData = buildSiteData(record, baseUrl);
  const base = siteData.canonicalUrl;
  // lastmod = when this site's content last changed (no fake "today" dates).
  const lastmod = String(record.updatedAt || record.createdAt || new Date().toISOString()).slice(0, 10);

  const urls = [
    base,
    `${base}/services`,
    ...siteData.services.map(sv => `${base}/services/${sv.slug}`),
    `${base}/about`,
    `${base}/service-areas`,
    ...siteData.serviceAreas.map(a => `${base}/service-areas/${a.slug}`),
    `${base}/projects`,
    `${base}/contact`
  ];

  // Google ignores <priority>/<changefreq>; only loc + honest lastmod are emitted.
  const entries = urls
    .map(loc => `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${escapeXml(lastmod)}</lastmod>\n  </url>`)
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

const AI_SEARCH_BOTS = ['OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Claude-SearchBot', 'Applebot'];
const ROBOTS_DISALLOW = ['/admin', '/api/', '/vsl/'];

function robotsBlock(agent) {
  return `User-agent: ${agent}\nAllow: /\n${ROBOTS_DISALLOW.map(d => `Disallow: ${d}`).join('\n')}\n`;
}

function renderRobotsTxt(record, baseUrl = '') {
  const resolvedBase = resolveBaseUrl(baseUrl);
  return renderRootRobotsTxt(baseUrl, `${resolvedBase}/m/${encodeURIComponent(record.slug)}/sitemap.xml`);
}

// Root /robots.txt: crawlers only ever look at the domain root.
function renderRootRobotsTxt(baseUrl = '', sitemapUrl = '') {
  const resolvedBase = resolveBaseUrl(baseUrl);
  const blocks = ['*', ...AI_SEARCH_BOTS].map(robotsBlock).join('\n');
  return `${blocks}\nSitemap: ${sitemapUrl || `${resolvedBase}/sitemap.xml`}\n`;
}

// Root /sitemap.xml: sitemap index pointing at each site's own sitemap.
function renderRootSitemapIndex(records = [], baseUrl = '') {
  const resolvedBase = resolveBaseUrl(baseUrl);
  const entries = records
    .map(r => {
      const lastmod = String(r.updatedAt || r.createdAt || '').slice(0, 10);
      return `  <sitemap>\n    <loc>${escapeXml(`${resolvedBase}/m/${encodeURIComponent(r.slug)}/sitemap.xml`)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}\n  </sitemap>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</sitemapindex>\n`;
}

function renderNotFoundPage() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Preview Not Found | Lovoson Media</title>
  <style>
    body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f172a;color:#f8fafc;font-family:Inter,system-ui,-apple-system,sans-serif;padding:24px}
    .card{max-width:480px;background:#1e293b;border:1px solid rgba(255,255,255,.12);border-radius:8px;padding:36px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.5)}
    .badge{display:inline-block;padding:6px 14px;border-radius:4px;background:rgba(37,99,235,.2);color:#60a5fa;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;margin-bottom:18px}
    h1{font-size:26px;margin:0 0 12px}
    p{color:#cbd5e1;line-height:1.6;margin:0 0 26px;font-size:15px}
    .btns{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
    a{padding:12px 20px;border-radius:4px;font-weight:700;font-size:14px;text-decoration:none}
    .primary{background:#2563eb;color:#fff}
    .secondary{background:#334155;color:#fff;border:1px solid rgba(255,255,255,.14)}
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">Lovoson Media</div>
    <h1>Preview Link Not Found</h1>
    <p>We couldn't locate that custom website preview. Reply to our text to grab a fresh link, or tap below to watch the quick 2 minute walkthrough.</p>
    <div class="btns">
      <a class="primary" href="${escapeHtml(config.VSL_DESTINATION_URL)}">Watch 2 Min Walkthrough</a>
      <a class="secondary" href="${escapeHtml(config.ENROLL_URL)}">Launch My Site ($0 Setup)</a>
    </div>
  </div>
</body>
</html>`;
}

function renderVslWrapperPage(record) {
  const biz = record.business;
  const slug = record.slug;
  const mockupUrl = `/m/${encodeURIComponent(slug)}`;
  const vslUrl = config.VSL_DESTINATION_URL;
  const enrollUrl = `${config.ENROLL_URL}${config.ENROLL_URL.includes('?') ? '&' : '?'}client_reference_id=${encodeURIComponent(slug)}`;
  const bookingUrl = config.BOOKING_URL;
  const brandColor = resolveBrandColor(biz);
  const palette = hexToHslPalette(brandColor);
  const btnFg = palette.primaryForeground === '222 47% 11%' ? '#0f172a' : '#ffffff';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(biz.businessName)} | 2 Min Walkthrough by Lovoson Media</title>
  <style>
    *{box-sizing:border-box}
    body{margin:0;min-height:100vh;background:#0f172a;color:#f8fafc;font-family:Inter,system-ui,-apple-system,sans-serif;padding:28px 18px}
    .wrap{max-width:860px;margin:0 auto}
    .top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:28px;flex-wrap:wrap}
    .brand{font-weight:800;font-size:15px;letter-spacing:.04em;color:#fff;text-transform:uppercase}
    .brand span{color:${palette.hex}}
    .back{color:#cbd5e1;text-decoration:none;font-size:13px;font-weight:600;border:1px solid rgba(255,255,255,.14);padding:8px 14px;border-radius:4px}
    .back:hover{color:#fff;border-color:rgba(255,255,255,.35)}
    .hero{background:linear-gradient(145deg,#1e293b,#0f172a);border:1px solid rgba(255,255,255,.12);border-radius:8px;padding:34px;box-shadow:0 24px 60px rgba(0,0,0,.45)}
    .pill{display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,.06);color:#f8fafc;border:1px solid ${palette.hex};padding:6px 14px;border-radius:4px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;margin-bottom:16px}
    h1{margin:0 0 12px;font-size:clamp(26px,4vw,38px);line-height:1.15}
    .sub{color:#cbd5e1;font-size:16px;line-height:1.6;margin:0 0 24px}
    .video-box{background:#020617;border:1px solid rgba(255,255,255,.12);border-radius:6px;padding:28px;text-align:center;margin-bottom:24px}
    .video-box p{color:#94a3b8;margin:0 0 18px;font-size:14px}
    .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin:24px 0}
    .feat{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:6px;padding:16px}
    .feat strong{display:block;font-size:14px;margin-bottom:6px;color:#fff}
    .feat span{font-size:13px;color:#94a3b8;line-height:1.5}
    .actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:24px}
    .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:14px 22px;border-radius:4px;font-weight:700;font-size:15px;text-decoration:none;cursor:pointer;border:none}
    .btn-primary{background:${palette.hex};color:${btnFg}}
    .btn-white{background:#fff;color:#0f172a}
    .btn-ghost{background:#334155;color:#e2e8f0;border:1px solid rgba(255,255,255,.14)}
  </style>
</head>
<body>
  <div class="wrap">
    <div class="top">
      <div class="brand">LOVOSON <span>MEDIA</span></div>
      <a class="back" href="${mockupUrl}">&#8592; Back to ${escapeHtml(biz.businessName)} Preview</a>
    </div>
    <div class="hero">
      <div class="pill">Built For ${escapeHtml(biz.businessName)}</div>
      <h1>The Website Is Free. Here Is How The $299/Mo System Pays For Itself In One Job.</h1>
      <p class="sub">Watch the 2 minute walkthrough on Lovoson Media to see how missed call text back, instant quote follow up, and automated Google reviews run right from your phone with $0 setup and no contract.</p>

      <div class="video-box">
        <p>Tap below to watch Leon's 2 minute walkthrough video and see the live contractor app in action.</p>
        <a id="watch-vsl-btn" class="btn btn-primary" href="${escapeHtml(vslUrl)}" target="_blank" rel="noopener">Watch 2 Minute Walkthrough &#8594;</a>
      </div>

      <div class="grid">
        <div class="feat"><strong>Missed Call Text Back</strong><span>Every missed call gets a text back in under 10 seconds so leads never call your competitor.</span></div>
        <div class="feat"><strong>Instant Quote Follow Up</strong><span>Every website form submission triggers instant text follow up and lands inside your mobile app.</span></div>
        <div class="feat"><strong>Google Review Engine</strong><span>Automatically send satisfied customers straight to your ${escapeHtml(biz.businessName)} Google review link.</span></div>
      </div>

      <div class="actions">
        <a id="enroll-btn" class="btn btn-white" href="${escapeHtml(enrollUrl)}" target="_blank" rel="noopener">Launch My Site Now ($299/mo, $0 Setup)</a>
        <a class="btn btn-ghost" href="${escapeHtml(bookingUrl)}" target="_blank" rel="noopener">Prefer a Quick 5 Min Phone Call?</a>
      </div>
    </div>
  </div>
  <script>
  (function(){
    function ping(percent, clicked) {
      var payload = JSON.stringify({ slug: ${JSON.stringify(slug)}, percent: percent, clicked: !!clicked });
      if (navigator.sendBeacon) {
        navigator.sendBeacon('/api/track/vsl', new Blob([payload], { type: 'application/json' }));
      } else {
        fetch('/api/track/vsl', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true }).catch(function(){});
      }
    }
    ping(25, true);
    var watchBtn = document.getElementById('watch-vsl-btn');
    if (watchBtn) watchBtn.addEventListener('click', function(){ ping(75, true); });
    var enrollBtn = document.getElementById('enroll-btn');
    if (enrollBtn) enrollBtn.addEventListener('click', function(){ ping(100, true); });
  })();
  </script>
</body>
</html>`;
}

module.exports = {
  renderMockup,
  renderSitemapXml,
  renderRobotsTxt,
  renderRootRobotsTxt,
  renderRootSitemapIndex,
  isValidRoute,
  normalizeRoute,
  buildSiteData,
  validateRenderedHtml,
  renderNotFoundPage,
  renderExpiredPage: renderNotFoundPage,
  renderVslWrapperPage
};
