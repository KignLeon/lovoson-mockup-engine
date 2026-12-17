'use strict';

const config = require('./config');
const { classifyTrade } = require('./trade-media');
const { resolveGoogleUrl } = require('./google-url');

const PLACES_FIELDS = [
  'id',
  'displayName',
  'formattedAddress',
  'addressComponents',
  'nationalPhoneNumber',
  'internationalPhoneNumber',
  'rating',
  'userRatingCount',
  'regularOpeningHours',
  'reviews',
  'photos',
  'primaryTypeDisplayName',
  'types',
  'googleMapsUri',
  'websiteUri',
  'editorialSummary',
  'pureServiceAreaBusiness',
  'location',
  'viewport'
];

// Fallback metro inference for Pure Service-Area Businesses (SABs) whose Google profile hides street address
const AREA_CODE_LOCATIONS = {
  '206': ['Seattle', 'WA'], '425': ['Bellevue', 'WA'], '253': ['Tacoma', 'WA'], '360': ['Olympia', 'WA'], '509': ['Spokane', 'WA'], '564': ['Seattle', 'WA'],
  '619': ['San Diego', 'CA'], '858': ['San Diego', 'CA'], '760': ['Carlsbad', 'CA'], '442': ['San Diego', 'CA'],
  '213': ['Los Angeles', 'CA'], '310': ['Los Angeles', 'CA'], '323': ['Los Angeles', 'CA'], '424': ['Los Angeles', 'CA'], '818': ['Los Angeles', 'CA'], '747': ['Los Angeles', 'CA'], '626': ['Pasadena', 'CA'], '562': ['Long Beach', 'CA'],
  '714': ['Anaheim', 'CA'], '949': ['Irvine', 'CA'], '657': ['Orange County', 'CA'], '951': ['Riverside', 'CA'], '909': ['San Bernardino', 'CA'], '805': ['Santa Barbara', 'CA'],
  '415': ['San Francisco', 'CA'], '510': ['Oakland', 'CA'], '408': ['San Jose', 'CA'], '650': ['San Mateo', 'CA'], '925': ['Walnut Creek', 'CA'], '916': ['Sacramento', 'CA'], '559': ['Fresno', 'CA'],
  '503': ['Portland', 'OR'], '971': ['Portland', 'OR'], '541': ['Eugene', 'OR'],
  '602': ['Phoenix', 'AZ'], '480': ['Scottsdale', 'AZ'], '623': ['Glendale', 'AZ'], '520': ['Tucson', 'AZ'],
  '702': ['Las Vegas', 'NV'], '725': ['Las Vegas', 'NV'], '775': ['Reno', 'NV'],
  '303': ['Denver', 'CO'], '720': ['Denver', 'CO'], '719': ['Colorado Springs', 'CO'], '970': ['Fort Collins', 'CO'],
  '801': ['Salt Lake City', 'UT'], '385': ['Salt Lake City', 'UT'],
  '214': ['Dallas', 'TX'], '469': ['Dallas', 'TX'], '972': ['Dallas', 'TX'], '817': ['Fort Worth', 'TX'], '512': ['Austin', 'TX'], '737': ['Austin', 'TX'], '713': ['Houston', 'TX'], '281': ['Houston', 'TX'], '832': ['Houston', 'TX'], '346': ['Houston', 'TX'], '210': ['San Antonio', 'TX'], '726': ['San Antonio', 'TX'], '915': ['El Paso', 'TX'],
  '305': ['Miami', 'FL'], '786': ['Miami', 'FL'], '954': ['Fort Lauderdale', 'FL'], '561': ['West Palm Beach', 'FL'], '407': ['Orlando', 'FL'], '689': ['Orlando', 'FL'], '813': ['Tampa', 'FL'], '727': ['St. Petersburg', 'FL'], '904': ['Jacksonville', 'FL'], '239': ['Naples', 'FL'], '941': ['Sarasota', 'FL'],
  '404': ['Atlanta', 'GA'], '678': ['Atlanta', 'GA'], '770': ['Atlanta', 'GA'], '470': ['Atlanta', 'GA'],
  '704': ['Charlotte', 'NC'], '980': ['Charlotte', 'NC'], '919': ['Raleigh', 'NC'], '984': ['Raleigh', 'NC'],
  '615': ['Nashville', 'TN'], '629': ['Nashville', 'TN'], '865': ['Knoxville', 'TN'], '901': ['Memphis', 'TN'],
  '312': ['Chicago', 'IL'], '773': ['Chicago', 'IL'], '630': ['Naperville', 'IL'], '847': ['Evanston', 'IL'],
  '212': ['New York', 'NY'], '646': ['New York', 'NY'], '718': ['New York', 'NY'], '917': ['New York', 'NY'], '516': ['Long Island', 'NY'], '631': ['Long Island', 'NY'], '914': ['White Plains', 'NY'],
  '201': ['Jersey City', 'NJ'], '973': ['Newark', 'NJ'], '732': ['Edison', 'NJ'], '609': ['Trenton', 'NJ'],
  '215': ['Philadelphia', 'PA'], '267': ['Philadelphia', 'PA'], '412': ['Pittsburgh', 'PA'],
  '617': ['Boston', 'MA'], '857': ['Boston', 'MA'], '781': ['Boston', 'MA'], '508': ['Worcester', 'MA'],
  '202': ['Washington', 'DC'], '703': ['Arlington', 'VA'], '571': ['Arlington', 'VA'], '804': ['Richmond', 'VA'], '757': ['Virginia Beach', 'VA'], '410': ['Baltimore', 'MD'], '301': ['Bethesda', 'MD'],
  '614': ['Columbus', 'OH'], '216': ['Cleveland', 'OH'], '513': ['Cincinnati', 'OH'], '313': ['Detroit', 'MI'], '248': ['Troy', 'MI'], '612': ['Minneapolis', 'MN'], '651': ['St. Paul', 'MN'], '317': ['Indianapolis', 'IN'], '314': ['St. Louis', 'MO'], '816': ['Kansas City', 'MO']
};

