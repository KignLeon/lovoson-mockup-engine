'use strict';

const DEFAULT_COLOR_PRESETS = [
  { key: 'amber', name: 'Industrial Amber', hex: '#d97706' },
  { key: 'gold', name: 'Safety Gold', hex: '#ca8a04' },
  { key: 'rust', name: 'Copper Rust', hex: '#c2410c' },
  { key: 'red', name: 'Trade Red', hex: '#dc2626' },
  { key: 'navy', name: 'Classic Navy', hex: '#1e3a8a' },
  { key: 'cobalt', name: 'Steel Blue', hex: '#1d4ed8' },
  { key: 'forest', name: 'Forest Green', hex: '#15803d' },
  { key: 'slate', name: 'Charcoal Slate', hex: '#334155' }
];

function escapeAttr(str = '') {
  return String(str).replace(/[&<>"']/g, m => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[m]));
}

function renderAdminPage({ baseUrl, integrations, webhookProtected, colorPresets }) {
  const safeBaseUrl = String(baseUrl || '').replace(/"/g, '&quot;');
  const webhookUrl = `${safeBaseUrl}/api/generate`;
  const presets = Array.isArray(colorPresets) && colorPresets.length ? colorPresets : DEFAULT_COLOR_PRESETS;

  const formSwatchButtons = presets.map(p => (
    `<button type="button" class="swatch-btn" data-hex="${escapeAttr(p.hex)}" style="background:${escapeAttr(p.hex)}" title="${escapeAttr(p.name)} (${escapeAttr(p.hex)})" aria-label="${escapeAttr(p.name)}"></button>`
  )).join('');

  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Lovoson Media | Instant Contractor Website Builder</title>
  <link rel="icon" href="https://res.cloudinary.com/a7fihhat/image/upload/v1789064913/lovoson_icon-removebg-preview.png" type="image/png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
  <script>
    (function () {
      var t = localStorage.getItem('lovoson-theme');
      if (t === 'light') document.documentElement.removeAttribute('data-theme');
      else document.documentElement.setAttribute('data-theme', 'dark');
    })();
  </script>
  <style>
    :root {
      --accent: #2563eb;
      --accent-soft: rgba(37, 99, 235, 0.14);
      --accent-border: rgba(37, 99, 235, 0.38);
      --accent-glow: rgba(37, 99, 235, 0.28);

      --bg-page: linear-gradient(135deg, #f8fafc 0%, #eef2ff 50%, #f1f5f9 100%);
      --text-main: #0f172a;
      --text-body: #334155;
      --text-muted: #64748b;
      --glass-bg: rgba(255, 255, 255, 0.78);
      --glass-nav: rgba(255, 255, 255, 0.85);
      --glass-border: rgba(15, 23, 42, 0.08);
      --glass-inset: rgba(255, 255, 255, 0.7);
      --glass-shadow: 0 8px 32px rgba(15, 23, 42, 0.08);
      --input-bg: rgba(255, 255, 255, 0.94);
      --input-border: rgba(15, 23, 42, 0.14);
      --item-bg: rgba(255, 255, 255, 0.76);
      --btn-glow-bg: linear-gradient(135deg, #2563eb, #1d4ed8);
      --btn-glow-text: #ffffff;
      --btn-ghost-bg: rgba(15, 23, 42, 0.05);
      --btn-ghost-text: #1e293b;
      --code-bg: #f1f5f9;
      --swatch-ring: #0f172a;
    }

    [data-theme="dark"] {
      --bg-page: linear-gradient(135deg, #0b0e14 0%, #121722 50%, #161b26 100%);
      --text-main: #f1f5f9;
      --text-body: #cbd5e1;
      --text-muted: #94a3b8;
      --glass-bg: rgba(18, 22, 32, 0.76);
      --glass-nav: rgba(15, 19, 28, 0.82);
      --glass-border: rgba(255, 255, 255, 0.09);
      --glass-inset: rgba(255, 255, 255, 0.06);
      --glass-shadow: 0 12px 40px rgba(0, 0, 0, 0.45);
      --input-bg: rgba(11, 14, 20, 0.9);
      --input-border: rgba(255, 255, 255, 0.13);
      --item-bg: rgba(14, 18, 26, 0.72);
      --btn-glow-bg: linear-gradient(135deg, #3b82f6, #2563eb);
      --btn-glow-text: #ffffff;
      --btn-ghost-bg: rgba(255, 255, 255, 0.06);
      --btn-ghost-text: #e2e8f0;
      --code-bg: rgba(2, 6, 23, 0.75);
      --swatch-ring: #f8fafc;
    }

    * { box-sizing: border-box; }
    html, body { margin: 0; min-height: 100vh; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; color: var(--text-body); background: var(--bg-page); overflow-x: hidden; }

    .aurora { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; }
    .aurora-orb { position: absolute; border-radius: 9999px; filter: blur(95px); opacity: 0.28; }
    .orb-1 { width: 520px; height: 520px; top: -180px; left: -120px; background: radial-gradient(circle, #2563eb 0%, transparent 70%); }
    .orb-2 { width: 460px; height: 460px; bottom: -160px; right: -100px; background: radial-gradient(circle, #3b82f6 0%, transparent 72%); }

    header { position: sticky; top: 0; z-index: 50; padding: 14px 18px 0; }
    .nav-pill {
      max-width: 1180px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 14px;
      padding: 10px 20px; border-radius: 9999px;
      background: var(--glass-nav); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
      border: 1px solid var(--glass-border); box-shadow: var(--glass-shadow);
    }
    .logo-wrap { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; color: var(--text-main); font-weight: 800; font-size: 15px; white-space: nowrap; }
    .logo-wrap img { width: 28px; height: 28px; object-fit: contain; border-radius: 8px; }
    [data-theme="dark"] .logo-wrap img { filter: brightness(0) invert(1); }
    .nav-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .icon-btn {
      width: 34px; height: 34px; border-radius: 9999px; border: 1px solid var(--glass-border);
      background: var(--btn-ghost-bg); color: var(--text-main); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; font-size: 13px;
    }
    .icon-btn:hover { border-color: var(--accent-border); }

    .status-chip {
      display: inline-flex; align-items: center; gap: 6px; padding: 5px 11px; border-radius: 9999px;
      font-size: 11.5px; font-weight: 600; border: 1px solid var(--glass-border); background: var(--btn-ghost-bg); color: var(--text-muted); white-space: nowrap;
    }
    .status-chip .dot { width: 7px; height: 7px; border-radius: 9999px; background: #eab308; }
    .status-chip.on { border-color: rgba(16, 185, 129, 0.35); background: rgba(16, 185, 129, 0.12); color: #34d399; }
    .status-chip.on .dot { background: #10b981; box-shadow: 0 0 8px #10b981; }
    @media(max-width: 720px) { .hide-sm { display: none; } }

    main { position: relative; z-index: 1; max-width: 1180px; margin: 0 auto; padding: 30px 18px 80px; }

    .hero-intro { text-align: center; max-width: 740px; margin: 0 auto 26px; }
    .eyebrow {
      display: inline-flex; align-items: center; gap: 8px; padding: 5px 14px; border-radius: 9999px;
      background: var(--accent-soft); border: 1px solid var(--accent-border); color: #60a5fa;
      font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; margin-bottom: 12px;
    }
    .hero-intro h1 { margin: 0 0 10px; font-size: clamp(26px, 4.2vw, 42px); font-weight: 800; letter-spacing: -0.025em; line-height: 1.1; color: var(--text-main); }
    .hero-intro p { margin: 0; font-size: 15px; color: var(--text-muted); }

    .glass-card {
      background: var(--glass-bg); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
      border: 1px solid var(--glass-border); border-radius: 24px; padding: 24px;
      box-shadow: var(--glass-shadow), inset 1px 1px 0 var(--glass-inset);
    }

    .builder-card { max-width: 920px; margin: 0 auto 28px; }
    .builder-card:focus-within { border-color: var(--accent-border); box-shadow: var(--glass-shadow), 0 0 28px var(--accent-glow); }
    .input-bar { display: flex; gap: 10px; align-items: stretch; flex-wrap: wrap; }
    .url-input-wrap { flex: 1; min-width: 240px; position: relative; display: flex; align-items: center; }
    .url-input-wrap i { position: absolute; left: 16px; color: #3b82f6; font-size: 15px; pointer-events: none; }
    .url-input {
      width: 100%; padding: 15px 16px 15px 44px; border-radius: 9999px;
      background: var(--input-bg); border: 1px solid var(--input-border); color: var(--text-main);
      font-size: 14.5px; font-family: inherit; outline: none; transition: border-color .2s ease, box-shadow .2s ease;
    }
    .url-input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }
    .button-glow {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      padding: 14px 26px; border-radius: 9999px; border: none;
      background: var(--btn-glow-bg); color: var(--btn-glow-text);
      font-size: 14.5px; font-weight: 700; font-family: inherit; cursor: pointer; white-space: nowrap;
      box-shadow: 0 6px 22px var(--accent-glow); transition: transform .18s ease, opacity .2s ease;
    }
    .button-glow:hover { transform: translateY(-1px); opacity: 0.96; }
    .button-glow:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
    @media(max-width: 600px) { .button-glow { width: 100%; } }

    .builder-meta { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 14px; flex-wrap: wrap; font-size: 12.5px; color: var(--text-muted); }
    .builder-meta label { display: inline-flex; align-items: center; gap: 7px; cursor: pointer; color: var(--text-main); font-weight: 600; }

    /* Brand color picker row */
    .color-row {
      display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
      margin-top: 14px; padding: 11px 14px; border-radius: 14px;
      background: var(--item-bg); border: 1px solid var(--glass-border);
    }
    .color-row-label { font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; color: var(--text-muted); margin-right: 2px; }
    .auto-chip {
      display: inline-flex; align-items: center; gap: 6px; padding: 5px 11px; border-radius: 6px;
      border: 1px solid var(--glass-border); background: var(--btn-ghost-bg); color: var(--text-body);
      font-size: 11.5px; font-weight: 700; font-family: inherit; cursor: pointer; transition: all .15s ease;
    }
    .auto-chip:hover { border-color: var(--accent-border); color: var(--text-main); }
    .auto-chip.active { border-color: var(--accent); background: var(--accent-soft); color: #60a5fa; box-shadow: 0 0 0 1px var(--accent); }
    .swatch-strip { display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .swatch-btn {
      width: 26px; height: 26px; border-radius: 6px; border: 1px solid rgba(255,255,255,0.22);
      cursor: pointer; padding: 0; transition: transform .12s ease, box-shadow .12s ease;
    }
    .swatch-btn:hover { transform: scale(1.08); }
    .swatch-btn.active { box-shadow: 0 0 0 2px var(--glass-bg), 0 0 0 4px var(--swatch-ring); }
    .custom-color-wrap { display: inline-flex; align-items: center; gap: 7px; margin-left: auto; }
    .color-input-native {
      width: 28px; height: 28px; border-radius: 6px; border: 1px solid var(--input-border);
      padding: 0; background: transparent; cursor: pointer; overflow: hidden;
    }
    .color-input-native::-webkit-color-swatch-wrapper { padding: 2px; }
    .color-input-native::-webkit-color-swatch { border: none; border-radius: 4px; }
    .hex-readout {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11.5px; font-weight: 600;
      padding: 4px 8px; border-radius: 6px; background: var(--code-bg); border: 1px solid var(--glass-border); color: var(--text-main);
      min-width: 66px; text-align: center;
    }

    .status { margin-top: 14px; padding: 14px 16px; border-radius: 16px; font-size: 13.5px; line-height: 1.5; display: none; }
    .status.ok { display: block; background: rgba(16, 185, 129, 0.12); border: 1px solid rgba(16, 185, 129, 0.35); color: #34d399; }
    .status.warn { display: block; background: rgba(234, 179, 8, 0.12); border: 1px solid rgba(234, 179, 8, 0.35); color: #fde047; }
    .status.err { display: block; background: rgba(239, 68, 68, 0.12); border: 1px solid rgba(239, 68, 68, 0.35); color: #f87171; }
    .status a { color: inherit; font-weight: 700; text-decoration: underline; }
    .status-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }

    .picker-wrap { display: none; margin-top: 14px; padding: 14px; border-radius: 16px; background: var(--item-bg); border: 1px solid var(--accent-border); }
    .picker-wrap.open { display: block; }
    .picker-title { font-size: 13.5px; font-weight: 700; color: var(--text-main); margin-bottom: 4px; }
    .picker-sub { font-size: 12px; color: var(--text-muted); margin-bottom: 10px; }
    .picker-list { display: flex; flex-direction: column; gap: 8px; }
    .cand-btn {
      width: 100%; text-align: left; padding: 12px 14px; border-radius: 12px; cursor: pointer; font-family: inherit;
      background: var(--input-bg); border: 1px solid var(--glass-border); color: var(--text-main);
      display: flex; justify-content: space-between; align-items: center; gap: 12px; transition: all .16s ease;
    }
    .cand-btn:hover { border-color: var(--accent); transform: translateY(-1px); }
    .cand-name { font-weight: 700; font-size: 14px; color: var(--text-main); }
    .cand-meta { font-size: 12px; color: var(--text-muted); margin-top: 2px; }
    .cand-cta { padding: 6px 12px; border-radius: 9999px; background: var(--accent); color: #fff; font-size: 11.5px; font-weight: 700; white-space: nowrap; flex-shrink: 0; }
    .picker-narrow { display: flex; gap: 8px; margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--glass-border); }
    .picker-narrow input { flex: 1; padding: 8px 12px; border-radius: 9999px; background: var(--input-bg); border: 1px solid var(--input-border); color: var(--text-main); font-size: 12.5px; outline: none; }

    details { margin-top: 14px; border-top: 1px solid var(--glass-border); padding-top: 12px; }
    summary { cursor: pointer; font-size: 12.5px; font-weight: 600; color: var(--text-muted); user-select: none; list-style: none; display: inline-flex; align-items: center; gap: 6px; }
    summary:hover { color: var(--text-main); }
    .override-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 12px; }
    @media(max-width: 720px) { .override-grid { grid-template-columns: 1fr; } }
    .field label { display: block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; color: var(--text-muted); margin-bottom: 5px; }
    .field input, .field select {
      width: 100%; padding: 10px 12px; border-radius: 12px; background: var(--input-bg);
      border: 1px solid var(--input-border); color: var(--text-main); font-size: 13.5px; font-family: inherit; outline: none;
    }
    .field input:focus, .field select:focus { border-color: var(--accent); }

    .webhook-box { margin-top: 12px; padding: 14px; border-radius: 14px; background: var(--code-bg); border: 1px solid var(--glass-border); font-size: 12.5px; }
    .webhook-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 10px; }
    .webhook-box code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; color: #60a5fa; word-break: break-all; }
    .webhook-box pre { margin: 0; overflow-x: auto; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11.5px; color: var(--text-body); line-height: 1.5; }

    .section-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 18px; flex-wrap: wrap; }
    .section-head h2 { margin: 0; font-size: 19px; font-weight: 700; color: var(--text-main); display: flex; align-items: center; gap: 10px; }
    .count-badge { font-size: 12px; font-weight: 700; padding: 3px 10px; border-radius: 9999px; background: var(--accent-soft); color: #60a5fa; border: 1px solid var(--accent-border); }

    .sites-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); gap: 18px; }
    .site-card {
      background: var(--item-bg); border: 1px solid var(--glass-border); border-radius: 20px; overflow: hidden;
      display: flex; flex-direction: column; transition: transform .22s ease, border-color .22s ease, box-shadow .22s ease;
      position: relative;
    }
    .site-card:hover { transform: translateY(-3px); border-color: var(--accent-border); box-shadow: 0 12px 30px rgba(0, 0, 0, 0.25); }
    .card-accent-bar { height: 4px; width: 100%; background: #d97706; }
    .site-thumb { position: relative; height: 148px; background: #0b0d12; overflow: hidden; }
    .site-thumb img { width: 100%; height: 100%; object-fit: cover; opacity: 0.9; transition: transform .35s ease; }
    .site-card:hover .site-thumb img { transform: scale(1.04); }
    .thumb-overlay { position: absolute; inset: 0; background: linear-gradient(to top, rgba(15, 23, 42, 0.92) 0%, rgba(15, 23, 42, 0.2) 60%, transparent 100%); }
    .thumb-badges { position: absolute; top: 10px; left: 10px; right: 10px; display: flex; justify-content: space-between; gap: 6px; flex-wrap: wrap; }
    .mini-pill { font-size: 11px; font-weight: 700; padding: 4px 9px; border-radius: 9999px; background: rgba(15, 23, 42, 0.8); backdrop-filter: blur(8px); color: #e2e8f0; border: 1px solid rgba(255, 255, 255, 0.14); }
    .mini-pill.live { background: rgba(16, 185, 129, 0.22); border-color: rgba(16, 185, 129, 0.45); color: #6ee7b7; }
    .mini-pill.hot { background: rgba(249, 115, 22, 0.25); border-color: rgba(249, 115, 22, 0.55); color: #fdba74; }
    .thumb-title { position: absolute; bottom: 10px; left: 14px; right: 14px; }
    .thumb-title .name { font-size: 16px; font-weight: 800; color: #fff; line-height: 1.2; text-shadow: 0 2px 8px rgba(0,0,0,.6); }
    .thumb-title .meta { font-size: 12px; color: rgba(255, 255, 255, 0.82); margin-top: 2px; }

    .site-body { padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 10px; flex: 1; }
    .site-metrics { display: flex; gap: 14px; font-size: 12px; color: var(--text-muted); flex-wrap: wrap; }
    .site-metrics strong { color: var(--text-main); }
    .site-actions { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; margin-top: auto; }
    .btn-sm {
      display: inline-flex; align-items: center; gap: 5px; padding: 7px 11px; border-radius: 9999px;
      border: 1px solid var(--glass-border); background: var(--btn-ghost-bg); color: var(--btn-ghost-text);
      font-size: 12px; font-weight: 600; font-family: inherit; cursor: pointer; text-decoration: none; transition: all .16s ease;
    }
    .btn-sm:hover { border-color: var(--accent-border); color: var(--text-main); }
    .btn-sm.primary { background: var(--accent); border-color: var(--accent); color: #ffffff; }
    .btn-sm.primary:hover { opacity: 0.92; color: #ffffff; }
    .btn-sm.danger { color: #f87171; border-color: rgba(239, 68, 68, 0.25); background: rgba(239, 68, 68, 0.08); }
    .btn-sm.danger:hover { background: rgba(239, 68, 68, 0.18); }

    .color-dot { width: 10px; height: 10px; border-radius: 3px; border: 1px solid rgba(255,255,255,0.3); display: inline-block; flex-shrink: 0; }
    .card-theme-popover {
      display: none; padding: 10px; border-radius: 10px;
      background: var(--code-bg); border: 1px solid var(--glass-border);
      flex-direction: column; gap: 8px;
    }
    .card-theme-popover.open { display: flex; }
    .card-theme-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: .05em; }
    .card-theme-swatches { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
    .card-theme-swatches .swatch-btn { width: 22px; height: 22px; border-radius: 5px; }
    .card-theme-swatches .color-input-native { width: 24px; height: 24px; }

    .empty { padding: 40px 24px; text-align: center; color: var(--text-muted); border: 1px dashed var(--glass-border); border-radius: 18px; grid-column: 1 / -1; }
  </style>
</head>
<body>
  <div class="aurora" aria-hidden="true">
    <div class="aurora-orb orb-1"></div>
    <div class="aurora-orb orb-2"></div>
  </div>

  <header>
    <div class="nav-pill">
      <a href="/admin" class="logo-wrap">
        <img src="https://res.cloudinary.com/a7fihhat/image/upload/v1789064913/lovoson_icon-removebg-preview.png" alt="Lovoson Media" onerror="this.style.display='none'">
        <span>Lovoson Mockup Engine</span>
      </a>

      <div class="nav-actions">
        <span class="status-chip ${integrations.googlePlaces ? 'on' : ''}">
          <span class="dot"></span>
          ${integrations.googlePlaces ? 'Google Places Live' : 'Google Places Off'}
        </span>
        <span class="status-chip hide-sm ${integrations.ghl ? 'on' : ''}">
          <span class="dot"></span>
          ${integrations.ghl ? 'GHL Connected' : 'GHL Token Not Set'}
        </span>
        <button type="button" class="icon-btn" id="theme-toggle-btn" aria-label="Toggle dark/light mode" title="Toggle Theme">
          <i class="fa-solid fa-moon" id="theme-icon"></i>
        </button>
      </div>
    </div>
  </header>

  <main>
    <section class="hero-intro">
      <div class="eyebrow"><i class="fa-solid fa-bolt"></i> Pro Contractor Instant Site Builder</div>
      <h1>Paste a Google Business Link.<br>Send a Live Website in Seconds.</h1>
      <p>Pulls their real Google photos, verified reviews, hours, phone, and map into your Pro Contractor template with automatic GHL view tracking.</p>
    </section>

    <section class="glass-card builder-card">
      <form id="gen-form">
        <div class="input-bar">
          <div class="url-input-wrap">
            <i class="fa-solid fa-location-dot"></i>
            <input class="url-input" name="googleUrl" id="googleUrl" placeholder="Paste Google Maps / Google Business link OR type 'Business Name, City'" autocomplete="off">
          </div>
          <button class="button-glow" type="submit" id="gen-btn">
            <i class="fa-solid fa-wand-magic-sparkles"></i> Build Live Site
          </button>
        </div>

        <div class="builder-meta">
          <label>
            <input type="checkbox" name="useGooglePhotos" id="useGooglePhotos" checked style="accent-color:#2563eb">
            Use real Google Business Profile photos automatically
          </label>
          <span>Template: <strong>Pro Contractor (Multi-Page SEO Site)</strong></span>
        </div>

        <div class="color-row" id="brand-color-row">
          <span class="color-row-label"><i class="fa-solid fa-palette"></i> Brand Color</span>
          <button type="button" class="auto-chip active" id="brand-auto-btn" data-hex="">Auto by Trade</button>
          <div class="swatch-strip" id="brand-swatch-strip">
            ${formSwatchButtons}
          </div>
          <div class="custom-color-wrap">
            <input type="color" id="brandColorPicker" class="color-input-native" value="#d97706" title="Pick custom brand color" aria-label="Custom brand color">
            <span class="hex-readout" id="brandColorReadout">Auto</span>
          </div>
          <input type="hidden" name="brandColor" id="brandColor" value="">
        </div>

        <div class="status" id="gen-status"></div>

        <div class="picker-wrap" id="candidate-picker">
          <div class="picker-title" id="picker-title">Select the Exact Business</div>
          <div class="picker-sub">Multiple locations matched. Tap the exact contractor below to pull their real phone, address, photos &amp; reviews:</div>
          <div class="picker-list" id="picker-list"></div>
          <div class="picker-narrow">
            <input id="narrow-city" placeholder="Not listed? Type city &amp; state (e.g. San Diego CA)">
            <button type="button" class="btn-sm primary" id="narrow-btn">Filter</button>
          </div>
        </div>

        <details id="manual-overrides">
          <summary><i class="fa-solid fa-sliders"></i> Optional Manual Overrides (or link to a GHL Contact ID)</summary>
          <div class="override-grid">
            <div class="field">
              <label>Business Name</label>
              <input name="companyName" id="companyName" placeholder="e.g. Proline Construction">
            </div>
            <div class="field">
              <label>City</label>
              <input name="city" id="city" placeholder="San Diego">
            </div>
            <div class="field">
              <label>State</label>
              <input name="state" id="state" placeholder="CA">
            </div>
            <div class="field">
              <label>Phone</label>
              <input name="phone" id="phone" placeholder="(619) 555-0148">
            </div>
            <div class="field">
              <label>Trade / Niche</label>
              <select name="trade" id="trade">
                <option value="">Auto Detect</option>
                <option value="roofing">Roofing</option>
                <option value="plumbing">Plumbing</option>
                <option value="hvac">HVAC &amp; Air</option>
                <option value="electrical">Electrical</option>
                <option value="junk removal">Junk Removal</option>
                <option value="landscaping">Landscaping &amp; Tree</option>
                <option value="painting">Painting</option>
                <option value="concrete masonry">Concrete &amp; Masonry</option>
                <option value="pressure washing cleaning">Cleaning / Wash</option>
                <option value="general contractor">General Contractor</option>
              </select>
            </div>
            <div class="field">
              <label>GHL Contact ID</label>
              <input name="contactId" placeholder="Optional CRM Sync">
            </div>
          </div>
          ${webhookProtected ? '' : ''}
        </details>

        <details>
          <summary><i class="fa-solid fa-plug"></i> GoHighLevel Workflow 3 Webhook Setup</summary>
          <div class="webhook-box">
            <div class="webhook-row">
              <div><strong>POST Webhook URL:</strong> <code id="webhook-url-text">${webhookUrl}</code></div>
              <button type="button" class="btn-sm primary" onclick="copyText('${webhookUrl}', this)"><i class="fa-regular fa-copy"></i> Copy URL</button>
            </div>
            <pre>{
  "contactId": "{{contact.id}}",
  "googleUrl": "{{contact.google_profile_url}}",
  "placeId": "{{contact.google_place_id}}",
  "companyName": "{{contact.company_name}}",
  "phone": "{{contact.phone}}",
  "city": "{{contact.city}}",
  "state": "{{contact.state}}",
  "email": "{{contact.email}}",
  "brandColor": ""
}</pre>
          </div>
        </details>
      </form>
    </section>

    <section class="glass-card">
      <div class="section-head">
        <h2>Live Contractor Previews <span class="count-badge" id="count">0</span></h2>
        <button type="button" class="btn-sm" onclick="loadList()"><i class="fa-solid fa-rotate-right"></i> Refresh</button>
      </div>
      <div class="sites-grid" id="mockup-list">
        <div class="empty">Loading your websites...</div>
      </div>
    </section>
  </main>

  <script>
    const BASE_URL = ${JSON.stringify(baseUrl)};
    const COLOR_PRESETS = ${JSON.stringify(presets)};

    const themeBtn = document.getElementById('theme-toggle-btn');
    const themeIcon = document.getElementById('theme-icon');
    function syncThemeIcon() {
      const dark = document.documentElement.getAttribute('data-theme') === 'dark';
      themeIcon.className = dark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    }
    syncThemeIcon();
    themeBtn.addEventListener('click', () => {
      const dark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (dark) {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('lovoson-theme', 'light');
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('lovoson-theme', 'dark');
      }
      syncThemeIcon();
    });

    // Builder form brand color state
    const brandInput = document.getElementById('brandColor');
    const brandPicker = document.getElementById('brandColorPicker');
    const brandReadout = document.getElementById('brandColorReadout');
    const brandAutoBtn = document.getElementById('brand-auto-btn');
    const formSwatches = Array.from(document.querySelectorAll('#brand-swatch-strip .swatch-btn'));

    function setFormBrandColor(hex) {
      const clean = String(hex || '').trim().toLowerCase();
      brandInput.value = clean;
      if (!clean) {
        brandAutoBtn.classList.add('active');
        brandReadout.textContent = 'Auto';
        formSwatches.forEach(b => b.classList.remove('active'));
      } else {
        brandAutoBtn.classList.remove('active');
        brandPicker.value = clean;
        brandReadout.textContent = clean;
        formSwatches.forEach(b => b.classList.toggle('active', b.dataset.hex.toLowerCase() === clean));
      }
    }

    brandAutoBtn.addEventListener('click', () => setFormBrandColor(''));
    formSwatches.forEach(btn => {
      btn.addEventListener('click', () => setFormBrandColor(btn.dataset.hex));
    });
    brandPicker.addEventListener('input', () => setFormBrandColor(brandPicker.value));

    function esc(s) {
      return String(s || '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
    }

    function buildSmsCopy(companyName, url) {
      return 'Just finished putting this together for ' + companyName + ', take a look on your phone when you have 30 seconds: ' + url;
    }

    async function copyText(text, btn) {
      try {
        await navigator.clipboard.writeText(text);
        if (btn) {
          const old = btn.innerHTML;
          btn.innerHTML = '<i class="fa-solid fa-check"></i> Copied';
          setTimeout(() => btn.innerHTML = old, 1400);
        }
      } catch {
        prompt('Copy link:', text);
      }
    }

    function toggleCardColorPopover(slug) {
      const pop = document.getElementById('theme-pop-' + slug);
      if (!pop) return;
      const wasOpen = pop.classList.contains('open');
      document.querySelectorAll('.card-theme-popover.open').forEach(el => el.classList.remove('open'));
      if (!wasOpen) pop.classList.add('open');
    }

    async function updateCardTheme(slug, brandColor) {
      const res = await fetch('/api/mockups/' + encodeURIComponent(slug) + '/theme', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brandColor })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        alert(data.error || 'Could not update color');
        return;
      }
      const hex = data.brandColor;
      const isAuto = Boolean(data.auto);
      const card = document.querySelector('[data-card-slug="' + slug + '"]');
      if (!card) return;

      const bar = card.querySelector('.card-accent-bar');
      if (bar) bar.style.background = hex;

      const dot = card.querySelector('.color-dot');
      if (dot) dot.style.background = hex;

      const readout = card.querySelector('.card-hex-readout');
      if (readout) readout.textContent = isAuto ? ('Auto (' + hex + ')') : hex;

      const customInput = card.querySelector('.card-color-input');
      if (customInput) customInput.value = hex;

      const autoChip = card.querySelector('.card-auto-chip');
      if (autoChip) autoChip.classList.toggle('active', isAuto);

      card.querySelectorAll('.card-swatch-btn').forEach(btn => {
        btn.classList.toggle('active', !isAuto && btn.dataset.hex.toLowerCase() === hex.toLowerCase());
      });
    }

    async function loadList() {
      const res = await fetch('/api/mockups');
      const data = await res.json();
      const items = data.mockups || [];
      document.getElementById('count').textContent = items.length;
      const list = document.getElementById('mockup-list');
      if (!items.length) {
        list.innerHTML = '<div class="empty">Paste a Google Business link above to build your first live contractor website.</div>';
        return;
      }
      list.innerHTML = items.map(m => {
        const liveUrl = (BASE_URL || location.origin) + '/m/' + m.slug;
        const smsText = buildSmsCopy(m.business.businessName, liveUrl);
        const gPhotos = (m.business.googlePhotos || []).length;
        const gReviews = m.business.enrichmentSource?.googleReviewCount || 0;
        const usingGbp = m.business.useGooglePhotos !== false && gPhotos > 0;
        const views = m.stats?.views || 0;
        const vslClicks = m.stats?.vslClicks || 0;
        const effectiveColor = m.effectiveColor || m.business.brandColor || '#d97706';
        const isAuto = m.autoColor !== undefined ? m.autoColor : !m.business.brandColor;
        const thumbSrc = usingGbp
          ? '/api/photo/' + encodeURIComponent(m.slug) + '/0?w=700'
          : (m.business.media?.heroImage || '');
        const fallbackImg = esc(m.business.media?.heroImage || '');
        const swatchHtml = COLOR_PRESETS.map(p => {
          const active = !isAuto && p.hex.toLowerCase() === effectiveColor.toLowerCase() ? ' active' : '';
          return '<button type="button" class="swatch-btn card-swatch-btn' + active + '" data-slug="' + esc(m.slug) + '" data-hex="' + esc(p.hex) + '" style="background:' + esc(p.hex) + '" title="' + esc(p.name) + '" onclick="updateCardTheme(this.dataset.slug, this.dataset.hex)"></button>';
        }).join('');

        return \`
          <div class="site-card" data-card-slug="\${esc(m.slug)}">
            <div class="card-accent-bar" style="background:\${esc(effectiveColor)}"></div>
            <div class="site-thumb">
              <img src="\${esc(thumbSrc)}" alt="\${esc(m.business.businessName)}" loading="lazy" onerror="this.onerror=null;this.src='\${fallbackImg}'">
              <div class="thumb-overlay"></div>
              <div class="thumb-badges">
                <div style="display:flex;gap:5px;flex-wrap:wrap">
                  <span class="mini-pill live"><i class="fa-solid fa-globe"></i> LIVE</span>
                  \${views > 0 ? \`<span class="mini-pill hot"><i class="fa-solid fa-eye"></i> \${views} view\${views === 1 ? '' : 's'}</span>\` : ''}
                  \${vslClicks > 0 ? \`<span class="mini-pill hot"><i class="fa-solid fa-play"></i> \${vslClicks} VSL</span>\` : ''}
                  \${gPhotos > 0 ? \`<span class="mini-pill"><i class="fa-solid fa-camera"></i> \${gPhotos}</span>\` : ''}
                  \${gReviews > 0 ? \`<span class="mini-pill"><i class="fa-solid fa-star"></i> \${gReviews}</span>\` : ''}
                </div>
              </div>
              <div class="thumb-title">
                <div class="name">\${esc(m.business.businessName)}</div>
                <div class="meta">\${esc(m.business.tradeDisplay)} &middot; \${esc(m.business.location)} &middot; \${esc(m.business.rating)}&#9733; (\${m.business.reviewCount})</div>
              </div>
            </div>
            <div class="site-body">
              <div class="site-metrics">
                <span><i class="fa-solid fa-phone"></i> <strong>\${esc(m.business.phone)}</strong></span>
                \${m.business.contactId ? '<span><i class="fa-solid fa-link"></i> GHL Synced</span>' : '<span>Manual Build</span>'}
              </div>
              <div class="card-theme-popover" id="theme-pop-\${esc(m.slug)}">
                <div class="card-theme-top">
                  <span>Brand Theme Color</span>
                  <span class="card-hex-readout">\${isAuto ? 'Auto (' + esc(effectiveColor) + ')' : esc(effectiveColor)}</span>
                </div>
                <div class="card-theme-swatches">
                  <button type="button" class="auto-chip card-auto-chip\${isAuto ? ' active' : ''}" style="padding:3px 8px;font-size:10.5px" data-slug="\${esc(m.slug)}" onclick="updateCardTheme(this.dataset.slug, '')">Auto</button>
                  \${swatchHtml}
                  <input type="color" class="color-input-native card-color-input" data-slug="\${esc(m.slug)}" value="\${esc(effectiveColor)}" title="Custom color" onchange="updateCardTheme(this.dataset.slug, this.value)">
                </div>
              </div>
              <div class="site-actions">
                <button type="button" class="btn-sm primary" data-copy="\${esc(liveUrl)}" onclick="copyText(this.dataset.copy, this)"><i class="fa-regular fa-copy"></i> Copy Link</button>
                <button type="button" class="btn-sm" data-copy="\${esc(smsText)}" onclick="copyText(this.dataset.copy, this)"><i class="fa-regular fa-comment-dots"></i> Copy SMS</button>
                <a class="btn-sm" href="/m/\${encodeURIComponent(m.slug)}" target="_blank" rel="noopener">Open &#8599;</a>
                <button type="button" class="btn-sm" data-slug="\${esc(m.slug)}" onclick="toggleCardColorPopover(this.dataset.slug)" title="Change Brand Color"><span class="color-dot" style="background:\${esc(effectiveColor)}"></span> Color</button>
                \${gPhotos > 0 ? \`<button type="button" class="btn-sm" onclick="togglePhotos('\${esc(m.slug)}', \${!usingGbp})">\${usingGbp ? 'Use Stock' : 'Use GBP'}</button>\` : ''}
                <button type="button" class="btn-sm danger" onclick="removeMockup('\${esc(m.slug)}')" title="Delete"><i class="fa-regular fa-trash-can"></i></button>
              </div>
            </div>
          </div>
        \`;
      }).join('');
    }

    async function togglePhotos(slug, useGooglePhotos) {
      await fetch('/api/mockups/' + encodeURIComponent(slug) + '/photos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ useGooglePhotos })
      });
      loadList();
    }

    async function removeMockup(slug) {
      if (!confirm('Delete ' + slug + '?')) return;
      await fetch('/api/mockups/' + encodeURIComponent(slug), { method: 'DELETE' });
      loadList();
    }

    let lastQueryForNarrow = '';

    async function submitBuild(extraOverrides = {}) {
      const form = document.getElementById('gen-form');
      const btn = document.getElementById('gen-btn');
      const status = document.getElementById('gen-status');
      const picker = document.getElementById('candidate-picker');

      const fd = new FormData(form);
      const payload = { ...Object.fromEntries(fd.entries()), ...extraOverrides };
      payload.useGooglePhotos = document.getElementById('useGooglePhotos').checked;
      payload.brandColor = document.getElementById('brandColor').value || '';

      if (!payload.placeId && !payload.googleUrl?.trim() && !payload.companyName?.trim()) {
        status.className = 'status err';
        status.textContent = 'Paste a Google Business / Maps link or type Business Name + City above.';
        return;
      }

      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Building Live Site...';
      status.className = 'status';
      picker.classList.remove('open');

      try {
        const headers = { 'Content-Type': 'application/json' };
        if (payload.secret) {
          headers['x-webhook-secret'] = payload.secret;
          delete payload.secret;
        }
        const res = await fetch('/api/generate', {
          method: 'POST',
          headers,
          body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (!res.ok || !data.ok) {
          if (data.code === 'MULTIPLE_BUSINESSES_FOUND' && Array.isArray(data.candidates)) {
            lastQueryForNarrow = data.query || payload.googleUrl || '';
            document.getElementById('picker-title').textContent = 'Multiple businesses found for "' + lastQueryForNarrow + '"';
            document.getElementById('picker-list').innerHTML = data.candidates.map(c => \`
              <button type="button" class="cand-btn" data-place-id="\${esc(c.placeId)}">
                <div>
                  <div class="cand-name">\${esc(c.businessName)}</div>
                  <div class="cand-meta">\${esc(c.address || 'Service-Area Business')} &middot; <strong>\${esc(c.phone || 'No phone')}</strong> &middot; \${c.rating ? c.rating + '&#9733;' : 'No rating'} (\${c.reviewCount || 0} reviews, \${c.photoCount || 0} photos)</div>
                </div>
                <span class="cand-cta">Build This One &#8594;</span>
              </button>
            \`).join('');
            document.querySelectorAll('#picker-list .cand-btn').forEach(cb => {
              cb.addEventListener('click', () => {
                submitBuild({ placeId: cb.dataset.placeId, googleUrl: '' });
              });
            });
            picker.classList.add('open');
            return;
          }
          if (data.code === 'SHARE_GOOGLE_NEEDS_EXPANDED_URL') {
            status.className = 'status warn';
            status.innerHTML = '<strong>share.google uses a browser redirect.</strong> <a href="' + esc(data.shareUrl) + '" target="_blank" rel="noopener">Open Link &#8599;</a> then paste the expanded <code>google.com/maps/...</code> URL here (or type Business Name + City).';
            return;
          }
          throw new Error(data.error || 'Generation failed');
        }

        const liveUrl = data.previewUrl || ((BASE_URL || location.origin) + '/m/' + data.slug);
        const src = data.enrichmentSource || {};
        const colorChip = data.brandColor
          ? ' &middot; <span style="display:inline-flex;align-items:center;gap:4px"><span style="width:9px;height:9px;border-radius:2px;display:inline-block;background:' + esc(data.brandColor) + '"></span>' + esc(data.brandColor) + '</span>'
          : '';
        status.className = 'status ok';
        status.innerHTML =
          '<div><strong>LIVE WEBSITE READY!</strong> <a href="' + esc(liveUrl) + '" target="_blank" rel="noopener">' + esc(liveUrl) + ' &#8599;</a></div>' +
          '<div style="opacity:.85;font-size:12px;margin-top:4px">' + (src.googlePhotoCount || 0) + ' Google photos &middot; ' + (src.googleReviewCount || 0) + ' live Google reviews' + colorChip + ' &middot; Pro Contractor template</div>' +
          '<div class="status-actions">' +
            '<button type="button" class="btn-sm primary" id="copy-just-built"><i class="fa-regular fa-copy"></i> Copy Live Link</button>' +
            '<a class="btn-sm" href="/m/' + encodeURIComponent(data.slug) + '" target="_blank" rel="noopener">Preview Site &#8599;</a>' +
          '</div>';
        document.getElementById('copy-just-built').addEventListener('click', function () {
          copyText(liveUrl, this);
        });

        form.googleUrl.value = '';
        form.companyName.value = '';
        document.getElementById('narrow-city').value = '';
        loadList();
      } catch (err) {
        status.className = 'status err';
        status.textContent = err.message;
      } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Build Live Site';
      }
    }

    document.getElementById('gen-form').addEventListener('submit', (e) => {
      e.preventDefault();
      submitBuild();
    });

    document.getElementById('narrow-btn').addEventListener('click', () => {
      const loc = document.getElementById('narrow-city').value.trim();
      if (!loc) return;
      const base = lastQueryForNarrow || document.getElementById('googleUrl').value.trim();
      submitBuild({ googleUrl: (base + ' ' + loc).trim() });
    });

    loadList();
  </script>
</body>
</html>`;
}

module.exports = { renderAdminPage };
