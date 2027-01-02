'use strict';

// Keep E2E offline & zero-quota by blanking external keys before config loads
process.env.GOOGLE_PLACES_API_KEY = '';
process.env.GHL_SUBACCOUNT_TOKEN = '';
process.env.GEMINI_API_KEY = '';
process.env.OPENAI_API_KEY = '';
process.env.DISCORD_WEBHOOK_URL = '';
process.env.ADMIN_PASSWORD = '';
process.env.WEBHOOK_SECRET = '';
process.env.PUBLIC_BASE_URL = '';
process.env.RAILWAY_PUBLIC_DOMAIN = '';
process.env.RENDER_EXTERNAL_URL = '';
process.env.GITHUB_TOKEN = '';

const assert = require('node:assert/strict');
const { Readable } = require('node:stream');
const { handleRequest } = require('./server');
const store = require('./lib/store');
const { parseGoogleUrlSync, resolveGoogleUrl } = require('./lib/google-url');

async function invoke(method, urlPath, { headers = {}, body = null } = {}) {
  const payload = body !== null
    ? Buffer.from(typeof body === 'string' ? body : JSON.stringify(body), 'utf8')
    : null;

  const req = new Readable({
    read() {
      if (payload) this.push(payload);
      this.push(null);
    }
  });
  req.method = method;
  req.url = urlPath;
  req.headers = {
    host: 'preview.lovoson.com',
    'x-forwarded-proto': 'https',
    ...Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]))
  };

  return new Promise((resolve, reject) => {
    const outHeaders = {};
    const chunks = [];
    let statusCode = 200;

    const res = {
      headersSent: false,
      setHeader(k, v) { outHeaders[k.toLowerCase()] = v; },
      writeHead(code, hdrs = {}) {
        statusCode = code;
        this.headersSent = true;
        for (const [k, v] of Object.entries(hdrs)) outHeaders[k.toLowerCase()] = v;
      },
      write(chunk) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      },
      end(chunk) {
        if (chunk !== undefined && chunk !== null) this.write(chunk);
        const text = Buffer.concat(chunks).toString('utf8');
        resolve({
          status: statusCode,
          headers: outHeaders,
          text: async () => text,
          json: async () => JSON.parse(text)
        });
      }
    };

    Promise.resolve(handleRequest(req, res)).catch(reject);
  });
}