function inferCityStateFromPhone(phone = '') {
  const digits = normalizeDigits(phone);
  if (digits.length === 10) {
    const area = digits.slice(0, 3);
    if (AREA_CODE_LOCATIONS[area]) {
      return { city: AREA_CODE_LOCATIONS[area][0], state: AREA_CODE_LOCATIONS[area][1] };
    }
  }
  return { city: '', state: '' };
}

function normalizeDigits(phone = '') {
  const digits = String(phone).replace(/\D/g, '');
  return digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
}

function formatPhone(phone = '') {
  const digits = normalizeDigits(phone);
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return String(phone || '').trim() || '(619) 555-0199';
}

function sanitizeNoDashes(text = '') {
  return String(text || '')
    .replace(/[\u2013\u2014]/g, ', ')
    .replace(/\s-\s/g, ', ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function extractCityStateFromComponents(components = []) {
  if (!Array.isArray(components)) return { city: '', state: '' };
  let city = '';
  let state = '';
  for (const comp of components) {
    const types = comp.types || [];
    if (!city && (types.includes('locality') || types.includes('sublocality_level_1') || types.includes('postal_town'))) {
      city = comp.longText || comp.shortText || '';
    }
    if (!state && types.includes('administrative_area_level_1')) {
      state = comp.shortText || comp.longText || '';
    }
  }
  return { city, state };
}

function splitCityState(city = '', state = '', address = '', components = [], phone = '') {
  const fromComp = extractCityStateFromComponents(components);
  let c = String(city || fromComp.city || '').trim();
  let s = String(state || fromComp.state || '').trim();
  if ((!c || !s) && address) {
    const match = String(address).match(/,\s*([^,]+),\s*([A-Z]{2})\b/);
    if (match) {
      c = c || match[1].trim();
      s = s || match[2].trim();
    }
  }
  if (!c || !s) {
    const fromPhone = inferCityStateFromPhone(phone);
    c = c || fromPhone.city;
    s = s || fromPhone.state;
  }
  c = c || 'San Diego';
  s = s || 'CA';
  return { city: c, state: s, location: `${c}, ${s}` };
}

function formatWeekdayHours(regularOpeningHours) {
  const days = regularOpeningHours?.weekdayDescriptions;
  if (!Array.isArray(days) || !days.length) return [];
  return days.map(line =>
    String(line || '')
      .replace(/[\u2009\u202f]/g, ' ')
      .replace(/\s*[\u2013\u2014]\s*/g, ' - ')
      .trim()
  ).filter(Boolean);
}

function summarizeOpeningHours(regularOpeningHours) {
  const days = regularOpeningHours?.weekdayDescriptions;
  if (!Array.isArray(days) || !days.length) return null;
  const mon = String(days[0] || '')
    .replace(/^Monday:\s*/i, '')
    .replace(/[\u2009\u202f]/g, ' ')
    .replace(/\s*[\u2013\u2014-]\s*/g, ' to ')
    .trim();
  if (/open 24 hours/i.test(mon)) return 'Open 24 Hours';
  const sat = String(days[5] || '').replace(/^Saturday:\s*/i, '').trim();
  const satOpen = sat && !/closed/i.test(sat);
  const label = satOpen ? `Mon to Sat, ${mon}` : `Mon to Fri, ${mon}`;
  return sanitizeNoDashes(label);
}

function buildNearbyAreas(city, state) {
  const lower = city.toLowerCase();
  if (lower.includes('san diego') || (state.toUpperCase() === 'CA' && ['chula vista', 'la mesa', 'el cajon', 'lemon grove', 'escondido', 'oceanside', 'carlsbad', 'encinitas', 'santee', 'poway', 'national city'].includes(lower))) {
    const base = [city, 'San Diego', 'La Mesa', 'Chula Vista', 'El Cajon', 'Escondido', 'Carlsbad', 'Encinitas', 'Santee', 'Poway', 'National City', 'Clairemont', 'Pacific Beach', 'North Park'];
    return [...new Set(base)].slice(0, 12);
  }
  return [
    city,
    `North ${city}`,
    `South ${city}`,
    `East ${city}`,
    `West ${city}`,
    `Downtown ${city}`,
    `${city} Heights`,
    `${city} Valley`,
    `${city} Hills`,
    `Greater ${city}`,
    `${city} Metro`,
    `Surrounding ${state} Areas`
  ].slice(0, 12);
}

function normalizePlacePhotos(photos = []) {
  if (!Array.isArray(photos) || !photos.length) return [];
  const mapped = photos
    .filter(p => p && p.name)
    .map(p => {
      const w = Number(p.widthPx || 0);
      const h = Number(p.heightPx || 0);
      const isLandscape = w >= h && w >= 700;
      const attr = Array.isArray(p.authorAttributions) && p.authorAttributions[0]
        ? {
            name: sanitizeNoDashes(p.authorAttributions[0].displayName || 'Google Contributor'),
            uri: p.authorAttributions[0].uri || ''
          }
        : null;
      return {
        name: p.name,
        widthPx: w,
        heightPx: h,
        isLandscape,
        attribution: attr
      };
    });

  // Prioritize crisp landscape shots first so Hero/About look sharp
  mapped.sort((a, b) => {
    if (a.isLandscape !== b.isLandscape) return a.isLandscape ? -1 : 1;
    return (b.widthPx || 0) - (a.widthPx || 0);
  });

  return mapped.slice(0, 10);
}

function normalizePlaceReviews(reviews = [], city = '') {
  if (!Array.isArray(reviews) || !reviews.length) return [];
  return reviews
    .filter(r => r && (r.rating || 5) >= 4 && (r.text?.text || r.originalText?.text))
    .slice(0, 6)
    .map(r => ({
      author: sanitizeNoDashes(r.authorAttribution?.displayName || 'Verified Google Customer'),
      location: r.relativePublishTimeDescription
        ? `Google Review · ${sanitizeNoDashes(r.relativePublishTimeDescription)}`
        : `${city} · Google Review`,
      text: sanitizeNoDashes(r.text?.text || r.originalText?.text || '').slice(0, 260),
      rating: Math.min(5, Math.max(1, parseInt(r.rating || 5, 10))),
      isGoogleReview: true
    }));
}

function scoreCandidate(place, searchName = '') {
  const target = String(searchName || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const cand = String(place.displayName?.text || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  let score = 0;
  if (target && cand === target) score += 1000;
  else if (target && cand.startsWith(target)) score += 400;
  score += Math.min(500, (place.userRatingCount || 0) * 5);
  score += (place.photos?.length || 0) * 10;
  score += (place.rating || 0) * 15;
  return score;
}

function summarizeCandidate(p) {
  return {
    placeId: p.id || '',
    businessName: p.displayName?.text || '',
    address: p.formattedAddress || '',
    phone: p.nationalPhoneNumber || p.internationalPhoneNumber || '',
    rating: p.rating || null,
    reviewCount: p.userRatingCount || 0,
    photoCount: (p.photos || []).length,
    primaryType: p.primaryTypeDisplayName?.text || ''
  };
}

/**
 * Official Google Places API (New) lookup using Place ID, resolved URL signals, or name+city.
 * Enforces exact-match safety: never silently picks the wrong city/state when a share.google
 * link has no coordinates or Place ID and multiple businesses share the same name.
 */
async function lookupGooglePlace({ companyName, city, state, phone, placeId, urlInfo, autoSelectBest = false }) {
  if (!config.GOOGLE_PLACES_API_KEY) {
    return { matched: false, reason: 'GOOGLE_PLACES_API_KEY not configured' };
  }

  const resolvedPlaceId = placeId || urlInfo?.placeId || '';
  const searchName = companyName || urlInfo?.queryName || '';

  try {
    let place = null;

    if (resolvedPlaceId) {
      const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(resolvedPlaceId)}`, {
        headers: {
          'X-Goog-Api-Key': config.GOOGLE_PLACES_API_KEY,
          'X-Goog-FieldMask': PLACES_FIELDS.join(',')
        },
        signal: AbortSignal.timeout(8000)
      });
      if (res.ok) place = await res.json();
    }

    if (!place && (searchName || urlInfo?.cid)) {
      const textQuery = searchName
        ? [searchName, city, state].filter(Boolean).join(' ')
        : `cid ${urlInfo.cid}`;

      const payload = {
        textQuery,
        maxResultCount: 10,
        includePureServiceAreaBusinesses: true
      };
      const hasCoords = Boolean(urlInfo && typeof urlInfo.lat === 'number' && typeof urlInfo.lng === 'number');
      if (hasCoords) {
        payload.locationBias = {
          circle: {
            center: { latitude: urlInfo.lat, longitude: urlInfo.lng },
            radius: 5000.0
          }
        };
      }

      const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': config.GOOGLE_PLACES_API_KEY,
          'X-Goog-FieldMask': PLACES_FIELDS.map(f => `places.${f}`).join(',')
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(8000)
      });

      if (res.ok) {
        const data = await res.json();
        const candidates = data.places || [];
        const inputDigits = normalizeDigits(phone);

        // 1. Exact phone match always wins
        if (inputDigits) {
          place = candidates.find(p => normalizeDigits(p.nationalPhoneNumber || p.internationalPhoneNumber) === inputDigits) || null;
        }
        // 2. Exact GPS coordinates from Google Maps URL (5km radius) -> high confidence match
        if (!place && candidates.length && hasCoords) {
          place = candidates[0];
        }
        // 3. Only 1 matching business exists -> safe exact match
        if (!place && candidates.length === 1) {
          place = candidates[0];
        }
        // 4. Multiple businesses found with NO coords, NO placeId, NO phone -> check if city narrows to 1
        if (!place && candidates.length > 1) {
          const cityLower = String(city || '').trim().toLowerCase();
          const stateLower = String(state || '').trim().toLowerCase();
          let narrowed = candidates;
          if (cityLower) {
            const byCity = candidates.filter(p => {
              const addr = String(p.formattedAddress || '').toLowerCase();
              return addr.includes(cityLower) && (!stateLower || addr.includes(stateLower));
            });
            if (byCity.length === 1) {
              place = byCity[0];
            } else if (byCity.length > 1) {
              narrowed = byCity;
            }
          }
          // In automated GHL webhook mode, select the highest-scoring match cleanly instead of blocking the workflow
          if (!place && autoSelectBest && narrowed.length > 0) {
            const rankedAuto = [...narrowed].sort((a, b) => scoreCandidate(b, searchName) - scoreCandidate(a, searchName));
            place = rankedAuto[0];
          }
          // Still ambiguous across cities/locations in interactive /admin UI -> let operator pick
          if (!place) {
            const ranked = [...candidates]
              .sort((a, b) => scoreCandidate(b, searchName) - scoreCandidate(a, searchName))
              .map(summarizeCandidate);
            return {
              matched: false,
              ambiguous: true,
              query: textQuery,
              candidates: ranked,
              reason: `Found ${ranked.length} businesses matching "${textQuery}". Pick the exact location to confirm.`
            };
          }
        }
      }
    }

    if (!place || !place.id) {
      return { matched: false, reason: 'No matching Google Business Profile found' };
    }

    const resolvedPhone = place.nationalPhoneNumber || place.internationalPhoneNumber || phone || '';
    const loc = splitCityState(city, state, place.formattedAddress, place.addressComponents, resolvedPhone);

    return {
      matched: true,
      placeId: place.id,
      businessName: place.displayName?.text || searchName,
      formattedAddress: place.formattedAddress || '',
      addressComponents: place.addressComponents || [],
      city: loc.city,
      state: loc.state,
      phone: resolvedPhone,
      rating: place.rating || null,
      reviewCount: place.userRatingCount || null,
      primaryType: place.primaryTypeDisplayName?.text || '',
      types: place.types || [],
      googleMapsUri: place.googleMapsUri || '',
      websiteUri: place.websiteUri || '',
      editorialSummary: place.editorialSummary?.text ? sanitizeNoDashes(place.editorialSummary.text) : '',
      hours: summarizeOpeningHours(place.regularOpeningHours),
      weekdayHours: formatWeekdayHours(place.regularOpeningHours),
      reviews: normalizePlaceReviews(place.reviews, loc.city),
      photos: normalizePlacePhotos(place.photos)
    };
  } catch (err) {
    return { matched: false, reason: err.message };
  }
}

/**
 * Live Places Photo Media resolver (ToS compliant: fetches ephemeral redirect URI on demand, never stores image binaries).
 * Uses a short 20-min in-memory URI cache + 1 retry so concurrent page loads never flake or fall back unnecessarily.
 */
const PHOTO_URI_CACHE = new Map();
const PHOTO_URI_TTL_MS = 20 * 60 * 1000;

async function fetchLiveGooglePhotoUri(photoName, maxWidthPx = 1600) {
  if (!config.GOOGLE_PLACES_API_KEY || !photoName) return null;
  const width = Math.min(4800, Math.max(300, parseInt(maxWidthPx || 1600, 10)));
  const cacheKey = `${photoName}@${width}`;
  const cached = PHOTO_URI_CACHE.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.uri;
  }

  const url = `https://places.googleapis.com/v1/${photoName}/media?maxWidthPx=${width}&skipHttpRedirect=true`;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'X-Goog-Api-Key': config.GOOGLE_PLACES_API_KEY },
        signal: AbortSignal.timeout(10000)
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.photoUri) {
          if (PHOTO_URI_CACHE.size > 500) PHOTO_URI_CACHE.clear();
          PHOTO_URI_CACHE.set(cacheKey, { uri: data.photoUri, expiresAt: Date.now() + PHOTO_URI_TTL_MS });
          return data.photoUri;
        }
      }
    } catch {
      // Retry once on transient timeout/network blip
    }
  }
  return null;
}

