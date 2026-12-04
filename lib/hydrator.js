'use strict';

const fs = require('node:fs');
const path = require('node:path');
const config = require('./config');

let TEMPLATE_CACHE = null;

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

function getInitials(name = '') {
  const cleaned = String(name)
    .replace(/\b(llc|inc|corp|co|ltd)\b\.?/gi, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (!parts.length) return 'LM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function buildFaviconDataUri(initials) {
  const safeInitials = initials.replace(/[^A-Z0-9]/g, '').slice(0, 2) || 'LM';
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'><rect width='64' height='64' rx='14' fill='#2563eb'/><text x='50%' y='54%' text-anchor='middle' dy='.35em' font-family='Inter,Arial,sans-serif' font-weight='800' font-size='26' fill='#ffffff'>${safeInitials}</text></svg>`;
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

function buildSiteData(record) {
  const biz = record.business;
  const initials = getInitials(biz.businessName);
  const media = resolveMediaUrls(record);
  const year = String(new Date().getFullYear());

  const photoAttribution = media.usingGooglePhotos
    ? (media.attributions.length
        ? `Photos via Google Business Profile (${media.attributions.join(', ')})`
        : 'Photos via Google Business Profile')
    : '';

  const mapQuery = biz.address && biz.address !== biz.location
    ? `${biz.businessName}, ${biz.address}`
    : `${biz.businessName}, ${biz.location}`;

  return {
    slug: record.slug,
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
    services: (biz.services || []).slice(0, 6).map((s, idx) => ({
      title: s.title,
      desc: s.desc,
      image: media.serviceImages[idx] || media.fallbackImage
    })),
    reviews: (biz.reviews || []).slice(0, 6).map(r => ({
      author: r.author,
      location: r.location || biz.city,
      text: r.text,
      rating: Number(r.rating || 5),
      isGoogleReview: Boolean(r.isGoogleReview)
    })),
    areas: (biz.areas || []).slice(0, 12),
    conversion: {
      vslUrl: config.VSL_DESTINATION_URL,
      enrollUrl: config.ENROLL_URL,
      bookingUrl: config.BOOKING_URL
    }
  };
}

function buildPreviewInjections(record, siteData) {
  const slug = record.slug;
  const vslUrl = config.VSL_DESTINATION_URL;
  const enrollUrl = config.ENROLL_URL;

  const safeJson = JSON.stringify(siteData).replace(/</g, '\\u003c');
  const headInject = `<script>window.__MOCKUP_DATA__ = ${safeJson};</script>`;

  const bodyInject = `
<!-- Lovoson Custom Preview Bar & Real-Human View/VSL Tracking -->
<style>
  #lovoson-preview-bar{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:99998;display:flex;align-items:center;gap:12px;background:rgba(15,23,42,.95);color:#f8fafc;border:1px solid rgba(255,255,255,.16);border-radius:999px;padding:8px 10px 8px 18px;box-shadow:0 16px 40px rgba(0,0,0,.45);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);font-family:Inter,system-ui,-apple-system,sans-serif;font-size:13px;max-width:calc(100vw - 24px);white-space:nowrap}
  #lovoson-preview-bar .lpb-dot{width:8px;height:8px;border-radius:50%;background:#22c55e;box-shadow:0 0 10px #22c55e;flex-shrink:0}
  #lovoson-preview-bar .lpb-label{overflow:hidden;text-overflow:ellipsis;color:#cbd5e1}
  #lovoson-preview-bar .lpb-label strong{color:#fff}
  #lovoson-preview-bar .lpb-btn{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:999px;font-weight:700;font-size:12px;text-decoration:none;transition:transform .15s ease,opacity .15s ease;flex-shrink:0}
  #lovoson-preview-bar .lpb-btn:hover{transform:translateY(-1px);opacity:.95}
  #lovoson-preview-bar .lpb-vsl{background:#2563eb;color:#fff}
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

function renderMockup(record) {
  const rawHtml = loadTemplateHtml();
  const siteData = buildSiteData(record);
  const { headInject, bodyInject } = buildPreviewInjections(record, siteData);

  const tokens = {
    BUSINESS_NAME: escapeHtml(siteData.businessName),
    TRADE_DISPLAY: escapeHtml(siteData.tradeDisplay),
    CITY: escapeHtml(siteData.city),
    META_DESCRIPTION: escapeHtml(
      `${siteData.businessName} delivers trusted ${siteData.tradeLower} services in ${siteData.location}. Call ${siteData.phone} for a free estimate.`
    ),
    FAVICON_DATA_URI: buildFaviconDataUri(siteData.initials),
    OG_IMAGE_URL: escapeHtml(siteData.ogImage || siteData.media.fallbackImage),
    MOCKUP_HEAD_INJECT: headInject,
    MOCKUP_BODY_INJECT: bodyInject
  };

  const rendered = rawHtml.replace(/\{\{([A-Z0-9_]+)\}\}/g, (match, key) => {
    return Object.prototype.hasOwnProperty.call(tokens, key) ? tokens[key] : match;
  });

  const validation = validateRenderedHtml(rendered, siteData.businessName);
  return { html: rendered, validation, siteData };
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
    body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f172a;color:#f8fafc;font-family:Inter,system-ui,-apple-system,sans-serif;padding:24px}
    .card{max-width:480px;background:#1e293b;border:1px solid rgba(255,255,255,.12);border-radius:20px;padding:36px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.5)}
    .badge{display:inline-block;padding:6px 14px;border-radius:999px;background:rgba(37,99,235,.2);color:#60a5fa;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;margin-bottom:18px}
    h1{font-size:26px;margin:0 0 12px}
    p{color:#cbd5e1;line-height:1.6;margin:0 0 26px;font-size:15px}
    .btns{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
    a{padding:12px 20px;border-radius:12px;font-weight:700;font-size:14px;text-decoration:none}
    .primary{background:#2563eb;color:#fff}
    .secondary{background:#334155;color:#fff;border:1px solid rgba(255,255,255,.14)}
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
    body{margin:0;min-height:100vh;background:#0f172a;color:#f8fafc;font-family:Inter,system-ui,-apple-system,sans-serif;padding:28px 18px}
    .wrap{max-width:860px;margin:0 auto}
    .top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:28px;flex-wrap:wrap}
    .brand{font-weight:800;font-size:15px;letter-spacing:.04em;color:#fff;text-transform:uppercase}
    .brand span{color:#3b82f6}
    .back{color:#cbd5e1;text-decoration:none;font-size:13px;font-weight:600;border:1px solid rgba(255,255,255,.14);padding:8px 14px;border-radius:999px}
    .back:hover{color:#fff;border-color:rgba(255,255,255,.35)}
    .hero{background:linear-gradient(145deg,#1e293b,#0f172a);border:1px solid rgba(255,255,255,.12);border-radius:24px;padding:34px;box-shadow:0 24px 60px rgba(0,0,0,.45)}
    .pill{display:inline-flex;align-items:center;gap:8px;background:rgba(37,99,235,.18);color:#60a5fa;border:1px solid rgba(59,130,246,.35);padding:6px 14px;border-radius:999px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;margin-bottom:16px}
    h1{margin:0 0 12px;font-size:clamp(26px,4vw,38px);line-height:1.15}
    .sub{color:#cbd5e1;font-size:16px;line-height:1.6;margin:0 0 24px}
    .video-box{background:#020617;border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:28px;text-align:center;margin-bottom:24px}
    .video-box p{color:#94a3b8;margin:0 0 18px;font-size:14px}
    .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin:24px 0}
    .feat{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:16px}
    .feat strong{display:block;font-size:14px;margin-bottom:6px;color:#fff}
    .feat span{font-size:13px;color:#94a3b8;line-height:1.5}
    .actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:24px}
    .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:14px 22px;border-radius:12px;font-weight:700;font-size:15px;text-decoration:none;cursor:pointer;border:none}
    .btn-primary{background:#2563eb;color:#fff}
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
