'use strict';

/**
 * Resolves Google Business / Maps URLs into structured lookup signals:
 *  - https://www.google.com/maps/place/Business+Name/@32.71,-117.16,17z/data=!4m...!1s0x...:0x...
 *  - https://maps.app.goo.gl/...
 *  - https://goo.gl/maps/...
 *  - https://g.co/kgs/...
 *  - https://maps.google.com/?cid=1234567890
 *  - https://share.google/...
 *  - Raw Place ID (ChIJ...)
 */

function hexToDecString(hex) {
  try {
    return BigInt(hex.startsWith('0x') ? hex : `0x${hex}`).toString(10);
  } catch {
    return '';
  }
}

function cleanPlaceName(raw = '') {
  return decodeURIComponent(String(raw || '').replace(/\+/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function parseGoogleUrlSync(rawUrl = '') {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return { empty: true };

  // Direct Place ID pasted (e.g. ChIJ...)
  if (/^ChIJ[A-Za-z0-9_-]{10,}$/.test(trimmed)) {
    return {
      rawUrl: trimmed,
      expandedUrl: trimmed,
      placeId: trimmed,
      cid: '',
      kgmid: '',
      queryName: '',
      lat: null,
      lng: null,
      isShortLink: false,
      isShareGoogle: false
    };
  }

  // Plain business search text (e.g. "Rugged Roofing Lynnwood WA") — not a URL
  const looksLikeUrl = /^https?:\/\//i.test(trimmed) || /^(www\.|maps\.|share\.google|goo\.gl|g\.co)/i.test(trimmed);
  if (!looksLikeUrl) {
    return {
      rawUrl: trimmed,
      expandedUrl: '',
      placeId: '',
      cid: '',
      kgmid: '',
      queryName: trimmed,
      lat: null,
      lng: null,
      isShortLink: false,
      isShareGoogle: false,
      isPlainQuery: true
    };
  }

  let parsed;
  try {
    parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
  } catch {
    return { rawUrl: trimmed, invalid: true };
  }

  const host = parsed.hostname.toLowerCase();
  const full = parsed.href;
  const isShareGoogle = host === 'share.google' || (host.endsWith('google.com') && parsed.pathname === '/share.google');
  const isShortLink = isShareGoogle
    || host === 'maps.app.goo.gl'
    || host === 'goo.gl'
    || host === 'g.co';

  let placeId = parsed.searchParams.get('place_id')
    || parsed.searchParams.get('query_place_id')
    || '';
  let cid = parsed.searchParams.get('cid')
    || parsed.searchParams.get('ludocid')
    || '';
  const kgmid = parsed.searchParams.get('kgmid') || '';
  let queryName = '';
  let lat = null;
  let lng = null;

  // Extract Place ID embedded in Google Maps /data=... segment (e.g. !1sChIJ...)
  if (!placeId) {
    const chijMatch = full.match(/!1s(ChIJ[A-Za-z0-9_-]+)/i) || full.match(/placeid=([A-Za-z0-9_-]+)/i);
    if (chijMatch) placeId = chijMatch[1];
  }

  // Extract Hex Feature ID -> decimal CID (e.g. !1s0x80d9530fad921e4b:0x9a4b76e9a1f1e02f)
  if (!cid) {
    const ftid = parsed.searchParams.get('ftid') || '';
    const hexSource = ftid || full;
    const hexMatch = hexSource.match(/0x[0-9a-f]+:(0x[0-9a-f]+)/i);
    if (hexMatch) {
      cid = hexToDecString(hexMatch[1]);
    }
  }

  // Extract Business Name from /maps/place/{Name}/
  const placePathMatch = parsed.pathname.match(/\/maps\/place\/([^/]+)/i);
  if (placePathMatch && placePathMatch[1]) {
    queryName = cleanPlaceName(placePathMatch[1]);
  }

  // Fallback to ?q=... or ?query=... (ignore raw share.google short codes)
  if (!queryName && !isShareGoogle) {
    const qParam = parsed.searchParams.get('q') || parsed.searchParams.get('query') || '';
    if (qParam && !/^loc:/i.test(qParam) && !/^-?\d+\.\d+,-?\d+\.\d+$/.test(qParam.trim())) {
      queryName = cleanPlaceName(qParam);
    }
  }

  // Extract coordinates from /@lat,lng or !3dlat!4dlng
  const dCoord = full.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
  const atCoord = full.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (dCoord) {
    lat = parseFloat(dCoord[1]);
    lng = parseFloat(dCoord[2]);
  } else if (atCoord) {
    lat = parseFloat(atCoord[1]);
    lng = parseFloat(atCoord[2]);
  }

  return {
    rawUrl: trimmed,
    expandedUrl: full,
    placeId,
    cid,
    kgmid,
    queryName,
    lat,
    lng,
    isShortLink,
    isShareGoogle
  };
}

function extractMetaFromHtml(html = '') {
  const titleMatch = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i)
    || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i)
    || html.match(/<title[^>]*>([^<]+)<\/title>/i);
  const descMatch = html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i)
    || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:description["']/i);
  const canonicalMatch = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
  const mapsHrefMatch = html.match(/https:\/\/www\.google\.com\/maps\/place\/[^"'<\s]+/i);
  const desktopLinkMatch = html.match(/data-desktop-link=["']([^"']+)["']/i);

  let title = titleMatch ? titleMatch[1].replace(/\s*[-–|·]\s*Google Maps$/i, '').trim() : '';
  if (/^(Google Search|Google Maps|Before you continue)$/i.test(title)) title = '';

  const desktopLink = desktopLinkMatch
    ? desktopLinkMatch[1].replace(/&amp;/g, '&').trim()
    : '';

  return {
    title,
    description: descMatch ? descMatch[1].trim() : '',
    canonicalUrl: canonicalMatch ? canonicalMatch[1] : '',
    mapsUrl: mapsHrefMatch ? mapsHrefMatch[0] : '',
    desktopLink,
    isJsGated: /\/httpservice\/retry\/enablejs/i.test(html)
  };
}

/**
 * Expands short Google Maps / Business share URLs safely via standard HTTP redirects.
 * Never attempts to defeat JS/anti-bot gates; flags jsGatedShareLink cleanly instead.
 */
async function resolveGoogleUrl(rawUrl = '', { fetchImpl = globalThis.fetch } = {}) {
  const initial = parseGoogleUrlSync(rawUrl);
  if (initial.empty || initial.invalid) return initial;

  // If we already have a Place ID or clean /maps/place/{Name} URL, no HTTP expansion needed
  if (initial.placeId || (initial.queryName && !initial.isShortLink)) {
    return { ...initial, resolved: true, jsGatedShareLink: false };
  }

  if (!initial.isShortLink || typeof fetchImpl !== 'function') {
    return { ...initial, resolved: Boolean(initial.queryName || initial.cid), jsGatedShareLink: false };
  }

  let currentUrl = initial.expandedUrl;
  let finalHtml = '';
  const visited = new Set();

  try {
    for (let hop = 0; hop < 8; hop++) {
      if (visited.has(currentUrl)) break;
      visited.add(currentUrl);

      const res = await fetchImpl(currentUrl, {
        method: 'GET',
        redirect: 'manual',
        headers: {
          'User-Agent': 'LovosonMockupEngine/1.0',
          'Accept-Language': 'en-US,en;q=0.9'
        },
        signal: AbortSignal.timeout(6000)
      });

      const loc = res.headers.get('location');
      if (loc && res.status >= 300 && res.status < 400) {
        currentUrl = new URL(loc, currentUrl).href;
        const parsedHop = parseGoogleUrlSync(currentUrl);
        if (parsedHop.placeId || (parsedHop.queryName && !parsedHop.isShortLink)) {
          return {
            ...parsedHop,
            rawUrl: initial.rawUrl,
            expandedUrl: currentUrl,
            resolved: true,
            jsGatedShareLink: false
          };
        }
        continue;
      }

      if (res.ok) {
        finalHtml = (await res.text()).slice(0, 60_000);
        const hopMeta = extractMetaFromHtml(finalHtml);
        if (hopMeta.desktopLink && !visited.has(hopMeta.desktopLink)) {
          currentUrl = hopMeta.desktopLink;
          continue;
        }
      }
      break;
    }
  } catch (err) {
    return {
      ...initial,
      expandedUrl: currentUrl,
      resolved: false,
      jsGatedShareLink: initial.isShareGoogle,
      resolveError: err.message
    };
  }

  const parsedFinal = parseGoogleUrlSync(currentUrl);
  const meta = extractMetaFromHtml(finalHtml);

  if (meta.mapsUrl) {
    const fromMaps = parseGoogleUrlSync(meta.mapsUrl);
    return {
      ...parsedFinal,
      ...fromMaps,
      rawUrl: initial.rawUrl,
      expandedUrl: meta.mapsUrl,
      queryName: fromMaps.queryName || meta.title || parsedFinal.queryName,
      resolved: true,
      jsGatedShareLink: false
    };
  }

  const mergedQueryName = parsedFinal.queryName || meta.title || '';
  const resolved = Boolean(parsedFinal.placeId || mergedQueryName || parsedFinal.cid);

  return {
    ...parsedFinal,
    rawUrl: initial.rawUrl,
    expandedUrl: currentUrl,
    queryName: mergedQueryName,
    metaDescription: meta.description || '',
    resolved,
    jsGatedShareLink: !resolved && (initial.isShareGoogle || meta.isJsGated)
  };
}

module.exports = {
  parseGoogleUrlSync,
  resolveGoogleUrl,
  hexToDecString
};