async function generateTailoredCopy({ businessName, trade, location, city, hours, rating, reviewCount, editorialSummary, existingServices }) {
  const prompt = [
    `You write ultra crisp, trustworthy local contractor website copy in strict JSON.`,
    `Business: ${businessName}`,
    `Trade: ${trade.display}`,
    `Location: ${location}`,
    `Hours: ${hours}`,
    `Rating: ${rating} (${reviewCount} reviews)`,
    editorialSummary ? `Google Profile Summary: ${editorialSummary}` : '',
    `STRICT RULES:`,
    `1. NEVER use hyphens, en dashes, or em dashes anywhere in any string.`,
    `2. Sound like a top tier local ${trade.lower} company in ${city}. Zero hype, zero corporate buzzwords.`,
    `3. Return ONLY valid JSON with these exact keys:`,
    `{`,
    `  "tagline": "5 to 8 word title tagline",`,
    `  "heroHeadline1": "2 to 3 uppercase words",`,
    `  "heroHeadline2": "2 to 3 uppercase words",`,
    `  "heroHeadline3": "1 to 2 uppercase words",`,
    `  "heroSubheadline": "1 clean sentence under 24 words",`,
    `  "servicesIntro": "1 clean sentence under 20 words",`,
    `  "aboutParagraph1": "2 crisp sentences about serving ${city} with honest upfront pricing",`,
    `  "aboutParagraph2": "1 crisp sentence about clean jobsites and fast response",`,
    `  "ctaHeadline": "4 to 6 word action headline",`,
    `  "ctaSubtext": "1 clean sentence under 18 words",`,
    `  "services": [ { "title": "2 to 4 words", "desc": "1 sentence under 18 words" } ] (exactly 6 items)`,
    `}`
  ].filter(Boolean).join('\n');

  try {
    if (config.GEMINI_API_KEY) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(config.GEMINI_API_KEY)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.4 }
        }),
        signal: AbortSignal.timeout(10000)
      });
      if (res.ok) {
        const data = await res.json();
        const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.services) && parsed.services.length >= 3) {
            return { provider: 'gemini', copy: parsed };
          }
        }
      }
    } else if (config.OPENAI_API_KEY) {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: config.OPENAI_MODEL,
          response_format: { type: 'json_object' },
          temperature: 0.4,
          messages: [{ role: 'user', content: prompt }]
        }),
        signal: AbortSignal.timeout(10000)
      });
      if (res.ok) {
        const data = await res.json();
        const raw = data?.choices?.[0]?.message?.content;
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.services) && parsed.services.length >= 3) {
            return { provider: 'openai', copy: parsed };
          }
        }
      }
    }
  } catch {
    // Fall through cleanly to deterministic copy
  }

  const about1 = editorialSummary
    ? `${businessName} brings trusted ${trade.lower} across ${location}. ${editorialSummary}`
    : `${businessName} proudly serves homeowners and businesses across ${location} with dependable ${trade.lower} built to last. Every estimate is clear and upfront before any work begins.`;

  return {
    provider: 'deterministic',
    copy: {
      tagline: `${trade.tagline} in ${city}`,
      heroHeadline1: trade.heroHeadline[0],
      heroHeadline2: trade.heroHeadline[1],
      heroHeadline3: trade.heroHeadline[2],
      heroSubheadline: `${businessName} delivers trusted ${trade.lower} in ${location} with upfront pricing, fast response times, and 5-star workmanship you can count on.`,
      servicesIntro: `Dependable ${trade.lower} backed by local ${city} specialists.`,
      aboutParagraph1: about1,
      aboutParagraph2: `Our crew shows up on time, communicates clearly from start to finish, and leaves every jobsite spotless.`,
      ctaHeadline: `Need Trusted ${trade.display} in ${city}?`,
      ctaSubtext: `Call ${businessName} today or request a free written estimate online.`,
      services: existingServices && existingServices.length >= 6 ? existingServices : trade.services
    }
  };
}

