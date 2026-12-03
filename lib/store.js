'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const config = require('./config');

fs.mkdirSync(config.DATA_DIR, { recursive: true });

const BOT_UA_REGEX = /(facebookexternalhit|facebot|twitterbot|slackbot|whatsapp|discordbot|linkedinbot|telegrambot|pinterest|googlebot|bingbot|applebot|embedly|quora link preview|outbrain|vkshare|w3c_validator|imessage|curl\/|wget\/|python-requests|go-http-client|uptime|pingdom|datadog|lighthouse)/i;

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
  recordVslEvent
};
