'use strict';

/**
 * Lovoson checkout + post-payment onboarding.
 *   /claim/:slug  -> branded "pay here" page, hands off to the Stripe Payment Link
 *   /welcome      -> thank-you + onboarding form (set as the Stripe "after payment" redirect)
 *   POST /api/onboarding -> saves submission, pushes it into GoHighLevel + Discord
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const config = require('./config');
const ghl = require('./ghl');
const { normalizeHex, defaultColorForTrade, hexToHslPalette } = require('./color-utils');

const ONBOARDING_DIR = process.env.ONBOARDING_DIR
  ? path.resolve(process.env.ONBOARDING_DIR)
  : path.join(path.dirname(config.DATA_DIR), 'onboarding');

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanText(v, max = 500) {
  return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);
}

function brandOf(record) {
  const biz = (record && record.business) || {};
  const hex = normalizeHex(biz.brandColor) || defaultColorForTrade(biz.tradeKey, biz.tradeDisplay) || '#2563eb';
  const pal = hexToHslPalette(hex);
  const fg = pal.primaryForeground === '222 47% 11%' ? '#0f172a' : '#ffffff';
  return { hex, fg };
}

function stripeUrlFor(record) {
  const base = config.ENROLL_URL;
  const params = new URLSearchParams();
  if (record && record.slug) params.set('client_reference_id', record.slug);
  const email = record && record.business && record.business.email;
  if (email && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) && !/@(p|example)\.com$/i.test(email)) {
    params.set('prefilled_email', email);
  }
  const qs = params.toString();
  if (!qs) return base;
  return base + (base.includes('?') ? '&' : '?') + qs;
}

const BASE_CSS = `
*{box-sizing:border-box}
body{margin:0;min-height:100vh;background:#0f172a;color:#f8fafc;font-family:Inter,system-ui,-apple-system,sans-serif;padding:28px 18px 60px;line-height:1.5}
.wrap{max-width:920px;margin:0 auto}
.top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:26px;flex-wrap:wrap}
.brand{font-weight:800;font-size:15px;letter-spacing:.06em;color:#fff;text-transform:uppercase}
.back{color:#cbd5e1;text-decoration:none;font-size:13px;font-weight:600;border:1px solid rgba(255,255,255,.14);padding:8px 14px;border-radius:4px}
.back:hover{color:#fff;border-color:rgba(255,255,255,.35)}
.card{background:#111c33;border:1px solid rgba(255,255,255,.1);border-radius:6px;padding:30px;box-shadow:0 24px 60px rgba(0,0,0,.4)}
h1{margin:0 0 10px;font-size:clamp(26px,4vw,38px);line-height:1.12;text-transform:uppercase;letter-spacing:.01em}
h2{margin:0 0 12px;font-size:17px;text-transform:uppercase;letter-spacing:.05em}
.sub{color:#cbd5e1;font-size:16px;margin:0 0 22px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:16px 26px;border-radius:4px;font-weight:800;font-size:16px;text-decoration:none;cursor:pointer;border:none;text-transform:uppercase;letter-spacing:.03em}
.muted{color:#94a3b8;font-size:13px}
`;

function pageShell({ title, body, extraCss = '', brandHex = '#2563eb', brandFg = '#fff' }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex, nofollow">
<title>${esc(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800&family=Inter:wght@400;500;600;700;800&display=swap">
<style>
:root{--brand:${brandHex};--brand-fg:${brandFg}}
${BASE_CSS}
h1,h2,.brand,.btn{font-family:'Barlow Condensed',Inter,system-ui,sans-serif}
.btn-primary{background:var(--brand);color:var(--brand-fg)}
${extraCss}
</style>
</head>
<body>
${body}
</body>
</html>`;
}

// ---------------------------------------------------------------------------
// /claim/:slug  — the payment page view
// ---------------------------------------------------------------------------
function renderClaimPage(record, baseUrl = '') {
  const biz = record.business;
  const { hex, fg } = brandOf(record);
  const slug = record.slug;
  const stripeUrl = stripeUrlFor(record);
  const hero = (biz.media && biz.media.heroImage) || '';
  const previewHref = `/m/${encodeURIComponent(slug)}`;

  const includes = [
    ['Your custom website', `The site you just previewed, live for ${esc(biz.businessName)} with your photos, services and service areas.`],
    ['Missed-call text back', 'Every call you miss gets an instant text so the customer doesn\'t go to the next roofer on Google.'],
    ['Instant quote follow-up', 'Every quote request gets a fast text + email response and automatic follow-ups until they book.'],
    ['Automated Google reviews', 'Happy customers are asked for a Google review automatically, so your rating and ranking keep climbing.'],
    ['One inbox for every lead', 'Calls, texts, form fills and chats all land in one place on your phone.']
  ];

  const body = `
<div class="wrap">
  <div class="top">
    <div class="brand">LOVOSON <span style="color:var(--brand)">MEDIA</span></div>
    <a class="back" href="${previewHref}">&#8592; Back to ${esc(biz.businessName)} preview</a>
  </div>

  <div class="grid">
    <div class="card">
      <div class="pill">Built for ${esc(biz.businessName)}</div>
      <h1>Launch your website &amp; lead system</h1>
      <p class="sub">The website is free to build. The $299/mo system is what turns calls and clicks into booked jobs. $0 setup, no contract.</p>

      ${hero ? `<a href="${previewHref}" class="thumb" style="background-image:url('${esc(hero)}')" aria-label="View preview"><span>View your preview</span></a>` : ''}

      <h2>What's included</h2>
      <ul class="incl">
        ${includes.map(([t, d]) => `<li><span class="chk">&#10003;</span><div><strong>${t}</strong><span>${d}</span></div></li>`).join('')}
      </ul>
    </div>

    <aside class="card side">
      <div class="price"><span class="amt">$299</span><span class="per">/month</span></div>
      <div class="setup">$0 setup &middot; No contract &middot; Cancel anytime</div>
      <a id="pay-btn" class="btn btn-primary" href="${esc(stripeUrl)}">Start my site &rarr;</a>
      <div class="muted center">Secure checkout by Stripe</div>
      <ol class="steps">
        <li><b>1.</b> Checkout (about 1 minute)</li>
        <li><b>2.</b> Fill out a quick form: logo, photos, services</li>
        <li><b>3.</b> We build, connect everything and launch</li>
      </ol>
      <div class="muted center">Questions? <a style="color:#cbd5e1" href="${esc(config.BOOKING_URL)}" target="_blank" rel="noopener">Book a quick call</a></div>
    </aside>
  </div>
</div>
<script>
(function(){
  var slug=${JSON.stringify(slug)};
  try{localStorage.setItem('lovoson_claim_slug',slug);localStorage.setItem('lovoson_claim_name',${JSON.stringify(biz.businessName)});}catch(e){}
  var b=document.getElementById('pay-btn');
  b.addEventListener('click',function(){
    var p=JSON.stringify({slug:slug,percent:100,clicked:true});
    if(navigator.sendBeacon)navigator.sendBeacon('/api/track/vsl',new Blob([p],{type:'application/json'}));
  });
})();
</script>`;

  const css = `
.grid{display:grid;grid-template-columns:1.5fr 1fr;gap:20px;align-items:start}
@media(max-width:800px){.grid{grid-template-columns:1fr}}
.pill{display:inline-block;border:1px solid var(--brand);padding:5px 12px;border-radius:3px;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;margin-bottom:14px}
.thumb{display:flex;align-items:flex-end;height:190px;border-radius:4px;background-size:cover;background-position:center;margin:0 0 24px;text-decoration:none;border:1px solid rgba(255,255,255,.14);overflow:hidden}
.thumb span{width:100%;padding:28px 14px 12px;background:linear-gradient(transparent,rgba(0,0,0,.8));color:#fff;font-weight:700;font-size:13px}
.incl{list-style:none;margin:0;padding:0;display:grid;gap:14px}
.incl li{display:flex;gap:12px}
.incl .chk{flex:none;width:22px;height:22px;border-radius:3px;background:var(--brand);color:var(--brand-fg);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800}
.incl strong{display:block;font-size:15px}
.incl span:not(.chk){display:block;color:#94a3b8;font-size:13.5px}
.side{position:sticky;top:20px;text-align:center}
.price{display:flex;align-items:baseline;justify-content:center;gap:4px}
.amt{font-family:'Barlow Condensed',sans-serif;font-size:64px;font-weight:800;line-height:1}
.per{color:#94a3b8;font-size:16px}
.setup{color:#cbd5e1;font-size:13px;margin:6px 0 20px}
.side .btn{width:100%;margin-bottom:10px}
.center{text-align:center}
.steps{list-style:none;text-align:left;margin:22px 0;padding:18px 0;border-top:1px solid rgba(255,255,255,.1);border-bottom:1px solid rgba(255,255,255,.1);display:grid;gap:10px;font-size:14px;color:#cbd5e1}
.steps b{color:var(--brand)}
`;
  return pageShell({ title: `Launch ${biz.businessName} | Lovoson Media`, body, extraCss: css, brandHex: hex, brandFg: fg });
}

// ---------------------------------------------------------------------------
// /welcome  — thank-you + onboarding form
// ---------------------------------------------------------------------------
function renderWelcomePage(record /* may be null */) {
  const biz = (record && record.business) || {};
  const { hex, fg } = record ? brandOf(record) : { hex: '#2563eb', fg: '#ffffff' };
  const slug = record ? record.slug : '';
  const services = (biz.services || []).map(s => s.title).filter(Boolean).join('\n');
  const areas = [biz.city, ...(biz.areas || [])].filter(Boolean);

  const body = `
<div class="wrap">
  <div class="top">
    <div class="brand">LOVOSON <span style="color:var(--brand)">MEDIA</span></div>
    <span class="muted">Payment received. Thank you!</span>
  </div>

  <div id="done" class="card" style="display:none;text-align:center">
    <div class="bigcheck">&#10003;</div>
    <h1>You're all set!</h1>
    <p class="sub">We got everything. We'll start building${biz.businessName ? ` ${esc(biz.businessName)}'s` : ' your'} site and reach out shortly to finish connecting your phone, texts and reviews.</p>
    <a class="btn btn-primary" href="${esc(config.BOOKING_URL)}" target="_blank" rel="noopener">Book your setup call</a>
  </div>

  <form id="form" class="card" novalidate>
    <h1>Welcome${biz.businessName ? `, ${esc(biz.businessName)}` : ''}!</h1>
    <p class="sub">Takes about 3 minutes. The more you fill in, the faster we launch. Anything you skip, we'll handle on the setup call.</p>
    <input type="hidden" name="slug" value="${esc(slug)}">
    <input type="text" name="website_hp" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">

    <h2>1. About you</h2>
    <div class="row">
      <label>Business name *<input name="businessName" required value="${esc(biz.businessName || '')}"></label>
      <label>Your name *<input name="contactName" required autocomplete="name"></label>
    </div>
    <div class="row">
      <label>Email *<input name="email" type="email" required autocomplete="email" value=""></label>
      <label>Cell phone (for alerts) *<input name="cellPhone" type="tel" required autocomplete="tel"></label>
    </div>
    <div class="row">
      <label>Business phone customers call<input name="businessPhone" type="tel" value="${esc(biz.phone || '')}"><small>We set up missed-call text back on this number.</small></label>
      <label>Best time to reach you<input name="bestTime" placeholder="e.g. weekdays after 3pm"></label>
    </div>

    <h2>2. Your website</h2>
    <div class="row">
      <label>Do you have a domain?
        <select name="domainStatus">
          <option value="own">Yes, I own one</option>
          <option value="need">No, I need one</option>
          <option value="unsure">Not sure</option>
        </select>
      </label>
      <label>Domain name (if you have it)<input name="domain" placeholder="yourcompany.com"></label>
    </div>
    <label>Current website (if any)<input name="existingSite" placeholder="https://"></label>

    <h2>3. Branding &amp; photos</h2>
    <div class="row">
      <label>Logo (PNG/JPG)<input type="file" id="logo" accept="image/*"></label>
      <label>Brand color<input type="color" name="brandColor" value="${esc(hex)}" class="color"></label>
    </div>
    <label>Project / crew / truck photos (up to 8)<input type="file" id="photos" accept="image/*" multiple><small>Your best work photos make the site. Phone photos are fine.</small></label>
    <div id="previews" class="previews"></div>
    <label>Or share a folder link (Google Drive, Dropbox, iCloud)<input name="photoLink" placeholder="https://"></label>

    <h2>4. Services &amp; area</h2>
    <label>Services you want listed (one per line)<textarea name="services" rows="5">${esc(services)}</textarea></label>
    <label>Cities / areas you serve (comma separated)<input name="areas" value="${esc(areas.join(', '))}"></label>
    <div class="row">
      <label>Years in business<input name="yearsInBusiness" inputmode="numeric"></label>
      <label>License # (shown on site if you want)<input name="licenseNumber"></label>
    </div>
    <div class="row checks">
      <label class="chk"><input type="checkbox" name="insured" checked> Fully insured</label>
      <label class="chk"><input type="checkbox" name="bbb"> BBB accredited</label>
      <label class="chk"><input type="checkbox" name="ownerOperated" checked> Locally owned &amp; operated</label>
    </div>

    <h2>5. Google &amp; social</h2>
    <label>Google Business Profile link<input name="gbpLink" placeholder="https://maps.app.goo.gl/..." value="${esc(biz.googleMapsUri || '')}"></label>
    <div class="row">
      <label>Facebook<input name="facebook" placeholder="https://facebook.com/..."></label>
      <label>Instagram<input name="instagram" placeholder="https://instagram.com/..."></label>
    </div>

    <label>Anything else we should know?<textarea name="notes" rows="3"></textarea></label>

    <div id="err" class="err" style="display:none"></div>
    <button type="submit" id="submit" class="btn btn-primary">Send to Lovoson &rarr;</button>
    <div class="muted" style="margin-top:10px">Your info goes straight to our team. We never share it.</div>
  </form>
</div>
<script>
(function(){
  var form=document.getElementById('form'),done=document.getElementById('done'),err=document.getElementById('err'),btn=document.getElementById('submit');
  var slugInput=form.elements.slug;
  var q=new URLSearchParams(location.search).get('slug')||'';
  if(!slugInput.value){ try{slugInput.value=q||localStorage.getItem('lovoson_claim_slug')||'';}catch(e){slugInput.value=q;} }
  if(!form.elements.businessName.value){ try{form.elements.businessName.value=localStorage.getItem('lovoson_claim_name')||'';}catch(e){} }

  function shrink(file,maxDim,type,quality){
    return new Promise(function(resolve,reject){
      var fr=new FileReader();
      fr.onerror=reject;
      fr.onload=function(){
        var img=new Image();
        img.onerror=reject;
        img.onload=function(){
          var r=Math.min(1,maxDim/Math.max(img.width,img.height));
          var c=document.createElement('canvas');c.width=Math.round(img.width*r);c.height=Math.round(img.height*r);
          c.getContext('2d').drawImage(img,0,0,c.width,c.height);
          resolve({name:file.name.replace(/[^a-z0-9._-]/gi,'_'),type:type,data:c.toDataURL(type,quality)});
        };
        img.src=fr.result;
      };
      fr.readAsDataURL(file);
    });
  }

  var photoFiles=[];
  document.getElementById('photos').addEventListener('change',function(e){
    photoFiles=Array.prototype.slice.call(e.target.files,0,8);
    var box=document.getElementById('previews');box.innerHTML='';
    photoFiles.forEach(function(f){var i=document.createElement('img');i.src=URL.createObjectURL(f);box.appendChild(i);});
  });

  form.addEventListener('submit',async function(ev){
    ev.preventDefault();err.style.display='none';
    var f=form.elements;
    if(!f.businessName.value.trim()||!f.contactName.value.trim()||!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(f.email.value.trim())||!f.cellPhone.value.trim()){
      err.textContent='Please fill in business name, your name, a valid email and your cell phone.';err.style.display='block';return;
    }
    btn.disabled=true;btn.textContent='Sending…';
    try{
      var payload={};
      ['slug','businessName','contactName','email','cellPhone','businessPhone','bestTime','domainStatus','domain','existingSite','brandColor','photoLink','services','areas','yearsInBusiness','licenseNumber','gbpLink','facebook','instagram','notes','website_hp'].forEach(function(k){payload[k]=f[k]?f[k].value:'';});
      payload.insured=f.insured.checked;payload.bbb=f.bbb.checked;payload.ownerOperated=f.ownerOperated.checked;
      var logoFile=document.getElementById('logo').files[0];
      payload.logo=logoFile?await shrink(logoFile,900,'image/png'):null;
      payload.photos=[];
      for(var i=0;i<photoFiles.length;i++){payload.photos.push(await shrink(photoFiles[i],1600,'image/jpeg',0.8));}
      var res=await fetch('/api/onboarding',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      var out=await res.json().catch(function(){return {};});
      if(!res.ok||!out.ok)throw new Error(out.error||'Something went wrong');
      form.style.display='none';done.style.display='block';window.scrollTo(0,0);
      try{localStorage.removeItem('lovoson_claim_slug');}catch(e){}
    }catch(e){
      err.textContent=(e&&e.message)||'Something went wrong. Please try again.';err.style.display='block';
      btn.disabled=false;btn.textContent='Send to Lovoson →';
    }
  });
})();
</script>`;

  const css = `
form.card h2{margin:28px 0 12px;padding-top:18px;border-top:1px solid rgba(255,255,255,.08);color:var(--brand)}
form.card h2:first-of-type{border-top:none;margin-top:18px;padding-top:0}
label{display:block;font-size:13px;font-weight:600;color:#cbd5e1;margin-bottom:14px}
input,select,textarea{display:block;width:100%;margin-top:6px;padding:12px 13px;background:#0b1325;border:1px solid rgba(255,255,255,.16);border-radius:4px;color:#f8fafc;font:inherit;font-size:15px}
input:focus,select:focus,textarea:focus{outline:2px solid var(--brand);outline-offset:0;border-color:transparent}
input[type=file]{padding:10px;font-size:13px}
input.color{height:46px;padding:4px;cursor:pointer}
small{display:block;color:#94a3b8;font-weight:400;margin-top:5px}
.row{display:grid;grid-template-columns:1fr 1fr;gap:14px}
@media(max-width:640px){.row{grid-template-columns:1fr}}
.checks{display:flex;flex-wrap:wrap;gap:18px}
label.chk{display:flex;align-items:center;gap:8px;margin:0}
label.chk input{display:inline-block;width:18px;height:18px;margin:0;accent-color:var(--brand)}
.previews{display:flex;flex-wrap:wrap;gap:8px;margin:-4px 0 14px}
.previews img{width:70px;height:70px;object-fit:cover;border-radius:3px;border:1px solid rgba(255,255,255,.2)}
.hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}
.err{background:rgba(220,38,38,.15);border:1px solid #dc2626;color:#fecaca;padding:10px 14px;border-radius:4px;margin-bottom:14px;font-size:14px}
#submit{width:100%;margin-top:8px}
#submit:disabled{opacity:.6;cursor:wait}
.bigcheck{width:64px;height:64px;margin:0 auto 16px;border-radius:4px;background:var(--brand);color:var(--brand-fg);display:flex;align-items:center;justify-content:center;font-size:34px;font-weight:800}
`;
  return pageShell({ title: 'Welcome | Lovoson Media', body, extraCss: css, brandHex: hex, brandFg: fg });
}

// ---------------------------------------------------------------------------
// POST /api/onboarding
// ---------------------------------------------------------------------------
const MAX_PHOTOS = 8;

function decodeImage(img, maxBytes = 3_500_000) {
  if (!img || typeof img.data !== 'string') return null;
  const m = img.data.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!m) return null;
  const buf = Buffer.from(m[2], 'base64');
  if (!buf.length || buf.length > maxBytes) return null;
  const ext = m[1] === 'image/png' ? 'png' : m[1] === 'image/webp' ? 'webp' : 'jpg';
  return { buf, ext };
}

async function saveOnboarding(body, { baseUrl = '', record = null } = {}) {
  const id = `${new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 14)}-${crypto.randomBytes(3).toString('hex')}`;
  const slug = cleanText(body.slug, 80).toLowerCase().replace(/[^a-z0-9-]/g, '');
  const dir = path.join(ONBOARDING_DIR, id);
  fs.mkdirSync(dir, { recursive: true });

  const files = [];
  const logo = decodeImage(body.logo);
  if (logo) {
    fs.writeFileSync(path.join(dir, `logo.${logo.ext}`), logo.buf);
    files.push(`logo.${logo.ext}`);
  }
  (Array.isArray(body.photos) ? body.photos.slice(0, MAX_PHOTOS) : []).forEach((p, i) => {
    const img = decodeImage(p);
    if (!img) return;
    const name = `photo-${i + 1}.${img.ext}`;
    fs.writeFileSync(path.join(dir, name), img.buf);
    files.push(name);
  });

  const lines = s => cleanText(s, 2000).split(/\r?\n/).map(x => x.trim()).filter(Boolean).slice(0, 20);
  const submission = {
    id,
    createdAt: new Date().toISOString(),
    slug,
    previewUrl: slug ? `${baseUrl}/m/${slug}` : '',
    businessName: cleanText(body.businessName, 120),
    contactName: cleanText(body.contactName, 100),
    email: cleanText(body.email, 160),
    cellPhone: cleanText(body.cellPhone, 40),
    businessPhone: cleanText(body.businessPhone, 40),
    bestTime: cleanText(body.bestTime, 100),
    domainStatus: cleanText(body.domainStatus, 20),
    domain: cleanText(body.domain, 120),
    existingSite: cleanText(body.existingSite, 200),
    brandColor: normalizeHex(body.brandColor) || '',
    photoLink: cleanText(body.photoLink, 300),
    services: lines(body.services),
    areas: cleanText(body.areas, 600).split(',').map(x => x.trim()).filter(Boolean).slice(0, 30),
    yearsInBusiness: cleanText(body.yearsInBusiness, 10),
    licenseNumber: cleanText(body.licenseNumber, 60),
    insured: Boolean(body.insured),
    bbb: Boolean(body.bbb),
    ownerOperated: Boolean(body.ownerOperated),
    gbpLink: cleanText(body.gbpLink, 300),
    facebook: cleanText(body.facebook, 200),
    instagram: cleanText(body.instagram, 200),
    notes: cleanText(body.notes, 2000),
    files
  };
  fs.writeFileSync(path.join(dir, 'submission.json'), JSON.stringify(submission, null, 2));

  // --- push into GoHighLevel -------------------------------------------------
  const biz = (record && record.business) || {};
  const noteLines = [
    `PAID CLIENT ONBOARDING FORM (${submission.createdAt.slice(0, 10)})`,
    `Business: ${submission.businessName}`,
    `Contact: ${submission.contactName} | ${submission.email} | cell ${submission.cellPhone}`,
    `Business phone: ${submission.businessPhone || 'n/a'} | Best time: ${submission.bestTime || 'n/a'}`,
    `Preview: ${submission.previewUrl || 'n/a'}`,
    `Domain: ${submission.domainStatus}${submission.domain ? ` (${submission.domain})` : ''} | Existing site: ${submission.existingSite || 'none'}`,
    `Brand color: ${submission.brandColor || 'n/a'}`,
    `Services: ${submission.services.join('; ') || 'n/a'}`,
    `Areas: ${submission.areas.join(', ') || 'n/a'}`,
    `Years: ${submission.yearsInBusiness || 'n/a'} | License: ${submission.licenseNumber || 'n/a'} | Insured: ${submission.insured ? 'yes' : 'no'} | BBB: ${submission.bbb ? 'yes' : 'no'} | Locally owned: ${submission.ownerOperated ? 'yes' : 'no'}`,
    `Google profile: ${submission.gbpLink || 'n/a'}`,
    `Facebook: ${submission.facebook || 'n/a'} | Instagram: ${submission.instagram || 'n/a'}`,
    `Photo folder link: ${submission.photoLink || 'n/a'}`,
    `Uploaded files (${files.length}, admin login required):`,
    ...files.map(f => `${baseUrl}/api/onboarding/${id}/${f}`),
    `Notes: ${submission.notes || 'none'}`
  ];

  let ghlResult = { skipped: true };
  if (config.GHL_SUBACCOUNT_TOKEN) {
    let contactId = biz.contactId || '';
    const nameParts = submission.contactName.split(/\s+/);
    if (contactId) {
      await ghl.request('PUT', `/contacts/${encodeURIComponent(contactId)}`, {
        email: submission.email,
        phone: submission.cellPhone,
        companyName: submission.businessName
      });
    } else {
      const up = await ghl.request('POST', '/contacts/upsert', {
        locationId: config.GHL_LOCATION_ID,
        firstName: nameParts[0] || submission.contactName,
        lastName: nameParts.slice(1).join(' ') || undefined,
        email: submission.email,
        phone: submission.cellPhone,
        companyName: submission.businessName,
        website: submission.domain || submission.existingSite || undefined,
        source: 'Lovoson onboarding form'
      });
      contactId = up && up.data && ((up.data.contact && up.data.contact.id) || up.data.id) || '';
    }
    if (contactId) {
      await ghl.request('POST', `/contacts/${encodeURIComponent(contactId)}/tags`, {
        tags: ['client:paid', 'onboarding:submitted']
      });
      await ghl.request('POST', `/contacts/${encodeURIComponent(contactId)}/notes`, { body: noteLines.join('\n') });
      if (config.GHL_STAGE_PAID) await ghl.moveOpportunityStage(contactId, config.GHL_STAGE_PAID);
      ghlResult = { ok: true, contactId };
    } else {
      ghlResult = { ok: false, reason: 'Could not resolve GHL contact' };
    }
  }

  await ghl.notifyDiscord({
    title: `NEW PAID CLIENT: ${submission.businessName}`,
    description: 'Onboarding form submitted. Time to build and launch.',
    color: 0x22c55e,
    fields: [
      { name: 'Contact', value: `${submission.contactName} | ${submission.cellPhone} | ${submission.email}`.slice(0, 1000), inline: false },
      { name: 'Domain', value: `${submission.domainStatus}${submission.domain ? `: ${submission.domain}` : ''}`, inline: true },
      { name: 'Files', value: String(files.length), inline: true },
      { name: 'Preview', value: submission.previewUrl || 'n/a', inline: false }
    ]
  });

  return { submission, ghl: ghlResult };
}

function listOnboarding() {
  if (!fs.existsSync(ONBOARDING_DIR)) return [];
  return fs.readdirSync(ONBOARDING_DIR)
    .map(id => {
      try {
        return JSON.parse(fs.readFileSync(path.join(ONBOARDING_DIR, id, 'submission.json'), 'utf8'));
      } catch { return null; }
    })
    .filter(Boolean)
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

function resolveOnboardingFile(id, file) {
  if (!/^[0-9a-f-]+$/i.test(id) || !/^[a-z0-9._-]+$/i.test(file)) return null;
  const p = path.join(ONBOARDING_DIR, id, file);
  if (!p.startsWith(ONBOARDING_DIR + path.sep) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) return null;
  return p;
}

module.exports = {
  renderClaimPage,
  renderWelcomePage,
  saveOnboarding,
  listOnboarding,
  resolveOnboardingFile,
  stripeUrlFor,
  ONBOARDING_DIR
};