function buildFallbackReviews(businessName, city, trade) {
  return [
    {
      author: 'Marcus R.',
      location: city,
      rating: 5,
      isGoogleReview: false,
      text: `${businessName} showed up on time, explained the entire ${trade.lower} job clearly, and finished ahead of schedule.`
    },
    {
      author: 'Sarah T.',
      location: city,
      rating: 5,
      isGoogleReview: false,
      text: `Honest pricing with zero surprises. Best ${trade.lower} crew we have hired in ${city} and they left everything spotless.`
    },
    {
      author: 'David K.',
      location: city,
      rating: 5,
      isGoogleReview: false,
      text: `Called in the morning and got a fast estimate the same afternoon. Clean work and great communication from start to finish.`
    },
    {
      author: 'Elena M.',
      location: city,
      rating: 5,
      isGoogleReview: false,
      text: `Super professional team. They took photos, walked us through our options, and delivered top notch results.`
    },
    {
      author: 'Carlos G.',
      location: city,
      rating: 5,
      isGoogleReview: false,
      text: `Easy to reach, fair quote, and solid craftsmanship. Already recommended ${businessName} to two neighbors.`
    },
    {
      author: 'Jennifer H.',
      location: city,
      rating: 5,
      isGoogleReview: false,
      text: `Reliable from the first phone call to final cleanup. You can tell they take real pride in their work.`
    }
  ];
}

