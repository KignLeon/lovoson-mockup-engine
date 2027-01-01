'use strict';

const config = require('./config');

async function ghlRequest(method, endpoint, body = null) {
  if (!config.GHL_SUBACCOUNT_TOKEN) {
    return { skipped: true, reason: 'GHL_SUBACCOUNT_TOKEN not configured' };
  }

  const url = `${config.GHL_API_BASE}${endpoint}`;
  const headers = {
    Authorization: `Bearer ${config.GHL_SUBACCOUNT_TOKEN}`,
    Version: config.GHL_API_VERSION,
    Accept: 'application/json'
  };
  if (body) headers['Content-Type'] = 'application/json';

  try {
    const res = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(8000)
    });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = text; }
    if (!res.ok) {
      console.error(`[ghl] ${method} ${endpoint} failed (${res.status}):`, text.slice(0, 240));
    }
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    console.error(`[ghl] ${method} ${endpoint} error:`, err.message);
    return { ok: false, error: err.message };
  }
}

async function moveOpportunityStage(contactId, targetStageId) {
  if (!contactId || !config.GHL_SUBACCOUNT_TOKEN) return { skipped: true };

  const search = await ghlRequest(
    'GET',
    `/opportunities/search?location_id=${encodeURIComponent(config.GHL_LOCATION_ID)}&contact_id=${encodeURIComponent(contactId)}&pipeline_id=${encodeURIComponent(config.GHL_PIPELINE_ID)}`
  );

  if (!search.ok) return search;
  const opps = search.data?.opportunities || [];
  if (!opps.length) return { ok: true, updated: false, reason: 'No matching opportunity found' };

  const opp = opps[0];
  if (opp.pipelineStageId === targetStageId) {
    return { ok: true, updated: false, reason: 'Already in target stage' };
  }

  return ghlRequest('PUT', `/opportunities/${encodeURIComponent(opp.id)}`, {
    pipelineStageId: targetStageId
  });
}

async function syncMockupReady({ contactId, previewUrl, placeId }) {
  if (!contactId || !config.GHL_SUBACCOUNT_TOKEN) {
    return { skipped: true, reason: !contactId ? 'No contactId provided' : 'GHL_SUBACCOUNT_TOKEN not set' };
  }

  const customFields = [
    { key: 'mockup_preview_url', field_value: previewUrl },
    { key: 'mockup_status', field_value: 'Delivered' }
  ];
  if (placeId) {
    customFields.push({ key: 'google_place_id', field_value: placeId });
  }

  const updateRes = await ghlRequest('PUT', `/contacts/${encodeURIComponent(contactId)}`, {
    customFields
  });
  const tagRes = await ghlRequest('POST', `/contacts/${encodeURIComponent(contactId)}/tags`, {
    tags: ['mockup:ready']
  });
  const oppRes = await moveOpportunityStage(contactId, config.GHL_STAGE_MOCKUP_SENT);

  return {
    ok: Boolean(updateRes.ok && tagRes.ok),
    contactUpdate: updateRes,
    tagAdd: tagRes,
    opportunityMove: oppRes
  };
}

async function syncMockupViewed({ contactId }) {
  if (!contactId || !config.GHL_SUBACCOUNT_TOKEN) {
    return { skipped: true };
  }

  const updateRes = await ghlRequest('PUT', `/contacts/${encodeURIComponent(contactId)}`, {
    customFields: [{ key: 'mockup_status', field_value: 'Viewed' }]
  });
  const tagRes = await ghlRequest('POST', `/contacts/${encodeURIComponent(contactId)}/tags`, {
    tags: ['mockup:viewed']
  });
  const oppRes = await moveOpportunityStage(contactId, config.GHL_STAGE_VIEWED);

  return {
    ok: Boolean(updateRes.ok && tagRes.ok),
    contactUpdate: updateRes,
    tagAdd: tagRes,
    opportunityMove: oppRes
  };
}

async function syncVslEngagement({ contactId, percent = 25, clicked = true }) {
  if (!contactId || !config.GHL_SUBACCOUNT_TOKEN) {
    return { skipped: true };
  }

  // Matches exact SINGLE_OPTIONS provisioned in GHL: ["Not Sent", "Sent", "Clicked", "Watched 50%+"]
  const label = Number(percent) >= 50 ? 'Watched 50%+' : 'Clicked';

  const updateRes = await ghlRequest('PUT', `/contacts/${encodeURIComponent(contactId)}`, {
    customFields: [{ key: 'vsl_engagement', field_value: label }]
  });
  const tagRes = clicked
    ? await ghlRequest('POST', `/contacts/${encodeURIComponent(contactId)}/tags`, { tags: ['vsl:clicked'] })
    : { skipped: true };
  const oppRes = await moveOpportunityStage(contactId, config.GHL_STAGE_VIEWED);

  return {
    ok: Boolean(updateRes.ok),
    contactUpdate: updateRes,
    tagAdd: tagRes,
    opportunityMove: oppRes
  };
}

async function notifyDiscord({ title, description, color = 0x2563eb, fields = [] }) {
  if (!config.DISCORD_WEBHOOK_URL) return { skipped: true };
  try {
    const res = await fetch(config.DISCORD_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        embeds: [{
          title,
          description,
          color,
          fields,
          timestamp: new Date().toISOString()
        }]
      }),
      signal: AbortSignal.timeout(5000)
    });
    return { ok: res.ok, status: res.status };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

module.exports = {
  request: ghlRequest,
  moveOpportunityStage,
  syncMockupReady,
  syncMockupViewed,
  syncVslEngagement,
  notifyDiscord
};
