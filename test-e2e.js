'use strict';

// Keep E2E offline & zero-quota by blanking external keys before config loads
process.env.GOOGLE_PLACES_API_KEY = '';
process.env.GHL_SUBACCOUNT_TOKEN = '';
process.env.GEMINI_API_KEY = '';
process.env.OPENAI_API_KEY = '';
process.env.DISCORD_WEBHOOK_URL = '';
process.env.ADMIN_PASSWORD = '';
process.env.WEBHOOK_SECRET = '';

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
  console.log('[E2E] Running full HTTP + Google Business Profile verification');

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

  const chijMaps = parseGoogleUrlSync('https://www.google.com/maps/place/Pacific+Drain+Pros/@32.75,-117.10,15z/data=!3m1!1sChIJTestPlaceId12345');
  assert.equal(chijMaps.placeId, 'ChIJTestPlaceId12345');
  assert.equal(chijMaps.queryName, 'Pacific Drain Pros');

  // Simulate share.google JS-gated redirect cleanly
  const mockJsGatedFetch = async (url) => {
    if (url.startsWith('https://share.google/')) {
      return { status: 302, ok: false, headers: new Headers({ location: 'https://www.google.com/share.google?q=lvxDnpf7ZYIkznyhA' }) };
    }
    return { status: 200, ok: true, headers: new Headers(), text: async () => '<meta content="0;url=/httpservice/retry/enablejs" http-equiv="refresh">' };
  };
  const gated = await resolveGoogleUrl('https://share.google/lvxDnpf7ZYIkznyhA', { fetchImpl: mockJsGatedFetch });
  assert.equal(gated.jsGatedShareLink, true);
  assert.equal(gated.resolved, false);

  // Simulate maps.app.goo.gl HTTP 302 redirect expansion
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
  console.log('  [PASS] Google URL parser (full Maps URL, Place ID, CID, maps.app.goo.gl, share.google gate detection)');

  // 2. Health check
  const healthRes = await invoke('GET', '/health');
  assert.equal(healthRes.status, 200);
  const health = await healthRes.json();
  assert.equal(health.ok, true);
  assert.deepEqual(health.templates, ['1', '2', '3']);
  console.log('  [PASS] GET /health');

  // 3. Generate from a Google Maps URL ONLY (no companyName passed!) + verify direct writereview link & lookup endpoint
  const lookupRes = await invoke('POST', '/api/lookup', {
    headers: { 'Content-Type': 'application/json' },
    body: {
      googleUrl: 'https://www.google.com/maps/place/Coastal+Roofing+%26+Repair/@32.7157,-117.1611,17z/data=!3m1!1sChIJCoastalRoof12345'
    }
  });
  assert.equal(lookupRes.status, 200);
  const lookupData = await lookupRes.json();
  assert.equal(lookupData.ok, true);
  assert.equal(lookupData.profile.businessName, 'Coastal Roofing & Repair');
  assert.equal(lookupData.profile.placeId, 'ChIJCoastalRoof12345');
  assert.equal(lookupData.profile.tradeKey, 'roofing');
  console.log('  [PASS] POST /api/lookup parses Google Maps URL into business name, Place ID & trade');

  const urlOnlyGenRes = await invoke('POST', '/api/generate', {
    headers: { 'Content-Type': 'application/json' },
    body: {
      googleUrl: 'https://www.google.com/maps/place/Coastal+Roofing+%26+Repair/@32.7157,-117.1611,17z/data=!3m1!1sChIJCoastalRoof12345',
      city: 'San Diego',
      state: 'CA',
      reviews: [
        { author: 'Mike D.', location: 'Google Review · 1 week ago', rating: 5, isGoogleReview: true, text: 'Fixed our leaking tile roof in one day with photos before and after.' }
      ]
    }
  });
  assert.equal(urlOnlyGenRes.status, 200);
  const urlOnlyGen = await urlOnlyGenRes.json();
  assert.equal(urlOnlyGen.ok, true);
  createdSlugs.push(urlOnlyGen.slug);

  // Inject simulated Google Profile Photos metadata onto the saved record to test live /api/photo/:slug/:idx rendering + fallback redirect
  const recWithPhotos = store.getMockup(urlOnlyGen.slug);
  recWithPhotos.business.googlePhotos = [
    { name: 'places/ChIJCoastalRoof12345/photos/photo_hero_1', widthPx: 1600, heightPx: 1066, isLandscape: true, attribution: { name: 'Coastal Roofing', uri: '' } },
    { name: 'places/ChIJCoastalRoof12345/photos/photo_about_2', widthPx: 1200, heightPx: 900, isLandscape: true, attribution: { name: 'Coastal Roofing', uri: '' } }
  ];
  recWithPhotos.business.useGooglePhotos = true;
  store.saveMockup(recWithPhotos);

  const gbpPageRes = await invoke('GET', `/m/${urlOnlyGen.slug}`);
  assert.equal(gbpPageRes.status, 200);
  const gbpHtml = await gbpPageRes.text();
  assert.equal(gbpHtml.includes(`/api/photo/${urlOnlyGen.slug}/0?w=1600`), true, 'Hero should reference live Google photo proxy');
  assert.equal(gbpHtml.includes('href="https://www.lovoson.com/about/"'), true, 'Orange walkthrough button should go directly to lovoson.com/about/');
  assert.equal(gbpHtml.includes('href="https://buy.stripe.com/14AfZhgkNc7VfO24vseQM0v"'), true, 'Claim Site button should go directly to $297 Stripe checkout');
  assert.equal(gbpHtml.includes('https://search.google.com/local/writereview?placeid=ChIJCoastalRoof12345'), true, 'Direct Google review link should be hydrated');
  assert.equal(gbpHtml.includes('Fixed our leaking tile roof in one day'), true, 'Real Google review should render');
  assert.equal(gbpHtml.includes('Photos via Google Business Profile (Coastal Roofing)'), true, 'Google photo attribution required by ToS should render');

  // Verify live photo proxy route returns clean 302 redirect (fallback to trade stock when no API key is set)
  const photoRes = await invoke('GET', `/api/photo/${urlOnlyGen.slug}/0?w=1600`);
  assert.equal(photoRes.status, 302);
  assert.ok(photoRes.headers.location.startsWith('https://'));

  // Verify toggling Google Profile Photos OFF switches back to curated stock cleanly
  const toggleRes = await invoke('POST', `/api/mockups/${urlOnlyGen.slug}/photos`, {
    headers: { 'Content-Type': 'application/json' },
    body: { useGooglePhotos: false }
  });
  assert.equal(toggleRes.status, 200);
  const stockHtml = await (await invoke('GET', `/m/${urlOnlyGen.slug}`)).text();
  assert.equal(stockHtml.includes(`/api/photo/${urlOnlyGen.slug}/0`), false, 'Stock toggle should disable photo proxy URLs');
  console.log('  [PASS] Live Google Profile photos proxy (/api/photo/:slug/:idx), ToS attribution, real reviews, writereview URL & stock toggle');

  // 4. Generate across all 3 templates and validate zero broken tokens
  const samples = [
    { companyName: 'Proline Construction LLC', trade: 'general contractor', city: 'San Diego', state: 'CA', phone: '(619) 555 0142', template: '1' },
    { companyName: 'East County Junk & Hauling', trade: 'junk removal', city: 'El Cajon', state: 'CA', phone: '(619) 555 0188', template: '2' },
    { companyName: 'Sunbelt Plumbing & Drain', trade: 'plumbing', city: 'La Mesa', state: 'CA', phone: '(619) 555 0194', template: '3' }
  ];

  for (const sample of samples) {
    const genRes = await invoke('POST', '/api/generate', {
      headers: { 'Content-Type': 'application/json' },
      body: sample
    });
    assert.equal(genRes.status, 200);
    const gen = await genRes.json();
    assert.equal(gen.ok, true);
    assert.equal(gen.templateId, sample.template);
    assert.equal(gen.validation.ok, true);
    createdSlugs.push(gen.slug);

    const html = await (await invoke('GET', `/m/${gen.slug}`)).text();
    assert.equal(/\{\{[A-Z0-9_]+\}\}/.test(html), false);
    assert.equal(/\{Business Name\}|\{City|\{Industry\}|\{X\}/i.test(html), false);
    assert.equal(html.includes('Cbass Electric'), false);
    assert.equal(html.includes('(000) 000-0000'), false);
    assert.equal(html.includes(sample.companyName.replace(/&/g, '&amp;')), true);
    console.log(`  [PASS] Template ${sample.template} (${sample.companyName}) -> /m/${gen.slug} (0 broken tokens)`);
  }

  // 5. Static assets & traversal protection
  for (const sf of [
    '/static/template-1/css/styles.css', '/static/template-1/js/main.js',
    '/static/template-2/css/style.css', '/static/template-2/js/script.js',
    '/static/template-3/css/styles.css', '/static/template-3/css/styles-minimal.css',
    '/static/template-3/css/brand-client.css', '/static/template-3/js/main.js'
  ]) {
    const r = await invoke('GET', sf);
    assert.equal(r.status, 200);
  }
  assert.equal((await invoke('GET', '/static/template-1/../../server.js')).status, 404);
  console.log('  [PASS] Static CSS/JS assets & path traversal protection');

  // 6. View tracking (bot ignored vs human counted) + VSL tracking + 14-day expiry + Admin UI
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

  const vslRes = await invoke('GET', `/vsl/${testSlug}`);
  assert.equal(vslRes.status, 200);
  const vslTrack = await (await invoke('POST', '/api/track/vsl', {
    headers: { 'Content-Type': 'application/json' },
    body: { slug: testSlug, percent: 75, clicked: true }
  })).json();
  assert.equal(vslTrack.maxVslPercent, 75);

  const expRec = store.getMockup(createdSlugs[3]);
  const origExp = expRec.expiresAt;
  expRec.expiresAt = new Date(Date.now() - 60_000).toISOString();
  store.saveMockup(expRec);
  assert.equal((await invoke('GET', `/m/${createdSlugs[3]}`)).status, 410);
  expRec.expiresAt = origExp;
  store.saveMockup(expRec);

  const adminHtml = await (await invoke('GET', '/admin')).text();
  assert.equal(adminHtml.includes('Paste a Google Business Link'), true);
  assert.equal(adminHtml.includes('Lovoson Media'), true);
  console.log('  [PASS] View tracking, VSL tracking, 14-day expiry & upgraded Admin UI');

  // Clean up duplicate test slugs from previous runs so /admin stays tidy
  for (const s of createdSlugs) {
    if (s !== 'coastal-roofing-repair-san-diego' && /-[0-9a-f]{4}$/.test(s)) {
      store.deleteMockup(s);
    }
  }

  console.log('\nALL GOOGLE PROFILE + E2E CHECKS PASSED!');
}

run().catch(err => {
  console.error('[E2E FAILED]', err);
  process.exit(1);
});
