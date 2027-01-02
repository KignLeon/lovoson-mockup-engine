'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');

function loadDotEnv(envPath) {
  if (!fs.existsSync(envPath)) return;
  const raw = fs.readFileSync(envPath, 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

loadDotEnv(path.join(ROOT_DIR, '.env'));

const PORT = parseInt(process.env.PORT || '3847', 10);
const HOST = process.env.HOST || '0.0.0.0';

function resolvePublicBaseUrl() {
  if (process.env.PUBLIC_BASE_URL) {
    return process.env.PUBLIC_BASE_URL.replace(/\/+$/, '');
  }
  if (process.env.RAILWAY_PUBLIC_DOMAIN) {
    return `https://${process.env.RAILWAY_PUBLIC_DOMAIN.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`;
  }
  if (process.env.RENDER_EXTERNAL_URL) {
    return process.env.RENDER_EXTERNAL_URL.replace(/\/+$/, '');
  }
  return `http://127.0.0.1:${PORT}`;
}

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(ROOT_DIR, 'data', 'mockups');

module.exports = {
  ROOT_DIR,
  TEMPLATES_DIR: path.join(ROOT_DIR, 'templates'),
  TEMPLATE_ID: 'pro-contractor',
  DATA_DIR,
  PORT,
  HOST,
  PUBLIC_BASE_URL: resolvePublicBaseUrl(),
  HAS_EXPLICIT_PUBLIC_URL: Boolean(
    process.env.PUBLIC_BASE_URL ||
    process.env.RAILWAY_PUBLIC_DOMAIN ||
    process.env.RENDER_EXTERNAL_URL
  ),
  WEBHOOK_SECRET: process.env.WEBHOOK_SECRET || '',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || '',
  MOCKUP_TTL_DAYS: Math.max(1, parseInt(process.env.MOCKUP_TTL_DAYS || '14', 10)),

  // Lovoson Media conversion URLs (Stripe checkout first; /enroll/ is post-payment onboarding)
  VSL_DESTINATION_URL: process.env.VSL_DESTINATION_URL || 'https://www.lovoson.com/about/',
  // Hard-coded on purpose: the $299 Contractor Growth System link. A stale ENROLL_URL env var on the host must not override it.
  ENROLL_URL: 'https://buy.stripe.com/14AaEXgkN8VJ31ggeaeQM0x',
  POST_PAYMENT_ONBOARDING_URL: process.env.POST_PAYMENT_ONBOARDING_URL || 'https://www.lovoson.com/enroll/',
  BOOKING_URL: process.env.BOOKING_URL || 'https://api.leadconnectorhq.com/widget/booking/Px6mbV1JQxmcE1WApcLM',

  // GoHighLevel Lovoson Media sub-account config (token strictly via .env)
  GHL_API_BASE: 'https://services.leadconnectorhq.com',
  GHL_API_VERSION: '2021-07-28',
  GHL_SUBACCOUNT_TOKEN: process.env.GHL_SUBACCOUNT_TOKEN || '',
  GHL_LOCATION_ID: process.env.GHL_LOCATION_ID || 'TuUMZBWiXH0aQHhYXEEu',
  GHL_PIPELINE_ID: process.env.GHL_PIPELINE_ID || 'ZZYFWPGXCE1kEfX2q08U',
  GHL_STAGE_MOCKUP_SENT: process.env.GHL_STAGE_MOCKUP_SENT || '910c3714-e7eb-4e47-aa16-c929cc43a9f4',
  GHL_STAGE_PAID: process.env.GHL_STAGE_PAID || '',
  GHL_STAGE_VIEWED: process.env.GHL_STAGE_VIEWED || '16ebabeb-2f7d-4136-acef-4c1be66cf17c',

  // Enrichment & AI providers (all optional; deterministic fallback works with zero keys)
  GOOGLE_PLACES_API_KEY: process.env.GOOGLE_PLACES_API_KEY || '',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  GEMINI_MODEL: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || '',
  OPENAI_MODEL: process.env.OPENAI_MODEL || 'gpt-4o-mini',

  // Optional $0 GitHub branch persistence (for Render Free ephemeral containers)
  GITHUB_TOKEN: process.env.GITHUB_TOKEN || '',
  GITHUB_REPO: process.env.GITHUB_REPO || 'KignLeon/lovoson-mockup-engine',
  GITHUB_DATA_BRANCH: process.env.GITHUB_DATA_BRANCH || 'mockup-data',

  // Alerts
  DISCORD_WEBHOOK_URL: process.env.DISCORD_WEBHOOK_URL || ''
};