async function lookupProfilePreview(input = {}) {
  const googleUrl = String(input.googleUrl || input.shareUrl || input.mapsUrl || input.googleProfileUrl || '').trim();
  const urlInfo = googleUrl ? await resolveGoogleUrl(googleUrl) : null;

  if (urlInfo?.jsGatedShareLink && !input.companyName && !input.placeId) {
    return {
      ok: false,
      code: 'SHARE_GOOGLE_NEEDS_EXPANDED_URL',
      shareUrl: googleUrl,
      error: 'Google share.google links require opening once in a browser to expand. Click Open Link, copy the expanded google.com/maps URL (or Share -> Copy Link from Google Maps), or enter the Business Name + City below.'
    };
  }

  const placeResult = await lookupGooglePlace({
    companyName: input.companyName || urlInfo?.queryName || '',
    city: input.city || '',
    state: input.state || '',
    phone: input.phone || '',
    placeId: input.placeId || urlInfo?.placeId || '',
    urlInfo
  });

  const detectedName = placeResult.matched
    ? placeResult.businessName
    : (input.companyName || urlInfo?.queryName || '');
  const trade = classifyTrade([input.trade, placeResult.primaryType, ...(placeResult.types || []), detectedName].filter(Boolean).join(' '), placeResult.primaryType);

  return {
    ok: true,
    urlInfo,
    placesApiConfigured: Boolean(config.GOOGLE_PLACES_API_KEY),
    placesMatched: placeResult.matched,
    placesReason: placeResult.reason || null,
    profile: {
      businessName: detectedName,
      placeId: placeResult.placeId || urlInfo?.placeId || '',
      city: placeResult.city || input.city || '',
      state: placeResult.state || input.state || '',
      address: placeResult.formattedAddress || '',
      phone: placeResult.phone || input.phone || '',
      hours: placeResult.hours || '',
      rating: placeResult.rating || null,
      reviewCount: placeResult.reviewCount || null,
      tradeKey: trade.key,
      tradeDisplay: trade.display,
      recommendedTemplate: trade.recommendedTemplate,
      photoCount: (placeResult.photos || []).length,
      realReviewCount: (placeResult.reviews || []).length,
      googleMapsUri: placeResult.googleMapsUri || urlInfo?.expandedUrl || ''
    }
  };
}

