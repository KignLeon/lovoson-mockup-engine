'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const config = require('./config');

fs.mkdirSync(config.DATA_DIR, { recursive: true });

const BOT_UA_REGEX = /(facebookexternalhit|facebot|twitterbot|slackbot|whatsapp|discordbot|linkedinbot|telegrambot|pinterest|googlebot|bingbot|applebot|embedly|quora link preview|outbrain|vkshare|w3c_validator|imessage|curl\/|wget\/|python-requests|go-http-client|uptime|pingdom|datadog|lighthouse)/i;

// Optional $0 GitHub branch persistence (keeps mockups alive across Render Free restarts)
const remoteShaCache = new Map();
const remoteQueues = new Map();
let remoteHydratePromise = null;
let remoteBranchEnsured = false;

function hasRemoteStorage() {
  return Boolean(config.GITHUB_TOKEN && config.GITHUB_REPO);
}

function githubHeaders() {
  return {
    Authorization: `Bearer ${config.GITHUB_TOKEN}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'lovoson-mockup-engine/2.0',
    'Content-Type': 'application/json'
  };
}

async function ensureRemoteBranch() {
  if (!hasRemoteStorage() || remoteBranchEnsured) return true;
  const repo = config.GITHUB_REPO;
  const branch = config.GITHUB_DATA_BRANCH;
  try {
    const check = await fetch(`https://api.github.com/repos/${repo}/git/ref/heads/${encodeURIComponent(branch)}`, {
      headers: githubHeaders(),
      signal: AbortSignal.timeout(8000)
    });
    if (check.ok) {
      remoteBranchEnsured = true;
      return true;
    }
    if (check.status === 404) {
      const mainRef = await fetch(`https://api.github.com/repos/${repo}/git/ref/heads/main`, {
        headers: githubHeaders(),
        signal: AbortSignal.timeout(8000)
      });
      if (!mainRef.ok) return false;
      const mainData = await mainRef.json();
      const sha = mainData?.object?.sha;
      if (!sha) return false;
      const create = await fetch(`https://api.github.com/repos/${repo}/git/refs`, {
        method: 'POST',
        headers: githubHeaders(),
        body: JSON.stringify({ ref: `refs/heads/${branch}`, sha }),
        signal: AbortSignal.timeout(8000)
      });
      if (create.ok || create.status === 422) {
        remoteBranchEnsured = true;
        return true;
      }
    }
  } catch (err) {
    console.error('[store:remote] ensureRemoteBranch error:', err.message);
  }
  return false;
}

function queueRemoteOp(slug, fn) {
  const prev = remoteQueues.get(slug) || Promise.resolve();
  const next = prev.then(fn, fn).catch(err => {
    console.error(`[store:remote] op failed for ${slug}:`, err.message);
  });
  remoteQueues.set(slug, next);
  return next;
}

async function fetchRemoteSha(slug) {
  const repo = config.GITHUB_REPO;
  const branch = config.GITHUB_DATA_BRANCH;
  const res = await fetch(
    `https://api.github.com/repos/${repo}/contents/mockups/${encodeURIComponent(slug)}.json?ref=${encodeURIComponent(branch)}`,
    { headers: githubHeaders(), signal: AbortSignal.timeout(8000) }
  );
  if (!res.ok) return null;
  const data = await res.json();
  if (data?.sha) remoteShaCache.set(slug, data.sha);
  return data?.sha || null;
}

async function syncSaveToRemote(record) {
  if (!hasRemoteStorage()) return;
  const ok = await ensureRemoteBranch();
  if (!ok) return;

  const slug = record.slug;
  const repo = config.GITHUB_REPO;
  const branch = config.GITHUB_DATA_BRANCH;
  const contentB64 = Buffer.from(JSON.stringify(record, null, 2), 'utf8').toString('base64');

  const putOnce = async (sha) => {
    const body = {
      message: `Save mockup: ${slug}`,
      content: contentB64,
      branch
    };
    if (sha) body.sha = sha;
    return fetch(`https://api.github.com/repos/${repo}/contents/mockups/${encodeURIComponent(slug)}.json`, {
      method: 'PUT',
      headers: githubHeaders(),
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10000)
    });
  };

  let sha = remoteShaCache.get(slug) || await fetchRemoteSha(slug);
  let res = await putOnce(sha);
  if (res.status === 409 || res.status === 422) {
    sha = await fetchRemoteSha(slug);
    res = await putOnce(sha);
  }
  if (res.ok) {
    const data = await res.json();
    if (data?.content?.sha) remoteShaCache.set(slug, data.content.sha);
  } else {
    const txt = await res.text().catch(() => '');
    console.error(`[store:remote] PUT ${slug} failed (${res.status}):`, txt.slice(0, 200));
  }
}

async function syncDeleteFromRemote(slug) {
  if (!hasRemoteStorage()) return;
  const ok = await ensureRemoteBranch();
  if (!ok) return;

  const repo = config.GITHUB_REPO;
  const branch = config.GITHUB_DATA_BRANCH;
  const sha = remoteShaCache.get(slug) || await fetchRemoteSha(slug);
  if (!sha) return;

  const res = await fetch(`https://api.github.com/repos/${repo}/contents/mockups/${encodeURIComponent(slug)}.json`, {
    method: 'DELETE',
    headers: githubHeaders(),
    body: JSON.stringify({
      message: `Delete mockup: ${slug}`,
      sha,
      branch
    }),
    signal: AbortSignal.timeout(8000)
  });
  if (res.ok) remoteShaCache.delete(slug);
}

