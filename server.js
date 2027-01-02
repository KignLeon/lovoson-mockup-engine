'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const config = require('./lib/config');
const store = require('./lib/store');
const { enrichBusiness, lookupProfilePreview, fetchLiveGooglePhotoUri } = require('./lib/enricher');
const {
  renderMockup,
  renderSitemapXml,
  renderRobotsTxt,
  renderRootRobotsTxt,
  renderRootSitemapIndex,
  isValidRoute,
  buildSiteData,
  renderNotFoundPage,
  renderVslWrapperPage
} = require('./lib/hydrator');
const { COLOR_PRESETS, normalizeHex, defaultColorForTrade } = require('./lib/color-utils');
const ghl = require('./lib/ghl');
const claim = require('./lib/claim');
const { renderAdminPage } = require('./lib/admin-ui');

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8'
};

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function sendHtml(res, status, html) {
  res.writeHead(status, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(html)
  });
  res.end(html);
}

function sendText(res, status, contentType, body) {
  res.writeHead(status, {
    'Content-Type': contentType,
    'Cache-Control': 'public, max-age=3600',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function readBodyJson(req, maxBytes = 1_000_000) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function getBaseUrl(req) {
  if (config.HAS_EXPLICIT_PUBLIC_URL) return config.PUBLIC_BASE_URL;
  const protoHeader = String(req.headers['x-forwarded-proto'] || 'http').split(',')[0].trim();
  const hostHeader = String(req.headers['x-forwarded-host'] || req.headers.host || `127.0.0.1:${config.PORT}`).split(',')[0].trim();
  return `${protoHeader}://${hostHeader}`.replace(/\/+$/, '');
}

function resolveEffectiveColor(business = {}) {
  return normalizeHex(business.brandColor) || defaultColorForTrade(business.tradeKey, business.tradeDisplay);
}

function checkWebhookAuth(req) {
  if (!config.WEBHOOK_SECRET) return false;
  const provided = req.headers['x-webhook-secret'] || req.headers['authorization']?.replace(/^Bearer\s+/i, '');
  return provided === config.WEBHOOK_SECRET;
}

function checkAdminAuth(req) {
  if (!config.ADMIN_PASSWORD) return true;
  const auth = req.headers['authorization'] || '';
  if (!auth.startsWith('Basic ')) return false;
  try {
    const decoded = Buffer.from(auth.slice(6), 'base64').toString('utf8');
    const sep = decoded.indexOf(':');
    const pass = sep >= 0 ? decoded.slice(sep + 1) : decoded;
    return pass === config.ADMIN_PASSWORD;
  } catch {
    return false;
  }
}

function requireAdmin(req, res) {
  if (checkAdminAuth(req)) return true;
  res.writeHead(401, {
    'WWW-Authenticate': 'Basic realm="Lovoson Website Builder"',
    'Content-Type': 'text/plain; charset=utf-8'
  });
  res.end('Admin login required');
  return false;
}

function serveStaticAsset(req, res, pathname) {
  const match = pathname.match(/^\/static\/(pro-contractor)\/(.+)$/);
  if (!match) {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }

  const templateDir = path.resolve(config.TEMPLATES_DIR, match[1]);
  const requested = path.resolve(templateDir, match[2]);
  if (!requested.startsWith(templateDir + path.sep) || !fs.existsSync(requested) || fs.statSync(requested).isDirectory()) {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }

  const ext = path.extname(requested).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  const content = fs.readFileSync(requested);
  res.writeHead(200, {
    'Content-Type': mime,
    'Cache-Control': 'public, max-age=300, must-revalidate',
    'Content-Length': content.length
  });
  res.end(content);
}

/**
 * ToS-compliant live Google Place Photo redirect proxy.
 * Keeps GOOGLE_PLACES_API_KEY private on server and never stores/caches Google image bytes on disk.
 */
async function handlePhotoProxy(req, res, slug, idxStr, urlObj) {
  const rec = store.getMockup(slug);
  if (!rec) {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }

  const idx = parseInt(idxStr, 10);
  const width = Math.min(2400, Math.max(400, parseInt(urlObj.searchParams.get('w') || '1200', 10)));
  const photos = rec.business.googlePhotos || [];
  const photo = Number.isInteger(idx) && idx >= 0 ? photos[idx] : null;
  const fallbackGallery = rec.business.media?.gallery || [];
  const fallbackUrl = (Number.isInteger(idx) && fallbackGallery.length ? fallbackGallery[idx % fallbackGallery.length] : null)
    || rec.business.media?.heroImage
    || 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80';

  if (photo && photo.name) {
    const liveUri = await fetchLiveGooglePhotoUri(photo.name, width);
    if (liveUri) {
      res.writeHead(302, {
        Location: liveUri,
        'Cache-Control': 'private, max-age=300'
      });
      res.end();
      return;
    }
  }

  // Never long-cache fallback redirects so a transient photo lookup blip doesn't stick stock imagery
  res.writeHead(302, {
    Location: fallbackUrl,
    'Cache-Control': 'no-store'
  });
  res.end();
}

async function handleLookup(req, res) {
  let body;
  try {
    body = await readBodyJson(req);
  } catch (err) {
    return sendJson(res, 400, { ok: false, error: err.message });
  }

  const result = await lookupProfilePreview({
    googleUrl: body.googleUrl || body.shareUrl || body.mapsUrl || body.googleProfileUrl || '',
    companyName: body.companyName || body.company_name || '',
    city: body.city || '',
    state: body.state || '',
    phone: body.phone || '',
    placeId: body.placeId || body.google_place_id || '',
    trade: body.trade || ''
  });

  return sendJson(res, result.ok ? 200 : 422, result);
}

async function handleGenerate(req, res) {
  // Allow either valid GHL webhook secret OR authenticated Admin session (or open if neither is set locally)
  const webhookOk = checkWebhookAuth(req);
  const adminOk = checkAdminAuth(req);
  if ((config.WEBHOOK_SECRET || config.ADMIN_PASSWORD) && !webhookOk && !adminOk) {
    return sendJson(res, 401, { ok: false, error: 'Unauthorized: sign in to /admin or pass x-webhook-secret' });
  }

  let body;
  try {
    body = await readBodyJson(req);
  } catch (err) {
    return sendJson(res, 400, { ok: false, error: err.message });
  }

  // Merge GHL customData wrapper cleanly if GHL sends standard workflow webhook payload
  const cd = (body.customData && typeof body.customData === 'object') ? body.customData : {};
  const pick = (...vals) => vals.find(v => v !== undefined && v !== null && String(v).trim() !== '') || '';

  const requestedBrandColor = normalizeHex(pick(cd.brandColor, body.brandColor)) || '';

  const input = {
    contactId: pick(cd.contactId, cd.contact_id, body.contactId, body.contact_id, body.id),
    googleUrl: pick(cd.googleUrl, cd.google_profile_url, body.googleUrl, body.shareUrl, body.mapsUrl, body.googleProfileUrl, body.google_profile_url),
    companyName: pick(cd.companyName, cd.company_name, body.companyName, body.company_name, body.businessName, body.business_name, body.name),
    phone: pick(cd.phone, body.phone, body.phone_number),
    email: pick(cd.email, body.email),
    city: pick(cd.city, body.city),
    state: pick(cd.state, body.state),
    address: pick(cd.address, body.address, body.address1),
    trade: pick(cd.trade, body.trade, body.industry, body.niche),
    placeId: pick(cd.placeId, cd.google_place_id, body.placeId, body.google_place_id),
    hours: pick(cd.hours, body.hours),
    brandColor: requestedBrandColor,
    rating: body.rating ?? cd.rating,
    reviewCount: body.reviewCount ?? cd.reviewCount,
    reviews: body.reviews,
    services: body.services,
    photoUrls: body.photoUrls,
    useGooglePhotos: body.useGooglePhotos,
    // Auto-select top match when triggered via automated GHL workflow (never stall automation with interactive picker)
    autoSelectBest: Boolean(body.autoSelectBest || cd.autoSelectBest || webhookOk || pick(cd.contactId, cd.contact_id, body.contactId, body.contact_id))
  };

  if (!input.companyName && !input.googleUrl && !input.placeId) {
    return sendJson(res, 400, { ok: false, error: 'Provide googleUrl, placeId, or companyName' });
  }

  try {
    const business = await enrichBusiness(input);
    business.brandColor = requestedBrandColor;

    const slug = store.generateSlug(business.businessName, business.city);
    const now = new Date();
    const baseUrl = getBaseUrl(req);

    const record = {
      slug,
      templateId: config.TEMPLATE_ID,
      createdAt: now.toISOString(),
      expiresAt: null,
      business,
      stats: {
        views: 0,
        vslClicks: 0,
        maxVslPercent: 0,
        firstViewedAt: null,
        lastViewedAt: null,
        vslClickedAt: null
      }
    };

    // Pre-delivery validation gate BEFORE saving or syncing to GHL
    const { validation, siteData } = renderMockup(record, baseUrl);
    if (!validation.ok) {
      await ghl.notifyDiscord({
        title: `Mockup Validation Failed: ${business.businessName}`,
        description: validation.issues.join('\n'),
        color: 0xef4444
      });
      return sendJson(res, 422, {
        ok: false,
        error: 'Pre-delivery validation failed',
        issues: validation.issues
      });
    }

    store.saveMockup(record);

    const previewUrl = `${baseUrl}/m/${slug}`;
    const vslUrl = `${baseUrl}/vsl/${slug}`;

    const ghlSync = await ghl.syncMockupReady({
      contactId: business.contactId,
      previewUrl,
      placeId: business.placeId
    });

    await ghl.notifyDiscord({
      title: `Mockup Live: ${business.businessName}`,
      description: `Built Pro Contractor preview (${business.tradeDisplay}) for **${business.location}**`,
      color: 0x22c55e,
      fields: [
        { name: 'Live Preview URL', value: previewUrl, inline: false },
        { name: 'VSL Wrapper', value: vslUrl, inline: false },
        {
          name: 'Google Profile',
          value: `Places: ${business.enrichmentSource.placesMatched ? 'Live Match' : 'Fallback'} | Photos: ${business.enrichmentSource.googlePhotoCount} | Reviews: ${business.enrichmentSource.googleReviewCount}`,
          inline: true
        }
      ]
    });

    return sendJson(res, 200, {
      ok: true,
      slug,
      templateId: record.templateId,
      brandColor: siteData.brandColor,
      previewUrl,
      vslUrl,
      expiresAt: record.expiresAt,
      validation,
      enrichmentSource: business.enrichmentSource,
      ghlSync
    });
  } catch (err) {
    return sendJson(res, err.statusCode || 500, {
      ok: false,
      code: err.code || undefined,
      shareUrl: err.shareUrl || undefined,
      query: err.query || undefined,
      candidates: err.candidates || undefined,
      error: err.message
    });
  }
}

async function handleTrackView(req, res) {
  let body;
  try {
    body = await readBodyJson(req);
  } catch {
    return sendJson(res, 400, { ok: false, error: 'Invalid JSON' });
  }

  const slug = String(body.slug || '').trim();
  const ua = req.headers['user-agent'] || '';
  if (!slug) return sendJson(res, 400, { ok: false, error: 'slug is required' });

  if (store.isLikelyBot(ua) && !body.forceHumanTest) {
    return sendJson(res, 200, { ok: true, ignored: 'bot_user_agent' });
  }

  const result = store.recordView(slug, { userAgent: ua });
  if (!result) return sendJson(res, 404, { ok: false, error: 'Mockup not found' });

  let ghlSync = { skipped: true };
  if (result.firstHumanView) {
    ghlSync = await ghl.syncMockupViewed({ contactId: result.record.business.contactId });
    await ghl.notifyDiscord({
      title: `HOT LEAD VIEWED MOCKUP: ${result.record.business.businessName}`,
      description: `Prospect just opened their personalized website preview!`,
      color: 0xf97316,
      fields: [
        { name: 'Location', value: result.record.business.location, inline: true },
        { name: 'Phone', value: result.record.business.phone, inline: true },
        { name: 'Preview', value: `${getBaseUrl(req)}/m/${slug}`, inline: false }
      ]
    });
  }

  return sendJson(res, 200, {
    ok: true,
    slug,
    views: result.record.stats.views,
    firstHumanView: result.firstHumanView,
    ghlSync
  });
}

async function handleTrackVsl(req, res) {
  let body;
  try {
    body = await readBodyJson(req);
  } catch {
    return sendJson(res, 400, { ok: false, error: 'Invalid JSON' });
  }

  const slug = String(body.slug || '').trim();
  if (!slug) return sendJson(res, 400, { ok: false, error: 'slug is required' });

  const result = store.recordVslEvent(slug, {
    percent: body.percent,
    clicked: body.clicked !== false
  });
  if (!result) return sendJson(res, 404, { ok: false, error: 'Mockup not found' });

  const ghlSync = await ghl.syncVslEngagement({
    contactId: result.record.business.contactId,
    percent: result.record.stats.maxVslPercent,
    clicked: result.firstVslClick
  });

  if (result.firstVslClick || Number(body.percent) >= 75) {
    await ghl.notifyDiscord({
      title: `VSL Engagement (${result.record.stats.maxVslPercent}%): ${result.record.business.businessName}`,
      description: `Prospect clicked into the 2 minute walkthrough or Stripe checkout!`,
      color: 0x3b82f6,
      fields: [
        { name: 'Phone', value: result.record.business.phone, inline: true },
        { name: 'Max Watch', value: `${result.record.stats.maxVslPercent}%`, inline: true }
      ]
    });
  }

  return sendJson(res, 200, {
    ok: true,
    slug,
    vslClicks: result.record.stats.vslClicks,
    maxVslPercent: result.record.stats.maxVslPercent,
    ghlSync
  });
}

async function handleTogglePhotos(req, res, slug) {
  let body;
  try {
    body = await readBodyJson(req);
  } catch {
    return sendJson(res, 400, { ok: false, error: 'Invalid JSON' });
  }

  const rec = store.getMockup(slug);
  if (!rec) return sendJson(res, 404, { ok: false, error: 'Mockup not found' });

  rec.business.useGooglePhotos = Boolean(body.useGooglePhotos);
  store.saveMockup(rec);
  return sendJson(res, 200, {
    ok: true,
    slug,
    useGooglePhotos: rec.business.useGooglePhotos
  });
}

async function handleUpdateTheme(req, res, slug) {
  let body;
  try {
    body = await readBodyJson(req);
  } catch {
    return sendJson(res, 400, { ok: false, error: 'Invalid JSON' });
  }

  const rec = store.getMockup(slug);
  if (!rec) return sendJson(res, 404, { ok: false, error: 'Mockup not found' });

  const rawColor = body.brandColor === undefined || body.brandColor === null ? '' : String(body.brandColor).trim();
  if (rawColor === '') {
    rec.business.brandColor = '';
  } else {
    const valid = normalizeHex(rawColor);
    if (!valid) {
      return sendJson(res, 400, { ok: false, error: 'Invalid hex color. Use #rrggbb or empty string for auto.' });
    }
    rec.business.brandColor = valid;
  }

  store.saveMockup(rec);
  const effectiveHex = resolveEffectiveColor(rec.business);
  return sendJson(res, 200, {
    ok: true,
    slug,
    brandColor: effectiveHex,
    auto: !rec.business.brandColor
  });
}

function getIntegrationsStatus() {
  return {
    ghl: Boolean(config.GHL_SUBACCOUNT_TOKEN),
    googlePlaces: Boolean(config.GOOGLE_PLACES_API_KEY),
    aiCopy: config.GEMINI_API_KEY ? `gemini (${config.GEMINI_MODEL})` : config.OPENAI_API_KEY ? `openai (${config.OPENAI_MODEL})` : 'deterministic',
    discord: Boolean(config.DISCORD_WEBHOOK_URL),
    webhookSecured: Boolean(config.WEBHOOK_SECRET),
    remoteStorage: store.hasRemoteStorage() ? `${config.GITHUB_REPO}@${config.GITHUB_DATA_BRANCH}` : 'local-disk'
  };
}

/**
 * Self-healing recovery for /m/:slug when running on ephemeral free containers (e.g. Render Free restarts).
 * If a prospect opens a previously shared preview link after a server restart, automatically restores it
 * live from Google Places using the slug so prospects never hit a broken or expired page.
 */
async function tryAutoRestoreMockup(slug, baseUrl = '') {
  if (!config.GOOGLE_PLACES_API_KEY) return null;
  const cleaned = String(slug || '').replace(/-[0-9a-f]{4}$/i, '').replace(/-/g, ' ').trim();
  if (cleaned.split(/\s+/).length < 2) return null;
  try {
    const business = await enrichBusiness({
      companyName: cleaned,
      autoSelectBest: true
    });
    if (!business?.enrichmentSource?.placesMatched) return null;
    const now = new Date();
    const record = {
      slug,
      templateId: config.TEMPLATE_ID,
      createdAt: now.toISOString(),
      expiresAt: null,
      business,
      stats: {
        views: 0,
        vslClicks: 0,
        maxVslPercent: 0,
        firstViewedAt: null,
        lastViewedAt: null,
        vslClickedAt: null
      }
    };
    const { validation } = renderMockup(record, baseUrl);
    if (!validation.ok) return null;
    store.saveMockup(record);
    console.log(`[self-heal] Restored /m/${slug} live from Google Places (${business.businessName})`);
    return record;
  } catch {
    return null;
  }
}

const ONBOARDING_HITS = new Map();

async function handleOnboarding(req, res) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  const now = Date.now();
  const hits = (ONBOARDING_HITS.get(ip) || []).filter(t => now - t < 3_600_000);
  if (hits.length >= 10) return sendJson(res, 429, { ok: false, error: 'Too many submissions. Please try again later.' });
  hits.push(now);
  ONBOARDING_HITS.set(ip, hits);

  let body;
  try {
    body = await readBodyJson(req, 16_000_000);
  } catch (err) {
    return sendJson(res, 400, { ok: false, error: /too large/i.test(err.message) ? 'Photos are too large. Try fewer photos.' : 'Invalid request' });
  }
  if (body.website_hp) return sendJson(res, 200, { ok: true }); // honeypot
  const email = String(body.email || '').trim();
  if (!String(body.businessName || '').trim() || !String(body.contactName || '').trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !String(body.cellPhone || '').trim()) {
    return sendJson(res, 400, { ok: false, error: 'Please fill in business name, your name, a valid email and your cell phone.' });
  }
  try {
    const baseUrl = getBaseUrl(req);
    const slug = String(body.slug || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
    const record = slug ? store.getMockup(slug) : null;
    const { submission, ghl: ghlResult } = await claim.saveOnboarding(body, { baseUrl, record });
    return sendJson(res, 200, { ok: true, id: submission.id, ghl: ghlResult });
  } catch (err) {
    console.error('[onboarding] failed:', err);
    return sendJson(res, 500, { ok: false, error: 'Could not save your info. Please try again or call us.' });
  }
}

async function handleRequest(req, res) {
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = urlObj.pathname;

  // Ensure any mockups persisted to GitHub branch are loaded into local cache on cold start
  if (pathname !== '/health' && !pathname.startsWith('/static/')) {
    await store.hydrateFromRemote();
  }

  if (pathname.startsWith('/api/')) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-webhook-secret');
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }
  }

  if (req.method === 'GET' && pathname.startsWith('/static/')) {
    return serveStaticAsset(req, res, pathname);
  }

  // Live Google Place Photo proxy
  const photoMatch = pathname.match(/^\/api\/photo\/([a-z0-9-]+)\/(\d+)$/i);
  if (req.method === 'GET' && photoMatch) {
    return handlePhotoProxy(req, res, photoMatch[1], photoMatch[2], urlObj);
  }

  if (req.method === 'GET' && pathname === '/health') {
    return sendJson(res, 200, {
      ok: true,
      service: 'lovoson-mockup-engine',
      template: config.TEMPLATE_ID,
      ttlDays: config.MOCKUP_TTL_DAYS,
      integrations: getIntegrationsStatus()
    });
  }

  if (req.method === 'GET' && pathname === '/') {
    res.writeHead(302, { Location: '/admin' });
    res.end();
    return;
  }

  if (req.method === 'GET' && pathname === '/admin') {
    if (!requireAdmin(req, res)) return;
    const html = renderAdminPage({
      baseUrl: getBaseUrl(req),
      integrations: getIntegrationsStatus(),
      webhookProtected: Boolean(config.WEBHOOK_SECRET && !config.ADMIN_PASSWORD),
      colorPresets: COLOR_PRESETS
    });
    return sendHtml(res, 200, html);
  }

  const sitemapMatch = pathname.match(/^\/m\/([a-z0-9-]+)\/sitemap\.xml$/i);
  if (req.method === 'GET' && sitemapMatch) {
    const baseUrl = getBaseUrl(req);
    let rec = store.getMockup(sitemapMatch[1]);
    if (!rec) rec = await tryAutoRestoreMockup(sitemapMatch[1], baseUrl);
    if (!rec) {
      return sendText(res, 404, 'text/plain; charset=utf-8', 'Not Found');
    }
    return sendText(res, 200, 'application/xml; charset=utf-8', renderSitemapXml(rec, baseUrl));
  }

  const robotsMatch = pathname.match(/^\/m\/([a-z0-9-]+)\/robots\.txt$/i);
  if (req.method === 'GET' && robotsMatch) {
    const baseUrl = getBaseUrl(req);
    let rec = store.getMockup(robotsMatch[1]);
    if (!rec) rec = await tryAutoRestoreMockup(robotsMatch[1], baseUrl);
    if (!rec) {
      return sendText(res, 404, 'text/plain; charset=utf-8', 'Not Found');
    }
    return sendText(res, 200, 'text/plain; charset=utf-8', renderRobotsTxt(rec, baseUrl));
  }

  // ---- Checkout page + post-payment onboarding -------------------------------
  const claimMatch = pathname.match(/^\/claim\/([a-z0-9-]+)\/?$/i);
  if (req.method === 'GET' && claimMatch) {
    const baseUrl = getBaseUrl(req);
    let rec = store.getMockup(claimMatch[1]);
    if (!rec) rec = await tryAutoRestoreMockup(claimMatch[1], baseUrl);
    if (!rec) {
      res.writeHead(302, { Location: config.ENROLL_URL });
      res.end();
      return;
    }
    return sendHtml(res, 200, claim.renderClaimPage(rec, baseUrl));
  }

  if (req.method === 'GET' && (pathname === '/welcome' || pathname === '/welcome/')) {
    const slugQ = String(urlObj.searchParams.get('slug') || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
    const rec = slugQ ? store.getMockup(slugQ) : null;
    return sendHtml(res, 200, claim.renderWelcomePage(rec));
  }

  if (req.method === 'POST' && pathname === '/api/onboarding') {
    return handleOnboarding(req, res);
  }

  if (req.method === 'GET' && pathname === '/api/onboarding') {
    if (!requireAdmin(req, res)) return;
    return sendJson(res, 200, { ok: true, submissions: claim.listOnboarding() });
  }

  const onbFileMatch = pathname.match(/^\/api\/onboarding\/([0-9a-f-]+)\/([a-z0-9._-]+)$/i);
  if (req.method === 'GET' && onbFileMatch) {
    if (!requireAdmin(req, res)) return;
    const file = claim.resolveOnboardingFile(onbFileMatch[1], onbFileMatch[2]);
    if (!file) {
      res.writeHead(404);
      res.end('Not Found');
      return;
    }
    const ext = path.extname(file).toLowerCase();
    const type = MIME_TYPES[ext] || (ext === '.jpg' ? 'image/jpeg' : ext === '.webp' ? 'image/webp' : 'application/octet-stream');
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'private, no-store' });
    fs.createReadStream(file).pipe(res);
    return;
  }

  // Root-level robots.txt + sitemap index (crawlers only look at the domain root)
  if (req.method === 'GET' && pathname === '/robots.txt') {
    return sendText(res, 200, 'text/plain; charset=utf-8', renderRootRobotsTxt(getBaseUrl(req)));
  }
  if (req.method === 'GET' && pathname === '/sitemap.xml') {
    return sendText(res, 200, 'application/xml; charset=utf-8', renderRootSitemapIndex(store.listMockups(), getBaseUrl(req)));
  }

  // /m/<slug> and real sub-URLs: /m/<slug>/about, /services, /services/<svc>, /gallery, /contact
  const mockupMatch = pathname.match(/^\/m\/([a-z0-9-]+)(\/[a-z0-9\-\/]*)?$/i);
  if (req.method === 'GET' && mockupMatch) {
    const baseUrl = getBaseUrl(req);
    let rec = store.getMockup(mockupMatch[1]);
    if (!rec) {
      rec = await tryAutoRestoreMockup(mockupMatch[1], baseUrl);
    }
    if (!rec) {
      return sendHtml(res, 404, renderNotFoundPage());
    }
    const route = mockupMatch[2] || '/';
    if (route === '/gallery' || route === '/gallery/') {
      res.writeHead(301, { Location: `/m/${mockupMatch[1]}/projects` });
      res.end();
      return;
    }
    if (route !== '/' && !isValidRoute(buildSiteData(rec, baseUrl), route)) {
      return sendHtml(res, 404, renderNotFoundPage());
    }
    // one URL per page: strip trailing slash
    if (route.length > 1 && route.endsWith('/')) {
      res.writeHead(301, { Location: `/m/${mockupMatch[1]}${route.replace(/\/+$/, '')}` });
      res.end();
      return;
    }
    const { html, validation } = renderMockup(rec, baseUrl, route);
    if (!validation.ok) {
      return sendJson(res, 500, { ok: false, error: 'Template validation failed', issues: validation.issues });
    }
    return sendHtml(res, 200, html);
  }

  const vslMatch = pathname.match(/^\/vsl\/([a-z0-9-]+)\/?$/i);
  if (req.method === 'GET' && vslMatch) {
    const rec = store.getMockup(vslMatch[1]);
    if (!rec) {
      res.writeHead(302, { Location: config.VSL_DESTINATION_URL });
      res.end();
      return;
    }
    return sendHtml(res, 200, renderVslWrapperPage(rec));
  }

  if (req.method === 'POST' && pathname === '/api/lookup') {
    if (!requireAdmin(req, res)) return;
    return handleLookup(req, res);
  }
  if (req.method === 'POST' && pathname === '/api/generate') {
    return handleGenerate(req, res);
  }
  if (req.method === 'POST' && pathname === '/api/track/view') {
    return handleTrackView(req, res);
  }
  if (req.method === 'POST' && pathname === '/api/track/vsl') {
    return handleTrackVsl(req, res);
  }
  if (req.method === 'GET' && pathname === '/api/mockups') {
    if (!requireAdmin(req, res)) return;
    const mockups = store.listMockups().map(m => ({
      ...m,
      effectiveColor: resolveEffectiveColor(m.business),
      autoColor: !normalizeHex(m.business?.brandColor)
    }));
    return sendJson(res, 200, { ok: true, mockups });
  }

  const photoToggleMatch = pathname.match(/^\/api\/mockups\/([a-z0-9-]+)\/photos$/i);
  if (req.method === 'POST' && photoToggleMatch) {
    if (!requireAdmin(req, res)) return;
    return handleTogglePhotos(req, res, photoToggleMatch[1]);
  }

  const themeMatch = pathname.match(/^\/api\/mockups\/([a-z0-9-]+)\/theme$/i);
  if (req.method === 'POST' && themeMatch) {
    if (!requireAdmin(req, res)) return;
    return handleUpdateTheme(req, res, themeMatch[1]);
  }

  const deleteMatch = pathname.match(/^\/api\/mockups\/([a-z0-9-]+)$/i);
  if (req.method === 'DELETE' && deleteMatch) {
    if (!requireAdmin(req, res)) return;
    const ok = store.deleteMockup(deleteMatch[1]);
    return sendJson(res, ok ? 200 : 404, { ok });
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not Found');
}

const server = http.createServer((req, res) => {
  handleRequest(req, res).catch(err => {
    if (!res.headersSent) {
      sendJson(res, 500, { ok: false, error: err.message });
    }
  });
});

if (require.main === module) {
  store.hydrateFromRemote().catch(() => {});
  server.listen(config.PORT, config.HOST, () => {
    console.log(`[lovoson-mockup-engine] template=${config.TEMPLATE_ID} dataDir=${config.DATA_DIR} remoteStorage=${store.hasRemoteStorage()}`);
    console.log(`[lovoson-mockup-engine] running at ${config.PUBLIC_BASE_URL}`);
    console.log(`[lovoson-mockup-engine] admin dashboard: ${config.PUBLIC_BASE_URL}/admin`);
  });
}

module.exports = { server, handleRequest };
