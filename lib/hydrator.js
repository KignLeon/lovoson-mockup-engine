'use strict';

const fs = require('node:fs');
const path = require('node:path');
const config = require('./config');

const TEMPLATE_CACHE = new Map();

function loadTemplateHtml(templateId) {
  const id = ['1', '2', '3'].includes(String(templateId)) ? String(templateId) : '1';
  const filePath = path.join(config.TEMPLATES_DIR, `template-${id}`, 'index.html');
  const stat = fs.statSync(filePath);
  const cached = TEMPLATE_CACHE.get(id);
  if (cached && cached.mtimeMs === stat.mtimeMs) return cached.html;
  const html = fs.readFileSync(filePath, 'utf8');
  TEMPLATE_CACHE.set(id, { mtimeMs: stat.mtimeMs, html });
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

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'LM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function splitBrandWords(businessName = '', tradeDisplay = '') {
  const cleaned = String(businessName).replace(/\b(llc|inc|corp|co|ltd)\b\.?/gi, '').trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return {
      word1: words[0],
      word2: words.slice(1).join(' ')
    };
  }
  return {
    word1: words[0] || businessName,
    word2: tradeDisplay || 'Services'
  };
}

function buildMonogramSvgDataUri(initials, templateId) {
  const palettes = {
    '1': { bg1: '#18181b', bg2: '#09090b', accent: '#f97316', text: '#ffffff' },
    '2': { bg1: '#111111', bg2: '#111111', accent: '#FFD60A', text: '#FFD60A' },
    '3': { bg1: '#2563eb', bg2: '#1d4ed8', accent: '#93c5fd', text: '#ffffff' }
  };
  const p = palettes[String(templateId)] || palettes['1'];
  const safeInitials = initials.replace(/[^A-Z0-9]/g, '').slice(0, 2) || 'LM';
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 96 96'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='${p.bg1}'/><stop offset='100%' stop-color='${p.bg2}'/></linearGradient></defs><rect width='96' height='96' rx='18' fill='url(#g)' stroke='${p.accent}' stroke-width='4'/><text x='50%' y='54%' text-anchor='middle' dy='.35em' font-family='Arial Black,Impact,sans-serif' font-weight='900' font-size='38' fill='${p.text}'>${safeInitials}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/**
 * Resolves effective Hero, About, Service, and Gallery image URLs.
 * Prefers live Google Business Profile photos (/api/photo/:slug/:idx) or customPhotoUrls when enabled,
 * seamlessly filling any remaining slots with curated trade stock so layouts never break or repeat clumsily.
 */
function resolveMediaUrls(record, options = {}) {
  const biz = record.business;
  const slug = encodeURIComponent(record.slug);
  const useGbp = biz.useGooglePhotos !== false;
  const gbpPhotos = useGbp && Array.isArray(biz.googlePhotos) ? biz.googlePhotos : [];
  const customUrls = useGbp && Array.isArray(biz.customPhotoUrls) ? biz.customPhotoUrls : [];
  const resolvedStaticMap = options.resolvedPhotoUrls || null;

  const realPool = [];
  if (gbpPhotos.length > 0) {
    gbpPhotos.forEach((p, idx) => {
      const staticHero = resolvedStaticMap && resolvedStaticMap[`${idx}_hero`];
      const staticCard = resolvedStaticMap && resolvedStaticMap[`${idx}_card`];
      realPool.push({
        heroUrl: options.staticExport
          ? (staticHero || staticCard || biz.media.heroImage)
          : `/api/photo/${slug}/${idx}?w=1600`,
        cardUrl: options.staticExport
          ? (staticCard || staticHero || biz.media.gallery[idx % biz.media.gallery.length])
          : `/api/photo/${slug}/${idx}?w=900`,
        attribution: p.attribution?.name || null
      });
    });
  } else if (customUrls.length > 0) {
    customUrls.forEach(url => {
      realPool.push({ heroUrl: url, cardUrl: url, attribution: null });
    });
  }

  const pickHero = () => realPool[0]?.heroUrl || biz.media.heroImage;
  const pickAbout = () => realPool[1]?.cardUrl || realPool[0]?.cardUrl || biz.media.aboutImage;
  const pickService = idx => {
    const slotIdx = idx + 1;
    if (realPool[slotIdx]) return realPool[slotIdx].cardUrl;
    if (realPool.length >= 3) return realPool[idx % realPool.length].cardUrl;
    return biz.services[idx]?.image || biz.media.gallery[idx % biz.media.gallery.length];
  };
  const pickGallery = idx => {
    if (realPool[idx]) return realPool[idx].cardUrl;
    return biz.media.gallery[idx % biz.media.gallery.length];
  };

  const attributions = [...new Set(realPool.map(p => p.attribution).filter(Boolean))].slice(0, 3);

  return {
    heroImage: pickHero(),
    ogImage: options.staticExport && realPool[0]?.heroUrl?.startsWith('https://')
      ? realPool[0].heroUrl
      : biz.media.heroImage,
    aboutImage: pickAbout(),
    serviceImages: Array.from({ length: 6 }, (_, i) => pickService(i)),
    galleryImages: Array.from({ length: 4 }, (_, i) => pickGallery(i)),
    usingGooglePhotos: gbpPhotos.length > 0,
    attributions
  };
}

function buildPreviewInjections(record, options = {}) {
  const biz = record.business;
  const slug = record.slug;
  const vslUrl = config.VSL_DESTINATION_URL;
  const enrollUrl = config.ENROLL_URL;
  const isStatic = Boolean(options.staticExport);

  const clientConfig = {
    slug,
    businessName: biz.businessName,
    location: biz.location,
    phone: biz.phone,
    email: biz.email,
    hours: biz.hours,
    aboutBlurb: biz.copy.aboutParagraph1,
    services: biz.services.map(s => s.title),
    fallbackImage: biz.media.heroImage,
    notifications: [
      `Need a free quote in ${biz.city}? Tap to chat`,
      `Fast local scheduling across ${biz.location}`,
      `Ask about ${biz.services[0]?.title || 'our services'}`,
      `${biz.rating} star rated local ${biz.tradeLower} pros`
    ]
  };

  const safeJson = JSON.stringify(clientConfig).replace(/</g, '\\u003c');
  const headInject = `<script>window.__MOCKUP_CONFIG__ = ${safeJson};</script>`;

  const trackingScript = isStatic ? '' : `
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
    }`;

  const bodyInject = `
<!-- Lovoson Custom Preview Bar & Image Resilience -->
<style>
  #lovoson-preview-bar{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:99998;display:flex;align-items:center;gap:12px;background:rgba(15,23,42,.95);color:#f8fafc;border:1px solid rgba(255,255,255,.16);border-radius:999px;padding:8px 10px 8px 18px;box-shadow:0 16px 40px rgba(0,0,0,.45);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);font-family:Inter,system-ui,-apple-system,sans-serif;font-size:13px;max-width:calc(100vw - 24px);white-space:nowrap}
  #lovoson-preview-bar .lpb-dot{width:8px;height:8px;border-radius:50%;background:#22c55e;box-shadow:0 0 10px #22c55e;flex-shrink:0}
  #lovoson-preview-bar .lpb-label{overflow:hidden;text-overflow:ellipsis;color:#cbd5e1}
  #lovoson-preview-bar .lpb-label strong{color:#fff}
  #lovoson-preview-bar .lpb-btn{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:999px;font-weight:700;font-size:12px;text-decoration:none;transition:transform .15s ease,opacity .15s ease;flex-shrink:0}
  #lovoson-preview-bar .lpb-btn:hover{transform:translateY(-1px);opacity:.95}
  #lovoson-preview-bar .lpb-vsl{background:#f97316;color:#fff}
  #lovoson-preview-bar .lpb-claim{background:#ffffff;color:#0f172a}
  #lovoson-preview-bar .lpb-close{background:transparent;border:none;color:#94a3b8;font-size:16px;line-height:1;padding:4px 6px;cursor:pointer;flex-shrink:0}
  #lovoson-preview-bar .lpb-close:hover{color:#fff}
  @media(max-width:768px){
    #lovoson-preview-bar{bottom:68px;padding:7px 8px 7px 12px;gap:8px;font-size:12px}
    #lovoson-preview-bar .lpb-label{display:none}
    #lovoson-preview-bar .lpb-btn{padding:6px 11px;font-size:11px}
  }
</style>
<div id="lovoson-preview-bar" role="region" aria-label="Custom website preview">
  <span class="lpb-dot" aria-hidden="true"></span>
  <span class="lpb-label">Preview built for <strong>${escapeHtml(biz.businessName)}</strong></span>
  <a id="lpb-vsl-link" href="${escapeHtml(vslUrl)}" target="_blank" rel="noopener" class="lpb-btn lpb-vsl">Watch 2 Min Walkthrough &#8594;</a>
  <a id="lpb-claim-link" href="${escapeHtml(enrollUrl)}" target="_blank" rel="noopener" class="lpb-btn lpb-claim">Claim Site ($0 Setup)</a>
  <button type="button" class="lpb-close" aria-label="Dismiss preview bar" onclick="document.getElementById('lovoson-preview-bar').remove()">&times;</button>
</div>
<script>
(function(){
  try {${trackingScript}
    var fallback = (window.__MOCKUP_CONFIG__ && window.__MOCKUP_CONFIG__.fallbackImage) || '';
    if (fallback) {
      document.querySelectorAll('img').forEach(function(img){
        img.addEventListener('error', function(){
          if (img.dataset.fallbackApplied) return;
          img.dataset.fallbackApplied = '1';
          img.src = fallback;
        });
      });
    }
  } catch (e) {}
})();
</script>`;

  return { headInject, bodyInject };
}

function buildTokenMap(record, options = {}) {
  const biz = record.business;
  const initials = getInitials(biz.businessName);
  const brandWords = splitBrandWords(biz.businessName, biz.tradeDisplay);
  const logoUri = buildMonogramSvgDataUri(initials, record.templateId);
  const media = resolveMediaUrls(record, options);
  const { headInject, bodyInject } = buildPreviewInjections(record, options);
  const year = String(new Date().getFullYear());
  const svc = idx => biz.services[idx] || biz.services[0];
  const rev = idx => biz.reviews[idx] || biz.reviews[0];
  const area = idx => biz.areas[idx] || biz.city;

  const footerLegalParts = [`Serving ${biz.location}`];
  if (media.usingGooglePhotos) {
    footerLegalParts.push(
      media.attributions.length
        ? `Photos via Google Business Profile (${media.attributions.join(', ')})`
        : 'Photos via Google Business Profile'
    );
  }

  const tokens = {
    BUSINESS_NAME: escapeHtml(biz.businessName),
    BRAND_WORD_1: escapeHtml(brandWords.word1),
    BRAND_WORD_2: escapeHtml(brandWords.word2),
    FAVICON_TEXT: escapeHtml(initials),
    LOGO_PATH: logoUri,
    TAGLINE: escapeHtml(biz.copy.tagline),
    META_DESCRIPTION: escapeHtml(`${biz.businessName} provides trusted ${biz.tradeLower} in ${biz.location}. Call ${biz.phone} for a free estimate.`),
    TRADE_DISPLAY: escapeHtml(biz.tradeDisplay),
    TRADE_LOWER: escapeHtml(biz.tradeLower),
    TRADE_ICON: escapeHtml(biz.tradeIcon),
    CITY: escapeHtml(biz.city),
    STATE: escapeHtml(biz.state),
    LOCATION: escapeHtml(biz.location),
    PHONE: escapeHtml(biz.phone),
    PHONE_RAW: escapeHtml(biz.phoneRaw),
    PHONE_PLACEHOLDER: escapeHtml(biz.phone),
    CITY_PLACEHOLDER: escapeHtml(biz.city),
    EMAIL: escapeHtml(biz.email),
    HOURS: escapeHtml(biz.hours),
    SOCIAL_HANDLE: escapeHtml(`Serving ${biz.city}`),
    GOOGLE_REVIEW_URL: escapeHtml(biz.googleReviewUrl || biz.googleMapsUri),
    MAP_QUERY_ENCODED: encodeURIComponent(biz.address && biz.address !== biz.location ? `${biz.businessName}, ${biz.address}` : `${biz.businessName}, ${biz.location}`),
    YEAR: year,
    FOOTER_LEGAL: escapeHtml(footerLegalParts.join(' · ')),
    FOOTER_TAGLINE: escapeHtml(biz.copy.aboutParagraph1),

    // Hero & Trust
    HERO_IMAGE_URL: escapeHtml(media.heroImage),
    HERO_IMAGE_ALT: escapeHtml(`${biz.businessName} ${biz.tradeLower} in ${biz.location}`),
    ABOUT_IMAGE_URL: escapeHtml(media.aboutImage),
    HERO_BADGE_TEXT: escapeHtml(`${biz.city}'s Trusted ${biz.tradeDisplay} Team`),
    HERO_HEADLINE_1: escapeHtml(biz.copy.heroHeadline1),
    HERO_HEADLINE_2: escapeHtml(biz.copy.heroHeadline2),
    HERO_HEADLINE_3: escapeHtml(biz.copy.heroHeadline3),
    HERO_SUBHEADLINE: escapeHtml(biz.copy.heroSubheadline),
    CTA_TEXT: 'Get Free Estimate',
    TRUST_BADGE_1: escapeHtml(`${biz.rating} Star Rated`),
    TRUST_BADGE_2: 'Licensed & Insured',
    TRUST_BADGE_3: 'Fast Local Response',
    TRUST_BADGE_4: 'Upfront Pricing',

    // Form
    FORM_HEADING: 'Request Your Free Quote',
    FORM_SUBHEADING: escapeHtml(`Tell ${biz.businessName} what you need and get a fast response.`),
    FORM_SUBMIT_TEXT: 'Get My Free Estimate',

    // Stats
    STAT_1_NUMBER: escapeHtml(String(biz.rating)),
    STAT_1_SUFFIX: '★',
    STAT_1_LABEL: 'Google Rating',
    STAT_2_NUMBER: escapeHtml(String(biz.yearsExp)),
    STAT_2_SUFFIX: '+',
    STAT_2_LABEL: 'Years Experience',
    STAT_3_NUMBER: escapeHtml(String(Math.max(biz.reviewCount, 25))),
    STAT_3_SUFFIX: '+',
    STAT_3_LABEL: 'Google Reviews',
    STAT_4_NUMBER: '100',
    STAT_4_SUFFIX: '%',
    STAT_4_LABEL: 'Satisfaction Focus',

    // About & Intro
    SERVICES_INTRO: escapeHtml(biz.copy.servicesIntro),
    ABOUT_PARAGRAPH_1: escapeHtml(biz.copy.aboutParagraph1),
    ABOUT_PARAGRAPH_2: escapeHtml(biz.copy.aboutParagraph2),

    // Impact & Process (Template 1)
    IMPACT_HEADLINE: escapeHtml(`Trusted Across ${biz.location}`),
    IMPACT_SUBTEXT: escapeHtml(`${biz.rating} stars across ${biz.reviewCount}+ Google reviews built on honest pricing, clean work, and fast communication.`),
    IMPACT_CTA: escapeHtml(`Call ${biz.phone}`),
    PROCESS_HEADLINE: 'Simple 4 Step Process',
    PROCESS_1_TITLE: 'Quick Call or Quote',
    PROCESS_1_DESC: 'Reach out by phone or form and hear back fast without waiting days.',
    PROCESS_2_TITLE: 'Clear Written Estimate',
    PROCESS_2_DESC: 'We inspect the scope and give you straightforward upfront pricing.',
    PROCESS_3_TITLE: 'Clean Execution',
    PROCESS_3_DESC: 'Our experienced crew completes the job on schedule with quality materials.',
    PROCESS_4_TITLE: 'Final Walkthrough',
    PROCESS_4_DESC: 'We verify every detail with you and leave your property spotless.',

    // CTA & Chat
    CTA_HEADLINE: escapeHtml(biz.copy.ctaHeadline),
    CTA_SUBTEXT: escapeHtml(biz.copy.ctaSubtext),
    AREAS_INTRO: escapeHtml(`Proudly providing residential and commercial ${biz.tradeLower} across ${biz.location} and nearby communities.`),
    CHAT_NOTIF_DEFAULT: escapeHtml(`Need a free quote in ${biz.city}? Tap to chat`),
    CHAT_WELCOME_MESSAGE: escapeHtml(`Hi there! Welcome to ${biz.businessName}. How can we help with your ${biz.tradeLower} project today?`),
    QUICK_REPLY_1_LABEL: 'Services',
    QUICK_REPLY_1_MSG: 'What services do you offer?',
    QUICK_REPLY_2_LABEL: 'Free Quote',
    QUICK_REPLY_2_MSG: 'How do I get a free quote?',
    QUICK_REPLY_3_LABEL: 'Service Areas',
    QUICK_REPLY_3_MSG: 'What areas do you serve?',
    QUICK_REPLY_4_LABEL: 'Hours & Phone',
    QUICK_REPLY_4_MSG: 'What are your hours and phone number?',

    // Gallery (Template 3)
    GALLERY_1_IMAGE: escapeHtml(media.galleryImages[0]),
    GALLERY_2_IMAGE: escapeHtml(media.galleryImages[1]),
    GALLERY_3_IMAGE: escapeHtml(media.galleryImages[2]),
    GALLERY_4_IMAGE: escapeHtml(media.galleryImages[3]),

    // Injections
    MOCKUP_HEAD_INJECT: headInject,
    MOCKUP_BODY_INJECT: bodyInject
  };

  for (let i = 1; i <= 6; i++) {
    const s = svc(i - 1);
    tokens[`SERVICE_${i}`] = escapeHtml(s.title);
    tokens[`SERVICE_${i}_DESC`] = escapeHtml(s.desc);
    tokens[`SERVICE_${i}_IMAGE`] = escapeHtml(media.serviceImages[i - 1]);
    tokens[`SERVICE_${i}_IMAGE_ALT`] = escapeHtml(`${s.title} by ${biz.businessName}`);
  }

  for (let i = 1; i <= 6; i++) {
    const r = rev(i - 1);
    tokens[`REVIEW_${i}_TEXT`] = escapeHtml(r.text);
    tokens[`REVIEW_${i}_AUTHOR`] = escapeHtml(r.author);
    tokens[`REVIEW_${i}_LOCATION`] = escapeHtml(r.location || biz.city);
  }

  for (let i = 1; i <= 3; i++) {
    const r = rev(i - 1);
    tokens[`REVIEW_GRID_${i}_TEXT`] = escapeHtml(r.text);
    tokens[`REVIEW_GRID_${i}_AUTHOR`] = escapeHtml(r.author);
    tokens[`REVIEW_GRID_${i}_LOCATION`] = escapeHtml(r.location || biz.city);
    tokens[`REVIEW_GRID_${i}_INITIALS`] = escapeHtml(getInitials(r.author));
  }

  for (let i = 1; i <= 12; i++) {
    tokens[`AREA_${i}`] = escapeHtml(area(i - 1));
  }

  return tokens;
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
    /\{phone\}/i,
    /\{service area\}/i
  ];
  for (const pat of singleBracePatterns) {
    if (pat.test(html)) issues.push(`Unreplaced legacy token matched: ${pat}`);
  }

  const forbiddenLegacy = [
    'Cbass Electric',
    '(619) 763-5578',
    'Your City, ST',
    '(000) 000-0000',
    'info@yourbusiness.com',
    'assets/chimney-cleaning.jpg',
    'assets/hero-bg.jpg'
  ];
  for (const literal of forbiddenLegacy) {
    if (html.includes(literal)) issues.push(`Legacy template string found: ${literal}`);
  }

  if (businessName && !html.includes(escapeHtml(businessName))) {
    issues.push('Rendered HTML does not contain business name');
  }

  if (html.length < 10000) {
    issues.push(`Rendered HTML suspiciously short (${html.length} bytes)`);
  }

  return {
    ok: issues.length === 0,
    issues,
    byteLength: Buffer.byteLength(html, 'utf8')
  };
}

function renderMockup(record, options = {}) {
  const rawHtml = loadTemplateHtml(record.templateId);
  const tokens = buildTokenMap(record, options);
  let rendered = rawHtml.replace(/\{\{([A-Z0-9_]+)\}\}/g, (match, key) => {
    return Object.prototype.hasOwnProperty.call(tokens, key) ? tokens[key] : match;
  });
  if (options.staticExport) {
    // Convert root-relative /static/template-X/... to ../static/template-X/... so it works
    // identically on BOTH kignleon.github.io/lovoson-mockup-engine/{slug}/ AND preview.lovoson.com/{slug}/
    rendered = rendered.replace(/(href|src)="\/static\/(template-[123]\/[^"]+)"/g, '$1="../static/$2"');
  }
  const validation = validateRenderedHtml(rendered, record.business.businessName);
  return { html: rendered, validation };
}