async function run() {
  const createdSlugs = [];
  console.log('[E2E] Running Pro Contractor Mockup Engine verification');

  // 1. Google Business URL parsing checks
  const fullMaps = parseGoogleUrlSync(
    'https://www.google.com/maps/place/Apex+Roofing+%26+Solar/@32.715736,-117.161087,17z/data=!4m6!3m5!1s0x80d9530fad921e4b:0x9a4b76e9a1f1e02f!8m2!3d32.715736!4d-117.161087!16s%2Fg%2F11c'
  );
  assert.equal(fullMaps.queryName, 'Apex Roofing & Solar');
  assert.equal(fullMaps.lat, 32.715736);
  assert.equal(fullMaps.lng, -117.161087);
  assert.ok(fullMaps.cid.length > 5);

  const placeIdDirect = parseGoogleUrlSync('ChIJd8BlQ2BZwokRAFUEcm_qrcA');
  assert.equal(placeIdDirect.placeId, 'ChIJd8BlQ2BZwokRAFUEcm_qrcA');

  const mockJsGatedFetch = async (url) => {
    if (url.startsWith('https://share.google/')) {
      return { status: 302, ok: false, headers: new Headers({ location: 'https://www.google.com/share.google?q=lvxDnpf7ZYIkznyhA' }) };
    }
    return { status: 200, ok: true, headers: new Headers(), text: async () => '<meta content="0;url=/httpservice/retry/enablejs" http-equiv="refresh">' };
  };
  const gated = await resolveGoogleUrl('https://share.google/lvxDnpf7ZYIkznyhA', { fetchImpl: mockJsGatedFetch });
  assert.equal(gated.jsGatedShareLink, true);
  assert.equal(gated.resolved, false);

  const mockMapsShortFetch = async () => ({
    status: 302,
    ok: false,
    headers: new Headers({
      location: 'https://www.google.com/maps/place/Harbor+Roofing+SD/@32.72,-117.15,16z/data=!3m1!1sChIJHarborRoofing99'
    })
  });
  const expanded = await resolveGoogleUrl('https://maps.app.goo.gl/abc123XYZ', { fetchImpl: mockMapsShortFetch });
  assert.equal(expanded.resolved, true);
  assert.equal(expanded.queryName, 'Harbor Roofing SD');
  assert.equal(expanded.placeId, 'ChIJHarborRoofing99');

  // DurableDeepLinkUi interstitial fallback (maps.app.goo.gl returning data-desktop-link HTML)
  const mockDeepLinkFetch = async (url) => {
    if (url.includes('_imcp=1')) {
      return {
        status: 302,
        ok: false,
        headers: new Headers({
          location: 'https://www.google.com/maps/place/Roofing+By+SolarTech/@32.8503806,-116.8696384,969m/data=!3m1!1s0x80d95f6e495ce121:0x15d544cda5284ac4'
        })
      };
    }
    return {
      status: 200,
      ok: true,
      headers: new Headers(),
      text: async () => '<div data-desktop-link="https://maps.app.goo.gl/1V43GRbL8vy6ch6p8?_imcp=1"></div>'
    };
  };
  const deepLinked = await resolveGoogleUrl('https://maps.app.goo.gl/1V43GRbL8vy6ch6p8', { fetchImpl: mockDeepLinkFetch });
  assert.equal(deepLinked.resolved, true);
  assert.equal(deepLinked.queryName, 'Roofing By SolarTech');
  assert.equal(deepLinked.lat, 32.8503806);
  console.log('  [PASS] Google URL parser (Maps URL, Place ID, CID, maps.app.goo.gl, DurableDeepLinkUi, share.google detection)');

  // 1b. Niche classification & dynamic fallback checks (never mislabel Auto Detailing or unknown niches as Construction)
  const { classifyTrade } = require('./lib/trade-media');
  const autoDet = classifyTrade("Zach's Auto Detailing Car detailing service", 'Car detailing service');
  assert.equal(autoDet.key, 'auto_detailing');
  assert.equal(autoDet.display, 'Auto Detailing');
  assert.ok(autoDet.services.some(s => /Ceramic Coating/i.test(s.title)));

  const treeBiz = classifyTrade('La Costa Tree Service & Maintenance Inc.', 'Tree service');
  assert.equal(treeBiz.key, 'tree_service');
  assert.equal(treeBiz.display, 'Tree Service');

  const dynBiz = classifyTrade('Pacific Custom Welding', 'Welder');
  assert.equal(dynBiz.display, 'Welder');
  assert.ok(!/construction|remodel/i.test(dynBiz.display));
  console.log('  [PASS] Trade classifier (22+ niches + dynamic Google primaryType fallback)');

  // 2. Health check
  const healthRes = await invoke('GET', '/health');
  assert.equal(healthRes.status, 200);
  const health = await healthRes.json();
  assert.equal(health.ok, true);
  assert.equal(health.template, 'pro-contractor');
  console.log('  [PASS] GET /health reports single pro-contractor template');

  // 3. Generate from Google Maps URL + verify hydrated HTML, window.__MOCKUP_DATA__, real reviews, photo proxy, zero legacy placeholders
  const urlOnlyGenRes = await invoke('POST', '/api/generate', {
    headers: { 'Content-Type': 'application/json' },
    body: {
      googleUrl: 'https://www.google.com/maps/place/Coastal+Roofing+%26+Repair/@32.7157,-117.1611,17z/data=!3m1!1sChIJCoastalRoof12345',
      city: 'San Diego',
      state: 'CA',
      reviews: [
        { author: 'Mike D.', location: 'Google Review · 1 week ago', rating: 5, isGoogleReview: true, text: 'Fixed our leaking tile roof in one day with photos before and after.' },
        { author: 'Rachel S.', location: 'Google Review · 2 weeks ago', rating: 5, isGoogleReview: true, text: 'Clean crew, fair quote, zero surprises on the invoice.' },
        { author: 'Tony B.', location: 'Google Review · 1 month ago', rating: 5, isGoogleReview: true, text: 'Fastest roofer in San Diego to actually answer the phone and show up.' }
      ]
    }
  });
  assert.equal(urlOnlyGenRes.status, 200);
  const urlOnlyGen = await urlOnlyGenRes.json();
  assert.equal(urlOnlyGen.ok, true);
  assert.equal(urlOnlyGen.templateId, 'pro-contractor');
  assert.equal(urlOnlyGen.previewUrl, `https://preview.lovoson.com/m/${urlOnlyGen.slug}`);
  createdSlugs.push(urlOnlyGen.slug);

  // Inject simulated Google Profile Photos metadata to verify /api/photo proxy + ToS attribution + stock toggle
  const recWithPhotos = store.getMockup(urlOnlyGen.slug);
  recWithPhotos.business.googlePhotos = [
    { name: 'places/ChIJCoastalRoof12345/photos/photo_hero_1', widthPx: 1600, heightPx: 1066, isLandscape: true, attribution: { name: 'Coastal Roofing', uri: '' } },
    { name: 'places/ChIJCoastalRoof12345/photos/photo_about_2', widthPx: 1200, heightPx: 900, isLandscape: true, attribution: { name: 'Coastal Roofing', uri: '' } }
  ];
  recWithPhotos.business.useGooglePhotos = true;
  store.saveMockup(recWithPhotos);

  const pageRes = await invoke('GET', `/m/${urlOnlyGen.slug}`);
  assert.equal(pageRes.status, 200);
  const html = await pageRes.text();
  assert.equal(/\{\{[A-Z0-9_]+\}\}/.test(html), false, 'Should have zero unreplaced tokens');
  assert.equal(html.includes('vibe.filesafe.space'), false, 'Should have zero vibe placeholder assets');
  assert.equal(html.includes('zPqU5AxZwOmTtrOkE2BZ'), false, 'Should have zero hardcoded third-party GHL IDs');
  assert.equal(html.includes('/static/pro-contractor/assets/app.js'), true, 'Should load compiled Pro Contractor JS');
  assert.equal(html.includes('/static/pro-contractor/assets/app.css'), true, 'Should load compiled Pro Contractor CSS');
  assert.equal(html.includes('window.__MOCKUP_DATA__'), true, 'Should embed hydrated site JSON');
  assert.equal(html.includes(`/api/photo/${urlOnlyGen.slug}/0?w=1600`), true, 'Hero should reference live Google photo proxy');
  assert.equal(html.includes('https://search.google.com/local/writereview?placeid=ChIJCoastalRoof12345'), true, 'Direct Google review URL should be hydrated');
  assert.equal(html.includes('Fixed our leaking tile roof in one day'), true, 'Real Google review should be hydrated');
  assert.equal(html.includes('Photos via Google Business Profile (Coastal Roofing)'), true, 'Google photo attribution should render');
  assert.equal(html.includes('href="https://www.lovoson.com/about/"'), true, 'Walkthrough button should link to lovoson.com/about/');
  assert.equal(html.includes('href="https://buy.stripe.com/14AaEXgkN8VJ31ggeaeQM0x?client_reference_id='), true, 'Claim Site button should link straight to Stripe checkout');

  // Verify real-reviews-only behavior when 3+ real reviews exist (no fake Marcus R. padding)
  assert.equal(html.includes('Marcus R.'), false, 'Should not pad with synthetic reviews when 3+ real Google reviews exist');

  // Verify live photo proxy route returns 302 redirect
  const photoRes = await invoke('GET', `/api/photo/${urlOnlyGen.slug}/0?w=1600`);
  assert.equal(photoRes.status, 302);
  assert.ok(photoRes.headers.location.startsWith('https://'));

  // Verify toggling Google Photos OFF disables /api/photo URLs
  const toggleRes = await invoke('POST', `/api/mockups/${urlOnlyGen.slug}/photos`, {
    headers: { 'Content-Type': 'application/json' },
    body: { useGooglePhotos: false }
  });
  assert.equal(toggleRes.status, 200);
  const stockHtml = await (await invoke('GET', `/m/${urlOnlyGen.slug}`)).text();
  assert.equal(stockHtml.includes(`/api/photo/${urlOnlyGen.slug}/0`), false);
  console.log('  [PASS] Pro Contractor hydration, live photo proxy, real reviews, ToS attribution & stock toggle');

  // 4. Verify GHL workflow customData webhook payload shape works cleanly
  const ghlWebhookRes = await invoke('POST', '/api/generate', {
    headers: { 'Content-Type': 'application/json' },
    body: {
      customData: {
        contactId: 'test_contact_123',
        companyName: 'Summit Plumbing & Drain',
        city: 'La Mesa',
        state: 'CA',
        phone: '6195550144'
      }
    }
  });
  assert.equal(ghlWebhookRes.status, 200);
  const ghlGen = await ghlWebhookRes.json();
  assert.equal(ghlGen.ok, true);
  assert.equal(ghlGen.templateId, 'pro-contractor');
  createdSlugs.push(ghlGen.slug);
  console.log(`  [PASS] GHL customData webhook payload -> ${ghlGen.previewUrl}`);

  // 5. Static bundle serving & traversal protection
  for (const sf of [
    '/static/pro-contractor/assets/app.js',
    '/static/pro-contractor/assets/app.css'
  ]) {
    const r = await invoke('GET', sf);
    assert.equal(r.status, 200, `Expected 200 for ${sf}`);
  }
  assert.equal((await invoke('GET', '/static/pro-contractor/../../server.js')).status, 404);
  assert.equal((await invoke('GET', '/static/template-1/css/styles.css')).status, 404);
  console.log('  [PASS] Pro Contractor static assets & path traversal protection');

  // 6. View tracking (bot ignored vs human counted), VSL tracking, 14-day expiry & Admin UI
  const testSlug = createdSlugs[1];
  const botData = await (await invoke('POST', '/api/track/view', {
    headers: { 'Content-Type': 'application/json', 'User-Agent': 'facebookexternalhit/1.1' },
    body: { slug: testSlug }
  })).json();
  assert.equal(botData.ignored, 'bot_user_agent');

  const humanData = await (await invoke('POST', '/api/track/view', {
    headers: { 'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)' },
    body: { slug: testSlug }
  })).json();
  assert.equal(humanData.firstHumanView, true);
  assert.equal(humanData.views, 1);

  const vslTrack = await (await invoke('POST', '/api/track/vsl', {
    headers: { 'Content-Type': 'application/json' },
    body: { slug: testSlug, percent: 75, clicked: true }
  })).json();
  assert.equal(vslTrack.maxVslPercent, 75);

  // Verify previews never expire automatically (even if an older record has a past expiresAt date)
  const expRec = store.getMockup(testSlug);
  expRec.expiresAt = new Date(Date.now() - 86_400_000 * 30).toISOString();
  store.saveMockup(expRec);
  assert.equal((await invoke('GET', `/m/${testSlug}`)).status, 200);

  const adminHtml = await (await invoke('GET', '/admin')).text();
  assert.equal(adminHtml.includes('Pro Contractor Instant Site Builder'), true);
  assert.equal(adminHtml.includes('https://preview.lovoson.com/api/generate'), true);
  assert.equal(adminHtml.includes('T1 Dark'), false, 'Old multi-template selector should be removed');
  console.log('  [PASS] View tracking, VSL tracking, no-expiry persistence & streamlined Admin UI');

  // Clean up ephemeral test slugs
  for (const s of createdSlugs) {
    store.deleteMockup(s);
  }

  console.log('\nALL PRO CONTRACTOR E2E CHECKS PASSED!');
}

run().catch(err => {
  console.error('[E2E FAILED]', err);
  process.exit(1);
});
