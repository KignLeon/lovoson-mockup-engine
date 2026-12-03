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
const PUBLIC_BASE_URL = (process.env.PUBLIC_BASE_URL || `http://127.0.0.1:${PORT}`).replace(/\/+$/, '');

module.exports = {
  ROOT_DIR,
  TEMPLATES_DIR: path.join(ROOT_DIR, 'templates'),
  DATA_DIR: path.join(ROOT_DIR, 'data', 'mockups'),
  PORT,
  HOST,
  PUBLIC_BASE_URL,
  PAGES_BASE_URL: (process.env.PAGES_BASE_URL || 'https://kignleon.github.io/lovoson-mockup-engine').replace(/\/+$/, ''),
  DOCS_DIR: path.join(ROOT_DIR, 'docs'),
  WEBHOOK_SECRET: process.env.WEBHOOK_SECRET || '',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || '',
  MOCKUP_TTL_DAYS: Math.max(1, parseInt(process.env.MOCKUP_TTL_DAYS || '14', 10)),

  // Lovoson Media conversion URLs (Stripe checkout first; /enroll/ is post-payment onboarding)
  VSL_DESTINATION_URL: process.env.VSL_DESTINATION_URL || 'https://www.lovoson.com/about/',
  ENROLL_URL: process.env.ENROLL_URL || 'https://buy.stripe.com/14AfZhgkNc7VfO24vseQM0v',
  POST_PAYMENT_ONBOARDING_URL: process.env.POST_PAYMENT_ONBOARDING_URL || 'https://www.lovoson.com/enroll/',
  BOOKING_URL: process.env.BOOKING_URL || 'https://api.leadconnectorhq.com/widget/booking/Px6mbV1JQxmcE1WApcLM',

  // GoHighLevel Lovoson Media sub-account config (token strictly via .env)
  GHL_API_BASE: 'https://services.leadconnectorhq.com',
  GHL_API_VERSION: '2021-07-28',
  GHL_SUBACCOUNT_TOKEN: process.env.GHL_SUBACCOUNT_TOKEN || '',
  GHL_LOCATION_ID: process.env.GHL_LOCATION_ID || 'TuUMZBWiXH0aQHhYXEEu',
  GHL_PIPELINE_ID: process.env.GHL_PIPELINE_ID || 'ZZYFWPGXCE1kEfX2q08U',
  GHL_STAGE_MOCKUP_SENT: process.env.GHL_STAGE_MOCKUP_SENT || '910c3714-e7eb-4e47-aa16-c929cc43a9f4',
  GHL_STAGE_VIEWED: process.env.GHL_STAGE_VIEWED || '16ebabeb-2f7d-4136-acef-4c1be66cf17c',

  // Enrichment & AI providers (all optional; deterministic fallback works with zero keys)
  GOOGLE_PLACES_API_KEY: process.env.GOOGLE_PLACES_API_KEY || '',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  GEMINI_MODEL: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || '',
  OPENAI_MODEL: process.env.OPENAI_MODEL || 'gpt-4o-mini',

  // Alerts
  DISCORD_WEBHOOK_URL: process.env.DISCORD_WEBHOOK_URL || ''
};