function renderExpiredPage(record) {
  const name = escapeHtml(record?.business?.businessName || 'Your Business');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Preview Expired | Lovoson Media</title>
  <style>
    body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#09090b;color:#f8fafc;font-family:Inter,system-ui,-apple-system,sans-serif;padding:24px}
    .card{max-width:480px;background:#18181b;border:1px solid rgba(255,255,255,.12);border-radius:20px;padding:36px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.5)}
    .badge{display:inline-block;padding:6px 14px;border-radius:999px;background:rgba(249,115,22,.14);color:#fb923c;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;margin-bottom:18px}
    h1{font-size:26px;margin:0 0 12px}
    p{color:#a1a1aa;line-height:1.6;margin:0 0 26px;font-size:15px}
    .btns{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
    a{padding:12px 20px;border-radius:12px;font-weight:700;font-size:14px;text-decoration:none}
    .primary{background:#f97316;color:#fff}
    .secondary{background:#27272a;color:#fff;border:1px solid rgba(255,255,255,.12)}
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">Preview Expired</div>
    <h1>This 14 Day Preview for ${name} Has Closed</h1>
    <p>Temporary preview links automatically expire after 14 days. Reply to our text or tap below to watch the quick 2 minute walkthrough and launch your live site with $0 setup.</p>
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
  const enrollUrl = config.ENROLL_URL;
  const bookingUrl = config.BOOKING_URL;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(biz.businessName)} | 2 Min Walkthrough by Lovoson Media</title>
  <style>
    *{box-sizing:border-box}
    body{margin:0;min-height:100vh;background:#09090b;color:#f8fafc;font-family:Inter,system-ui,-apple-system,sans-serif;padding:28px 18px}
    .wrap{max-width:860px;margin:0 auto}
    .top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:28px;flex-wrap:wrap}
    .brand{font-weight:800;font-size:15px;letter-spacing:.04em;color:#fff;text-transform:uppercase}
    .brand span{color:#f97316}
    .back{color:#a1a1aa;text-decoration:none;font-size:13px;font-weight:600;border:1px solid rgba(255,255,255,.12);padding:8px 14px;border-radius:999px}
    .back:hover{color:#fff;border-color:rgba(255,255,255,.3)}
    .hero{background:linear-gradient(145deg,#18181b,#111114);border:1px solid rgba(255,255,255,.12);border-radius:24px;padding:34px;box-shadow:0 24px 60px rgba(0,0,0,.45)}
    .pill{display:inline-flex;align-items:center;gap:8px;background:rgba(249,115,22,.14);color:#fb923c;border:1px solid rgba(249,115,22,.3);padding:6px 14px;border-radius:999px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;margin-bottom:16px}
    h1{margin:0 0 12px;font-size:clamp(26px,4vw,38px);line-height:1.15}
    .sub{color:#cbd5e1;font-size:16px;line-height:1.6;margin:0 0 24px}
    .video-box{background:#020617;border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:28px;text-align:center;margin-bottom:24px}
    .video-box p{color:#94a3b8;margin:0 0 18px;font-size:14px}
    .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin:24px 0}
    .feat{background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:16px}
    .feat strong{display:block;font-size:14px;margin-bottom:6px;color:#fff}
    .feat span{font-size:13px;color:#a1a1aa;line-height:1.5}
    .actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:24px}
    .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:14px 22px;border-radius:12px;font-weight:700;font-size:15px;text-decoration:none;cursor:pointer;border:none}
    .btn-primary{background:#f97316;color:#fff}
    .btn-white{background:#fff;color:#09090b}
    .btn-ghost{background:#27272a;color:#e4e4e7;border:1px solid rgba(255,255,255,.12)}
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
      <h1>The Website Is Free. Here Is How The $297/Mo System Pays For Itself In One Job.</h1>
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
        <a id="enroll-btn" class="btn btn-white" href="${escapeHtml(enrollUrl)}" target="_blank" rel="noopener">Launch My Site Now ($297/mo, $0 Setup)</a>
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
  validateRenderedHtml,
  renderExpiredPage,
  renderVslWrapperPage
};