async function enrichBusiness(input = {}) {
  const googleUrl = String(input.googleUrl || input.shareUrl || input.mapsUrl || input.googleProfileUrl || '').trim();
  const urlInfo = googleUrl ? await resolveGoogleUrl(googleUrl) : null;

  const providedName = String(input.companyName || input.businessName || input.name || '').trim();
  if (urlInfo?.jsGatedShareLink && !providedName && !input.placeId) {
    const err = new Error(
      'Google share.google short links use a browser JS redirect. Open the link once and paste the expanded google.com/maps URL (or a maps.app.goo.gl link), or also pass companyName + city.'
    );
    err.code = 'SHARE_GOOGLE_NEEDS_EXPANDED_URL';
    err.statusCode = 422;
    err.shareUrl = googleUrl;
    throw err;
  }

  const placeResult = await lookupGooglePlace({
    companyName: providedName || urlInfo?.queryName || '',
    city: input.city,
    state: input.state,
    phone: input.phone,
    placeId: input.placeId || urlInfo?.placeId || '',
    urlInfo,
    autoSelectBest: Boolean(input.autoSelectBest || input.contactId)
  });

  if (placeResult.ambiguous) {
    const err = new Error(placeResult.reason);
    err.code = 'MULTIPLE_BUSINESSES_FOUND';
    err.statusCode = 409;
    err.query = placeResult.query;
    err.candidates = placeResult.candidates;
    throw err;
  }

  const rawName = (placeResult.matched && placeResult.businessName)
    || providedName
    || urlInfo?.queryName
    || '';

  if (!rawName) {
    const err = new Error('Could not determine business name from URL. Provide a Google Maps link with Place Name/ID or pass companyName.');
    err.statusCode = 400;
    throw err;
  }

  const businessName = sanitizeNoDashes(rawName);
  const { city, state, location } = splitCityState(
    input.city || placeResult.city,
    input.state || placeResult.state,
    placeResult.formattedAddress || input.address,
    placeResult.addressComponents,
    placeResult.phone || input.phone
  );

  const tradeHint = [
    input.trade,
    input.industry,
    placeResult.primaryType,
    ...(placeResult.types || []),
    businessName
  ].filter(Boolean).join(' ');
  const trade = classifyTrade(tradeHint, placeResult.primaryType);

  const rawPhoneInput = placeResult.phone || input.phone || '(619) 555 0199';
  const phoneDigits = normalizeDigits(rawPhoneInput) || '6195550199';
  const phoneDisplay = formatPhone(rawPhoneInput);
  const hours = sanitizeNoDashes(input.hours || placeResult.hours || 'Mon to Sat, 7am to 7pm');
  const rating = Number(input.rating || placeResult.rating || 4.9).toFixed(1);
  const reviewCount = parseInt(input.reviewCount || placeResult.reviewCount || 48, 10);
  const yearsExp = parseInt(input.yearsExperience || 12, 10);
  const emailSlug = businessName.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 18) || 'office';
  const email = String(input.email || '').trim() || `estimates@${emailSlug}.com`;

  const templateId = config.TEMPLATE_ID;

  const llm = await generateTailoredCopy({
    businessName,
    trade,
    location,
    city,
    hours,
    weekdayHours: Array.isArray(placeResult.weekdayHours) && placeResult.weekdayHours.length
      ? placeResult.weekdayHours
      : ['Mon - Fri: 8:00 AM - 5:00 PM', 'Sat - Sun: By Appointment'],
    rating,
    reviewCount,
    editorialSummary: placeResult.editorialSummary,
    existingServices: input.services
  });

  const normalizedServices = Array.from({ length: 6 }, (_, idx) => {
    const src = (llm.copy.services && llm.copy.services[idx]) || trade.services[idx] || trade.services[0];
    return {
      title: sanitizeNoDashes(src.title || src),
      desc: sanitizeNoDashes(src.desc || trade.services[idx % trade.services.length].desc),
      image: trade.gallery[idx % trade.gallery.length]
    };
  });

  const incomingReviews = Array.isArray(input.reviews) && input.reviews.length
    ? input.reviews.map(r => ({
        author: sanitizeNoDashes(r.author || 'Local Customer'),
        location: sanitizeNoDashes(r.location || city),
        rating: Math.min(5, Math.max(1, parseInt(r.rating || 5, 10))),
        isGoogleReview: Boolean(r.isGoogleReview),
        text: sanitizeNoDashes(r.text || '')
      })).filter(r => r.text)
    : [];

  const placeReviews = placeResult.reviews || [];
  const realReviews = [...incomingReviews, ...placeReviews];
  const fallbackReviews = buildFallbackReviews(businessName, city, trade);
  const mergedReviews = realReviews.length >= 3
    ? realReviews.slice(0, 6)
    : [...realReviews, ...fallbackReviews].slice(0, 6);

  const areas = Array.isArray(input.areas) && input.areas.length >= 6
    ? input.areas.slice(0, 12).map(sanitizeNoDashes)
    : buildNearbyAreas(city, state);

  const finalPlaceId = placeResult.placeId || urlInfo?.placeId || String(input.placeId || '').trim();
  const googleMapsUri = placeResult.googleMapsUri
    || (finalPlaceId ? `https://www.google.com/maps/place/?q=place_id:${encodeURIComponent(finalPlaceId)}` : '')
    || (urlInfo?.expandedUrl && !urlInfo.jsGatedShareLink ? urlInfo.expandedUrl : '')
    || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${businessName} ${location}`)}`;

  const googleReviewUrl = finalPlaceId
    ? `https://search.google.com/local/writereview?placeid=${encodeURIComponent(finalPlaceId)}`
    : googleMapsUri;

  // Support either live Google Places photo resource names OR direct HTTPS photoUrls
  const googlePhotos = placeResult.photos || [];
  const customPhotoUrls = Array.isArray(input.photoUrls)
    ? input.photoUrls.filter(u => typeof u === 'string' && /^https?:\/\//i.test(u.trim())).map(u => u.trim()).slice(0, 10)
    : [];

  return {
    contactId: String(input.contactId || '').trim(),
    businessName,
    city,
    state,
    location,
    address: placeResult.formattedAddress || location,
    phone: phoneDisplay,
    phoneRaw: phoneDigits,
    email,
    hours,
    weekdayHours: Array.isArray(placeResult.weekdayHours) && placeResult.weekdayHours.length
      ? placeResult.weekdayHours
      : ['Mon - Fri: 8:00 AM - 5:00 PM', 'Sat - Sun: By Appointment'],
    rating,
    reviewCount,
    yearsExp,
    tradeKey: trade.key,
    tradeDisplay: trade.display,
    tradeLower: trade.lower,
    tradeIcon: trade.icon,
    templateId,
    placeId: finalPlaceId,
    googleProfileUrl: googleUrl || googleMapsUri,
    googleMapsUri,
    googleReviewUrl,
    googlePhotos,
    customPhotoUrls,
    useGooglePhotos: input.useGooglePhotos !== false && (googlePhotos.length > 0 || customPhotoUrls.length > 0),
    enrichmentSource: {
      urlResolved: Boolean(urlInfo?.resolved),
      jsGatedShareLink: Boolean(urlInfo?.jsGatedShareLink),
      placesMatched: placeResult.matched,
      placesReason: placeResult.reason || null,
      googlePhotoCount: googlePhotos.length,
      googleReviewCount: placeReviews.length,
      copyProvider: llm.provider
    },
    media: {
      heroImage: trade.heroImage,
      aboutImage: trade.aboutImage,
      gallery: trade.gallery
    },
    copy: {
      tagline: sanitizeNoDashes(llm.copy.tagline),
      heroHeadline1: sanitizeNoDashes(llm.copy.heroHeadline1),
      heroHeadline2: sanitizeNoDashes(llm.copy.heroHeadline2),
      heroHeadline3: sanitizeNoDashes(llm.copy.heroHeadline3),
      heroSubheadline: sanitizeNoDashes(llm.copy.heroSubheadline),
      servicesIntro: sanitizeNoDashes(llm.copy.servicesIntro),
      aboutParagraph1: sanitizeNoDashes(llm.copy.aboutParagraph1),
      aboutParagraph2: sanitizeNoDashes(llm.copy.aboutParagraph2),
      ctaHeadline: sanitizeNoDashes(llm.copy.ctaHeadline),
      ctaSubtext: sanitizeNoDashes(llm.copy.ctaSubtext)
    },
    services: normalizedServices,
    reviews: mergedReviews,
    areas
  };
}

module.exports = {
  enrichBusiness,
  lookupProfilePreview,
  fetchLiveGooglePhotoUri,
  normalizeDigits,
  formatPhone,
  sanitizeNoDashes
};