async function hydrateFromRemote() {
  if (!hasRemoteStorage()) return { skipped: true };
  if (remoteHydratePromise) return remoteHydratePromise;

  remoteHydratePromise = (async () => {
    const ok = await ensureRemoteBranch();
    if (!ok) return { ok: false, restored: 0 };

    const repo = config.GITHUB_REPO;
    const branch = config.GITHUB_DATA_BRANCH;
    let restored = 0;

    try {
      const listRes = await fetch(
        `https://api.github.com/repos/${repo}/contents/mockups?ref=${encodeURIComponent(branch)}`,
        { headers: githubHeaders(), signal: AbortSignal.timeout(10000) }
      );
      if (!listRes.ok) return { ok: true, restored: 0 };
      const items = await listRes.json();
      if (!Array.isArray(items)) return { ok: true, restored: 0 };

      const jsonFiles = items.filter(f => f.type === 'file' && f.name && f.name.endsWith('.json'));
      await Promise.all(
        jsonFiles.map(async (f) => {
          const slug = f.name.replace(/\.json$/, '');
          if (f.sha) remoteShaCache.set(slug, f.sha);
          const localPath = filePathFor(slug);
          if (!localPath || fs.existsSync(localPath)) return;
          if (!f.download_url) return;
          try {
            const rawRes = await fetch(f.download_url, {
              headers: { Authorization: `Bearer ${config.GITHUB_TOKEN}`, 'User-Agent': 'lovoson-mockup-engine/2.0' },
              signal: AbortSignal.timeout(8000)
            });
            if (!rawRes.ok) return;
            const raw = await rawRes.text();
            JSON.parse(raw); // Verify valid JSON
            fs.writeFileSync(localPath, raw, 'utf8');
            restored++;
          } catch {
            // Skip unreadable remote record
          }
        })
      );
      if (restored > 0) {
        console.log(`[store:remote] Restored ${restored} mockup(s) from ${repo}@${branch}`);
      }
      return { ok: true, restored };
    } catch (err) {
      console.error('[store:remote] hydrate error:', err.message);
      return { ok: false, error: err.message };
    }
  })();

  return remoteHydratePromise;
}

function isLikelyBot(userAgent = '') {
  if (!userAgent || !userAgent.trim()) return true;
  return BOT_UA_REGEX.test(userAgent);
}

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 52) || 'contractor-preview';
}

function generateSlug(companyName, city) {
  const base = slugify([companyName, city].filter(Boolean).join(' '));
  const candidatePath = path.join(config.DATA_DIR, `${base}.json`);
  if (!fs.existsSync(candidatePath)) return base;
  const suffix = crypto.randomBytes(2).toString('hex');
  return `${base.slice(0, 46)}-${suffix}`;
}

function filePathFor(slug) {
  const safe = String(slug || '').replace(/[^a-z0-9-]/gi, '');
  if (!safe) return null;
  return path.join(config.DATA_DIR, `${safe}.json`);
}

function saveMockup(record) {
  const fp = filePathFor(record.slug);
  if (!fp) throw new Error('Invalid slug');
  const tmp = `${fp}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(record, null, 2), 'utf8');
  fs.renameSync(tmp, fp);
  if (hasRemoteStorage()) {
    queueRemoteOp(record.slug, () => syncSaveToRemote(record));
  }
  return record;
}

function getMockup(slug) {
  const fp = filePathFor(slug);
  if (!fp || !fs.existsSync(fp)) return null;
  try {
    return JSON.parse(fs.readFileSync(fp, 'utf8'));
  } catch {
    return null;
  }
}

function deleteMockup(slug) {
  const fp = filePathFor(slug);
  if (!fp || !fs.existsSync(fp)) return false;
  fs.unlinkSync(fp);
  if (hasRemoteStorage()) {
    queueRemoteOp(slug, () => syncDeleteFromRemote(slug));
  }
  return true;
}

function isExpired(record) {
  if (!record || !record.expiresAt) return false;
  return Date.now() > new Date(record.expiresAt).getTime();
}

function listMockups() {
  if (!fs.existsSync(config.DATA_DIR)) return [];
  const files = fs.readdirSync(config.DATA_DIR).filter(f => f.endsWith('.json'));
  const items = [];
  for (const file of files) {
    try {
      const data = JSON.parse(fs.readFileSync(path.join(config.DATA_DIR, file), 'utf8'));
      items.push(data);
    } catch {
      // Skip corrupt files
    }
  }
  return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

function recordView(slug, meta = {}) {
  const rec = getMockup(slug);
  if (!rec) return null;
  const firstHumanView = !rec.stats.firstViewedAt;
  rec.stats.views = (rec.stats.views || 0) + 1;
  rec.stats.lastViewedAt = new Date().toISOString();
  if (firstHumanView) rec.stats.firstViewedAt = rec.stats.lastViewedAt;
  rec.stats.lastUserAgent = String(meta.userAgent || '').slice(0, 180);
  saveMockup(rec);
  return { record: rec, firstHumanView };
}

function recordVslEvent(slug, event = {}) {
  const rec = getMockup(slug);
  if (!rec) return null;
  const firstVslClick = !rec.stats.vslClickedAt;
  rec.stats.vslClicks = (rec.stats.vslClicks || 0) + (event.clicked ? 1 : 0);
  if (firstVslClick) rec.stats.vslClickedAt = new Date().toISOString();
  const pct = Number(event.percent || 0);
  if (pct > (rec.stats.maxVslPercent || 0)) {
    rec.stats.maxVslPercent = pct;
  }
  saveMockup(rec);
  return { record: rec, firstVslClick };
}

module.exports = {
  isLikelyBot,
  slugify,
  generateSlug,
  saveMockup,
  getMockup,
  deleteMockup,
  isExpired,
  listMockups,
  recordView,
  recordVslEvent,
  hydrateFromRemote,
  hasRemoteStorage
};
