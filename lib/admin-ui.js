'use strict';

function renderAdminPage({ baseUrl, integrations, webhookProtected }) {
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Lovoson Media | 1-Link Contractor Website Builder</title>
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
      var a = localStorage.getItem('lovoson-accent');
      if (a) document.documentElement.style.setProperty('--accent-h', a);
    })();
  </script>
  <style>
    :root {
      --accent-h: 217;
      --accent-s: 91%;
      --accent-l: 60%;
      --accent: hsl(var(--accent-h), var(--accent-s), var(--accent-l));
      --accent-soft: hsla(var(--accent-h), var(--accent-s), var(--accent-l), 0.14);
      --accent-border: hsla(var(--accent-h), var(--accent-s), var(--accent-l), 0.35);
      --accent-glow: hsla(var(--accent-h), var(--accent-s), var(--accent-l), 0.28);

      --bg-page: linear-gradient(135deg, #f8fafc 0%, #eef2ff 50%, #f1f5f9 100%);
      --text-main: #111111;
      --text-body: #374151;
      --text-muted: #6b7280;
      --glass-bg: rgba(255, 255, 255, 0.72);
      --glass-nav: rgba(255, 255, 255, 0.78);
      --glass-border: rgba(15, 23, 42, 0.08);
      --glass-inset: rgba(255, 255, 255, 0.7);
      --glass-shadow: 0 8px 32px rgba(15, 23, 42, 0.08);
      --input-bg: rgba(255, 255, 255, 0.88);
      --input-border: rgba(15, 23, 42, 0.14);
      --item-bg: rgba(255, 255, 255, 0.68);
      --btn-glow-bg: #111111;
      --btn-glow-text: #ffffff;
      --btn-ghost-bg: rgba(15, 23, 42, 0.05);
      --btn-ghost-text: #1f2937;
    }

    [data-theme="dark"] {
      --bg-page: linear-gradient(135deg, #0f1117 0%, #161922 50%, #1a1d24 100%);
      --text-main: #e8e8e8;
      --text-body: #d1d5db;
      --text-muted: #9ca3af;
      --glass-bg: rgba(20, 22, 30, 0.72);
      --glass-nav: rgba(15, 17, 23, 0.75);
      --glass-border: rgba(255, 255, 255, 0.08);
      --glass-inset: rgba(255, 255, 255, 0.07);
      --glass-shadow: 0 12px 40px rgba(0, 0, 0, 0.42);
      --input-bg: rgba(15, 17, 23, 0.86);
      --input-border: rgba(255, 255, 255, 0.12);
      --item-bg: rgba(15, 17, 23, 0.62);
      --btn-glow-bg: #e8e8e8;
      --btn-glow-text: #0f1117;
      --btn-ghost-bg: rgba(255, 255, 255, 0.06);
      --btn-ghost-text: #d1d5db;
    }

    * { box-sizing: border-box; }
    html, body { margin: 0; min-height: 100vh; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; color: var(--text-body); background: var(--bg-page); overflow-x: hidden; }

    /* Aurora Background — Lovoson Media signature */
    .aurora { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; }
    .aurora-orb { position: absolute; border-radius: 9999px; filter: blur(90px); opacity: 0.32; animation: aurora-drift 16s ease-in-out infinite alternate; }
    .orb-1 { width: 520px; height: 520px; top: -180px; left: -120px; background: radial-gradient(circle, var(--accent) 0%, transparent 70%); }
    .orb-2 { width: 460px; height: 460px; bottom: -160px; right: -100px; background: radial-gradient(circle, hsla(var(--accent-h), 80%, 50%, 0.65) 0%, transparent 72%); animation-delay: -5s; }
    @keyframes aurora-drift {
      0% { transform: translate(0, 0) scale(1); }
      100% { transform: translate(28px, -18px) scale(1.06); }
    }

    /* Floating Liquid Glass Navbar Pill */
    header { position: sticky; top: 0; z-index: 50; padding: 16px 20px 0; }
    .nav-pill {
      max-width: 1180px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 16px;
      padding: 10px 22px; border-radius: 9999px;
      background: var(--glass-nav); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
      border: 1px solid var(--glass-border); box-shadow: var(--glass-shadow);
    }
    .logo-wrap { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; color: var(--text-main); font-weight: 700; font-size: 15px; white-space: nowrap; }
    .logo-wrap img { width: 30px; height: 30px; object-fit: contain; border-radius: 8px; }
    [data-theme="dark"] .logo-wrap img { filter: brightness(0) invert(1); }
    .nav-links { display: flex; align-items: center; gap: 6px; }
    .nav-link { padding: 7px 14px; border-radius: 9999px; text-decoration: none; color: var(--text-muted); font-size: 13.5px; font-weight: 600; transition: all .2s ease; white-space: nowrap; }
    .nav-link:hover { color: var(--text-main); background: var(--btn-ghost-bg); }
    .nav-link.active { color: var(--text-main); position: relative; }
    .nav-link.active::after { content: ''; position: absolute; bottom: 2px; left: 14px; right: 14px; height: 2px; border-radius: 2px; background: var(--accent); }
    .nav-actions { display: flex; align-items: center; gap: 10px; position: relative; }
    .icon-btn {
      width: 36px; height: 36px; border-radius: 9999px; border: 1px solid var(--glass-border);
      background: var(--btn-ghost-bg); color: var(--text-main); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; font-size: 14px; transition: all .2s ease;
    }
    .icon-btn:hover { border-color: var(--accent-border); box-shadow: 0 0 14px var(--accent-glow); }

    /* Accent Color Picker Popover */
    .color-popover {
      display: none; position: absolute; top: 46px; right: 44px; padding: 8px 10px; border-radius: 9999px;
      background: var(--glass-nav); backdrop-filter: blur(20px); border: 1px solid var(--glass-border); box-shadow: var(--glass-shadow); gap: 8px; align-items: center;
    }
    .color-popover.open { display: flex; }
    .color-dot { width: 20px; height: 20px; border-radius: 9999px; border: 2px solid transparent; cursor: pointer; transition: transform .15s ease; }
    .color-dot:hover { transform: scale(1.16); }
    .color-dot.is-active { border-color: #fff; box-shadow: 0 0 0 2px var(--accent); }

    .status-chip {
      display: inline-flex; align-items: center; gap: 7px; padding: 6px 12px; border-radius: 9999px;
      font-size: 12px; font-weight: 600; border: 1px solid var(--glass-border); background: var(--btn-ghost-bg); color: var(--text-muted); white-space: nowrap;
    }
    .status-chip .dot { width: 7px; height: 7px; border-radius: 9999px; background: #eab308; }
    .status-chip.on { border-color: rgba(16, 185, 129, 0.35); background: rgba(16, 185, 129, 0.12); color: #34d399; }
    .status-chip.on .dot { background: #10b981; box-shadow: 0 0 8px #10b981; }
    @media(max-width: 760px) { .nav-links, .status-chip { display: none; } }

    /* Main Container */
    main { position: relative; z-index: 1; max-width: 1180px; margin: 0 auto; padding: 34px 20px 80px; }

    /* Hero Header */
    .hero-intro { text-align: center; max-width: 720px; margin: 0 auto 28px; }
    .eyebrow {
      display: inline-flex; align-items: center; gap: 8px; padding: 5px 14px; border-radius: 9999px;
      background: var(--accent-soft); border: 1px solid var(--accent-border); color: var(--accent);
      font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; margin-bottom: 14px;
    }
    .hero-intro h1 { margin: 0 0 10px; font-size: clamp(28px, 4.2vw, 44px); font-weight: 800; letter-spacing: -0.025em; line-height: 1.1; color: var(--text-main); }
    .hero-intro p { margin: 0; font-size: 15.5px; color: var(--text-muted); }

    /* Glass Cards */
    .glass-card {
      background: var(--glass-bg); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
      border: 1px solid var(--glass-border); border-radius: 24px; padding: 26px;
      box-shadow: var(--glass-shadow), inset 1px 1px 0 var(--glass-inset);
      transition: box-shadow .3s ease, border-color .3s ease;
    }

    /* Primary 1-Link Builder Bar */
    .builder-card { max-width: 920px; margin: 0 auto 30px; }
    .builder-card:focus-within { border-color: var(--accent-border); box-shadow: var(--glass-shadow), 0 0 28px var(--accent-glow); }
    .input-bar { display: flex; gap: 10px; align-items: stretch; flex-wrap: wrap; }
    .url-input-wrap { flex: 1; min-width: 260px; position: relative; display: flex; align-items: center; }
    .url-input-wrap i { position: absolute; left: 16px; color: var(--accent); font-size: 15px; pointer-events: none; }
    .url-input {
      width: 100%; padding: 15px 16px 15px 44px; border-radius: 9999px;
      background: var(--input-bg); border: 1px solid var(--input-border); color: var(--text-main);
      font-size: 14.5px; font-family: inherit; outline: none; transition: border-color .2s ease, box-shadow .2s ease;
    }
    .url-input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }
    .button-glow {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      padding: 14px 26px; border-radius: 9999px; border: 1px solid rgba(192, 192, 192, 0.3);
      background: var(--btn-glow-bg); color: var(--btn-glow-text);
      font-size: 14.5px; font-weight: 700; font-family: inherit; cursor: pointer; white-space: nowrap;
      transition: transform .18s ease, box-shadow .2s ease, opacity .2s ease;
    }
    .button-glow:hover { transform: translateY(-1px); box-shadow: 0 8px 26px var(--accent-glow); }
    .button-glow:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

    .builder-subbar { display: flex; align-items: center; justify-content: space-between; gap: 14px; margin-top: 16px; flex-wrap: wrap; }
    .tpl-group { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .tpl-label { font-size: 12px; font-weight: 600; color: var(--text-muted); margin-right: 4px; }
    .tpl-pill {
      padding: 6px 13px; border-radius: 9999px; border: 1px solid var(--glass-border);
      background: var(--btn-ghost-bg); color: var(--text-muted); font-size: 12px; font-weight: 600; cursor: pointer; transition: all .18s ease;
    }
    .tpl-pill:hover { color: var(--text-main); }
    .tpl-pill.active { background: var(--accent); border-color: var(--accent); color: #ffffff; box-shadow: 0 4px 14px var(--accent-glow); }

    .feature-note { font-size: 12px; color: var(--text-muted); display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
    .feature-note span i { color: var(--accent); margin-right: 4px; }

    /* Status Banners */
    .status { margin-top: 14px; padding: 12px 16px; border-radius: 14px; font-size: 13px; line-height: 1.5; display: none; }
    .status.ok { display: block; background: rgba(16, 185, 129, 0.12); border: 1px solid rgba(16, 185, 129, 0.35); color: #34d399; }
    .status.warn { display: block; background: rgba(234, 179, 8, 0.12); border: 1px solid rgba(234, 179, 8, 0.35); color: #fde047; }
    .status.err { display: block; background: rgba(239, 68, 68, 0.12); border: 1px solid rgba(239, 68, 68, 0.35); color: #f87171; }
    .status a { color: inherit; font-weight: 700; text-decoration: underline; }

    /* Ambiguous Match 1-Click Business Picker */
    .picker-wrap { display: none; margin-top: 14px; padding: 14px; border-radius: 16px; background: var(--item-bg); border: 1px solid var(--accent-border); }
    .picker-wrap.open { display: block; }
    .picker-title { font-size: 13px; font-weight: 700; color: var(--text-main); margin-bottom: 4px; }
    .picker-sub { font-size: 12px; color: var(--text-muted); margin-bottom: 10px; }
    .picker-list { display: flex; flex-direction: column; gap: 8px; }
    .cand-btn {
      width: 100%; text-align: left; padding: 12px 14px; border-radius: 12px; cursor: pointer; font-family: inherit;
      background: var(--input-bg); border: 1px solid var(--glass-border); color: var(--text-main);
      display: flex; justify-content: space-between; align-items: center; gap: 12px; transition: all .16s ease;
    }
    .cand-btn:hover { border-color: var(--accent); box-shadow: 0 0 18px var(--accent-glow); transform: translateY(-1px); }
    .cand-name { font-weight: 700; font-size: 14px; color: var(--text-main); }
    .cand-meta { font-size: 12px; color: var(--text-muted); margin-top: 2px; }
    .cand-cta { padding: 6px 12px; border-radius: 9999px; background: var(--accent); color: #fff; font-size: 11.5px; font-weight: 700; white-space: nowrap; flex-shrink: 0; }
    .picker-narrow { display: flex; gap: 8px; margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--glass-border); }
    .picker-narrow input { flex: 1; padding: 8px 12px; border-radius: 9999px; background: var(--input-bg); border: 1px solid var(--input-border); color: var(--text-main); font-size: 12.5px; outline: none; }
    .picker-narrow input:focus { border-color: var(--accent); }

    /* Optional Manual Overrides Accordion */
    details { margin-top: 16px; border-top: 1px solid var(--glass-border); padding-top: 12px; }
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
    .check-row { display: inline-flex; align-items: center; gap: 8px; margin-top: 12px; font-size: 12.5px; color: var(--text-muted); cursor: pointer; }

    /* Built Sites Section */
    .section-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 18px; flex-wrap: wrap; }
    .section-head h2 { margin: 0; font-size: 19px; font-weight: 700; color: var(--text-main); display: flex; align-items: center; gap: 10px; }
    .count-badge { font-size: 12px; font-weight: 700; padding: 3px 10px; border-radius: 9999px; background: var(--accent-soft); color: var(--accent); border: 1px solid var(--accent-border); }

    .sites-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 18px; }
    .site-card {
      background: var(--item-bg); border: 1px solid var(--glass-border); border-radius: 20px; overflow: hidden;
      display: flex; flex-direction: column; transition: transform .22s ease, border-color .22s ease, box-shadow .22s ease;
    }
    .site-card:hover { transform: translateY(-3px); border-color: var(--accent-border); box-shadow: 0 12px 30px rgba(0, 0, 0, 0.25); }
    .site-thumb { position: relative; height: 148px; background: #0b0d12; overflow: hidden; }
    .site-thumb img { width: 100%; height: 100%; object-fit: cover; opacity: 0.88; transition: transform .35s ease; }
    .site-card:hover .site-thumb img { transform: scale(1.04); }
    .thumb-overlay { position: absolute; inset: 0; background: linear-gradient(to top, rgba(15, 17, 23, 0.9) 0%, rgba(15, 17, 23, 0.15) 60%, transparent 100%); }
    .thumb-badges { position: absolute; top: 10px; left: 10px; right: 10px; display: flex; justify-content: space-between; gap: 6px; flex-wrap: wrap; }
    .mini-pill { font-size: 11px; font-weight: 700; padding: 4px 9px; border-radius: 9999px; background: rgba(15, 17, 23, 0.78); backdrop-filter: blur(8px); color: #e8e8e8; border: 1px solid rgba(255, 255, 255, 0.14); }
    .mini-pill.gbp { background: rgba(16, 185, 129, 0.22); border-color: rgba(16, 185, 129, 0.45); color: #6ee7b7; }
    .thumb-title { position: absolute; bottom: 10px; left: 14px; right: 14px; }
    .thumb-title .name { font-size: 16px; font-weight: 800; color: #fff; line-height: 1.2; text-shadow: 0 2px 8px rgba(0,0,0,.6); }
    .thumb-title .meta { font-size: 12px; color: rgba(255, 255, 255, 0.78); margin-top: 2px; }

    .site-body { padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 12px; flex: 1; }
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
    .btn-sm.active { background: var(--accent-soft); border-color: var(--accent); color: var(--accent); }
    .btn-sm.danger { color: #f87171; border-color: rgba(239, 68, 68, 0.25); background: rgba(239, 68, 68, 0.08); }
    .btn-sm.danger:hover { background: rgba(239, 68, 68, 0.18); }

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
        <span>Lovoson Media</span>
      </a>

      <nav class="nav-links">
        <a href="/admin" class="nav-link active">Website Builder</a>
        <a href="https://www.lovoson.com/" target="_blank" rel="noopener" class="nav-link">Lovoson.com &#8599;</a>
        <a href="https://www.lovoson.com/about/" target="_blank" rel="noopener" class="nav-link">Walkthrough Page &#8599;</a>
      </nav>

      <div class="nav-actions">
        <span class="status-chip ${integrations.googlePlaces ? 'on' : ''}">
          <span class="dot"></span>
          ${integrations.googlePlaces ? 'Google Places Live' : 'Google Places Off'}
        </span>
        <button type="button" class="icon-btn" id="color-picker-btn" aria-label="Change accent color" title="Accent Color">
          <i class="fa-solid fa-palette"></i>
        </button>
        <div class="color-popover" id="color-popover">
          <button type="button" class="color-dot is-active" data-h="217" style="background:#3b82f6" title="Blue"></button>
          <button type="button" class="color-dot" data-h="270" style="background:#8b5cf6" title="Purple"></button>
          <button type="button" class="color-dot" data-h="4" style="background:#ef4444" title="Red"></button>
          <button type="button" class="color-dot" data-h="160" style="background:#10b981" title="Emerald"></button>
          <button type="button" class="color-dot" data-h="30" style="background:#f97316" title="Orange"></button>
        </div>
        <button type="button" class="icon-btn" id="theme-toggle-btn" aria-label="Toggle dark/light mode" title="Toggle Theme">
          <i class="fa-solid fa-moon" id="theme-icon"></i>
        </button>
      </div>
    </div>
  </header>

  <main>
    <section class="hero-intro">
      <div class="eyebrow"><i class="fa-solid fa-wand-magic-sparkles"></i> Automated Contractor Site Builder</div>
      <h1>Paste a Google Business Link.<br>Launch a Custom Site in Seconds.</h1>
      <p>Automatically pulls real business details, Google profile photos, hours, and verified reviews into your HCW templates.</p>
    </section>

    <section class="glass-card builder-card">
      <form id="gen-form">
        <div class="input-bar">
          <div class="url-input-wrap">
            <i class="fa-solid fa-location-dot"></i>
            <input class="url-input" name="googleUrl" id="googleUrl" placeholder="Paste Google Maps / share.google link OR type 'Business Name, City'" autocomplete="off">
          </div>
          <button class="button-glow" type="submit" id="gen-btn">
            <i class="fa-solid fa-bolt"></i> Build Website
          </button>
        </div>

        <div class="builder-subbar">
          <div class="tpl-group" id="tpl-pills">
            <span class="tpl-label">Template:</span>
            <input type="hidden" name="template" id="template" value="auto">
            <button type="button" class="tpl-pill active" data-val="auto">Auto Match</button>
            <button type="button" class="tpl-pill" data-val="1">T1 Dark</button>
            <button type="button" class="tpl-pill" data-val="2">T2 Bold</button>
            <button type="button" class="tpl-pill" data-val="3">T3 Light</button>
          </div>
          <div class="feature-note">
            <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;color:var(--text-main);font-weight:600">
              <input type="checkbox" id="autoPublish" checked style="accent-color:var(--accent)">
              Auto-publish live ($0 GitHub Pages)
            </label>
          </div>
        </div>

        <div class="status" id="gen-status"></div>
        <div class="picker-wrap" id="candidate-picker">
          <div class="picker-title" id="picker-title">Select the Exact Business</div>
          <div class="picker-sub">Multiple locations matched this share link. Tap the exact contractor below to pull their real phone, address, photos &amp; reviews:</div>
          <div class="picker-list" id="picker-list"></div>
          <div class="picker-narrow">
            <input id="narrow-city" placeholder="Not listed? Type city &amp; state (e.g. Lynnwood WA)">
            <button type="button" class="btn-sm primary" id="narrow-btn">Filter</button>
          </div>
        </div>

        <details id="manual-overrides">
          <summary><i class="fa-solid fa-sliders"></i> Optional Manual Overrides (only if you don't have a Google Maps link)</summary>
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
              <input name="phone" id="phone" placeholder="(619) 555 0148">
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
          <label class="check-row">
            <input type="checkbox" name="useGooglePhotos" id="useGooglePhotos" checked>
            Pull real photos from their Google Business Profile automatically
          </label>
          ${webhookProtected ? `<div class="field" style="margin-top:10px;max-width:280px"><label>Webhook Secret</label><input name="secret" type="password" placeholder="WEBHOOK_SECRET"></div>` : ''}
        </details>
      </form>
    </section>

    <section class="glass-card">
      <div class="section-head">
        <h2>Generated Websites <span class="count-badge" id="count">0</span></h2>
        <button type="button" class="btn-sm" onclick="loadList()"><i class="fa-solid fa-rotate-right"></i> Refresh</button>
      </div>
      <div class="sites-grid" id="mockup-list">
        <div class="empty">Loading your websites...</div>
      </div>
    </section>
  </main>

  <script>
    // Theme & Accent controls matching lovoson.com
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

    const pickerBtn = document.getElementById('color-picker-btn');
    const popover = document.getElementById('color-popover');
    pickerBtn.addEventListener('click', (e) => { e.stopPropagation(); popover.classList.toggle('open'); });
    document.addEventListener('click', () => popover.classList.remove('open'));
    document.querySelectorAll('.color-dot').forEach(dot => {
      const saved = localStorage.getItem('lovoson-accent') || '217';
      dot.classList.toggle('is-active', dot.dataset.h === saved);
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        const h = dot.dataset.h;
        document.documentElement.style.setProperty('--accent-h', h);
        localStorage.setItem('lovoson-accent', h);
        document.querySelectorAll('.color-dot').forEach(d => d.classList.toggle('is-active', d === dot));
        popover.classList.remove('open');
      });
    });

    // Template pill selector
    document.querySelectorAll('#tpl-pills .tpl-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#tpl-pills .tpl-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('template').value = btn.dataset.val;
      });
    });

    function esc(s) {
      return String(s || '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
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
        const localUrl = location.origin + '/m/' + m.slug;
        const liveUrl = m.publishedUrl || '';
        const isLive = Boolean(liveUrl && m.publishState === 'live');
        const needsRepublish = Boolean(liveUrl && m.publishState === 'needs_republish');
        const expiresIn = Math.max(0, Math.ceil((new Date(m.expiresAt) - Date.now()) / 86400000));
        const gPhotos = (m.business.googlePhotos || []).length;
        const gReviews = m.business.enrichmentSource?.googleReviewCount || 0;
        const usingGbp = m.business.useGooglePhotos !== false && gPhotos > 0;
        const thumbSrc = usingGbp
          ? '/api/photo/' + encodeURIComponent(m.slug) + '/0?w=700'
          : (m.business.media?.heroImage || '');
        const fallbackImg = esc(m.business.media?.heroImage || '');
        return \`
          <div class="site-card">
            <div class="site-thumb">
              <img src="\${esc(thumbSrc)}" alt="\${esc(m.business.businessName)}" loading="lazy" onerror="this.onerror=null;this.src='\${fallbackImg}'">
              <div class="thumb-overlay"></div>
              <div class="thumb-badges">
                <div style="display:flex;gap:5px;flex-wrap:wrap">
                  \${isLive ? '<span class="mini-pill gbp"><i class="fa-solid fa-globe"></i> LIVE</span>' : ''}
                  \${needsRepublish ? '<span class="mini-pill" style="background:rgba(234,179,8,.25);border-color:rgba(234,179,8,.5);color:#fde047">Needs Republish</span>' : ''}
                  \${gPhotos > 0 ? \`<span class="mini-pill gbp"><i class="fa-solid fa-camera"></i> \${gPhotos}</span>\` : ''}
                  \${gReviews > 0 ? \`<span class="mini-pill gbp"><i class="fa-solid fa-star"></i> \${gReviews}</span>\` : ''}
                </div>
                <span class="mini-pill">T\${m.templateId} · \${expiresIn}d</span>
              </div>
              <div class="thumb-title">
                <div class="name">\${esc(m.business.businessName)}</div>
                <div class="meta">\${esc(m.business.tradeDisplay)} · \${esc(m.business.location)} · \${esc(m.business.rating)}★ (\${m.business.reviewCount})</div>
              </div>
            </div>
            <div class="site-body">
              <div class="site-metrics">
                <span><i class="fa-solid fa-phone"></i> <strong>\${esc(m.business.phone)}</strong></span>
                \${liveUrl ? \`<span style="color:#34d399"><i class="fa-solid fa-link"></i> Shareable HTTPS</span>\` : '<span>Local Draft</span>'}
              </div>
              <div class="site-actions">
                \${liveUrl
                  ? \`<button type="button" class="btn-sm primary" onclick="copyText('\${esc(liveUrl)}', this)"><i class="fa-regular fa-copy"></i> Copy Live Link</button>
                     <a class="btn-sm" href="\${esc(liveUrl)}" target="_blank" rel="noopener">Open Live &#8599;</a>\`
                  : \`<button type="button" class="btn-sm primary" onclick="publishSite('\${esc(m.slug)}', this)"><i class="fa-solid fa-cloud-arrow-up"></i> Publish Live</button>\`
                }
                <a class="btn-sm" href="\${esc(localUrl)}" target="_blank">Local</a>
                <button type="button" class="btn-sm \${m.templateId==='1'?'active':''}" onclick="switchTemplate('\${m.slug}','1')">T1</button>
                <button type="button" class="btn-sm \${m.templateId==='2'?'active':''}" onclick="switchTemplate('\${m.slug}','2')">T2</button>
                <button type="button" class="btn-sm \${m.templateId==='3'?'active':''}" onclick="switchTemplate('\${m.slug}','3')">T3</button>
                \${gPhotos > 0 ? \`<button type="button" class="btn-sm" onclick="togglePhotos('\${m.slug}', \${!usingGbp})">\${usingGbp ? 'Stock' : 'GBP'}</button>\` : ''}
                \${(liveUrl && (needsRepublish || m.publishState !== 'live')) ? \`<button type="button" class="btn-sm" onclick="publishSite('\${esc(m.slug)}', this)"><i class="fa-solid fa-rotate"></i> Push Update</button>\` : ''}
                <button type="button" class="btn-sm danger" onclick="removeMockup('\${m.slug}')" title="Delete"><i class="fa-regular fa-trash-can"></i></button>
              </div>
            </div>
          </div>
        \`;
      }).join('');
    }

    async function copyText(text, btn) {
      await navigator.clipboard.writeText(text);
      const old = btn.innerHTML;
      btn.innerHTML = '<i class="fa-solid fa-check"></i> Copied';
      setTimeout(() => btn.innerHTML = old, 1400);
    }

    async function switchTemplate(slug, tpl) {
      await fetch('/api/mockups/' + encodeURIComponent(slug) + '/template', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ template: tpl })
      });
      loadList();
    }

    async function togglePhotos(slug, useGooglePhotos) {
      await fetch('/api/mockups/' + encodeURIComponent(slug) + '/photos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ useGooglePhotos })
      });
      loadList();
    }

    async function publishSite(slug, btn) {
      const old = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Publishing...';
      try {
        const res = await fetch('/api/publish/' + encodeURIComponent(slug), { method: 'POST' });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || 'Publish failed');
        if (data.publishedUrl) {
          try { await navigator.clipboard.writeText(data.publishedUrl); } catch {}
        }
        loadList();
      } catch (err) {
        alert('Publish error: ' + err.message);
        btn.innerHTML = old;
        btn.disabled = false;
      }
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
      payload.autoPublish = document.getElementById('autoPublish').checked;

      if (!payload.placeId && !payload.googleUrl?.trim() && !payload.companyName?.trim()) {
        status.className = 'status err';
        status.textContent = 'Paste a Google Business / Maps link or type Business Name + City above.';
        return;
      }

      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Pulling Google Profile...';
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
                  <div class="cand-meta">\${esc(c.address || 'Address unavailable')} &middot; <strong>\${esc(c.phone || 'No phone')}</strong> &middot; \${c.rating ? c.rating + '★' : 'No rating'} (\${c.reviewCount || 0} reviews, \${c.photoCount || 0} photos)</div>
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

        status.className = 'status ok';
        const src = data.enrichmentSource || {};
        if (data.publishedUrl && data.publishResult?.git?.pushed) {
          status.innerHTML = 'LIVE ON HTTPS! <a href="' + esc(data.publishedUrl) + '" target="_blank" rel="noopener">' + esc(data.publishedUrl) + ' &#8599;</a> &middot; <button type="button" class="btn-sm primary" style="margin-left:6px" onclick="copyText(\'' + esc(data.publishedUrl) + '\', this)">Copy Live Link</button> <span style="opacity:.8">(GitHub Pages updates in ~20s)</span>';
        } else {
          status.innerHTML = 'Website built! <a href="/m/' + encodeURIComponent(data.slug) + '" target="_blank">Open Local Preview &#8599;</a> &middot; Template ' + data.templateId + ' &middot; ' + (src.googlePhotoCount || 0) + ' Google photos &middot; ' + (src.googleReviewCount || 0) + ' live reviews';
        }
        form.googleUrl.value = '';
        form.companyName.value = '';
        document.getElementById('narrow-city').value = '';
        loadList();
      } catch (err) {
        status.className = 'status err';
        status.textContent = err.message;
      } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-bolt"></i> Build Website';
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
