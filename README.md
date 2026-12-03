# Lovoson Automated Mockup Engine (Phase 2)

Zero-dependency Node.js 24 engine that takes any contractor lead from **GoHighLevel (`Lovoson Media`)**, enriches their details, hydrates your 3 real **Lovoson HCW Website Templates** (`template-1`, `template-2`, `template-3`) from a strict JSON schema, validates zero broken tokens, hosts live 14-day preview URLs at `/m/{slug}`, and tracks real human views + VSL clicks right back into GoHighLevel and Discord.

---

## 1. Run Locally in 10 Seconds

No `npm install` required (uses native Node 24 HTTP, `fetch`, and filesystem modules):

```bash
cd "/Users/onnleon/Downloads/Assets/GHL Admin/mockup-engine"
cp .env.example .env
node server.js
```

Open the local dashboard:
- **Admin Dashboard:** `http://127.0.0.1:3847/admin`
- **Health Check:** `http://127.0.0.1:3847/health`

Run the automated end-to-end verification suite anytime:
```bash
node test-e2e.js
```

---

## 2. Google Business Profile Import (Link → Details + Live Photos + Real Reviews)

Add your `GOOGLE_PLACES_API_KEY` to `.env` (Google Cloud gives **$200/month free credit** for Places API (New), which covers thousands of contractor mockups/month):

1. Go to [Google Cloud Console → APIs & Services](https://console.cloud.google.com/apis/library/places-backend.googleapis.com) and enable **Places API (New)**.
2. Create an API key restricted to **Places API (New)** and paste it into `.env` as `GOOGLE_PLACES_API_KEY=...`.
3. Paste any Google Business / Maps URL into `/admin` or send `googleUrl` / `placeId` to `POST /api/generate`:
   - `https://maps.app.goo.gl/...` (Google Maps **Share → Copy Link** — resolves automatically!)
   - `https://www.google.com/maps/place/...` (full Google Maps URL — parses Place ID, Business Name, and GPS coordinates directly!)
   - `https://g.co/kgs/...` or `?cid=...` or raw `ChIJ...` Place ID
   - `https://share.google/...`: Google's new `share.google` shortener serves a browser-only JS redirect screen (`enablejs`) to headless servers. If you also pass `companyName` (like GHL always does via `{{contact.company_name}}`), the engine seamlessly falls back to Places API Search and pulls their full profile, photos, and reviews automatically. In `/admin`, pasting a bare `share.google` link shows a 1-click **Open Link** helper so you can grab the expanded `google.com/maps/...` URL in 1 second.
4. **Live Google Profile Photos (ToS Compliant):**
   - Photos are NEVER downloaded or rehosted on disk. Instead, the rendered site serves `<img src="/api/photo/{slug}/{idx}?w=1600">`, which resolves Google's official `places.googleapis.com/v1/{name}/media?skipHttpRedirect=true` on demand (keeping your API key 100% private on the server!) and returns a `302` straight to Google's CDN.
   - Landscape photos (`width >= height`) are automatically prioritized for the Hero and About sections. You can also toggle any mockup between **Google Profile Photos** and **Curated Stock Photos** live inside `/admin`.

---

## 3. Included Templates & Automatic Trade Matching

| Template | Style | Best Default Trades |
|---|---|---|
| **Template 1** | Dark Luxury Aurora + Orange Glow + Inline Quote Form + Review Ticker | Roofing, HVAC, Concrete & Masonry, General Contractors |
| **Template 2** | Bold Neo-Brutalist Industrial (Flare Red / Volt Yellow / Panel Black) | Electrical, Junk Removal & Hauling |
| **Template 3** | Clean Light Glassmorphic White + Blue + Gallery + Google Map | Plumbing, Landscaping & Tree Care, Painting, Cleaning |

Pass `"template": "auto"` to auto-pick the strongest match by trade, or force `"1"`, `"2"`, or `"3"` anytime (you can also switch any generated mockup between T1 / T2 / T3 live inside `/admin`).

---

## 3. Deploy Live to `https://preview.lovoson.com`

### Option A: Railway (Fastest — ~2 Minutes)
1. Push `mockup-engine/` to a private GitHub repo (`.env` is already gitignored).
2. Create a new Railway service from that repo (auto-detects `Dockerfile`).
3. Add a **Persistent Volume** mounted at `/app/data` so generated mockups persist across deploys.
4. Set environment variables in Railway:
   - `PUBLIC_BASE_URL=https://preview.lovoson.com`
   - `WEBHOOK_SECRET=<generate a random 32-char string>`
   - `GHL_SUBACCOUNT_TOKEN=<your Lovoson Media PIT token>`
   - `GHL_LOCATION_ID=TuUMZBWiXH0aQHhYXEEu`
   - Optional: `GOOGLE_PLACES_API_KEY`, `GEMINI_API_KEY` (or `OPENAI_API_KEY`), `DISCORD_WEBHOOK_URL`
5. In your domain DNS (Cloudflare/Namecheap), add a `CNAME` record:
   - Host: `preview` → Target: your Railway custom domain.

### Option B: Render / Fly.io
- Both support the included `Dockerfile` directly. Mount persistent storage at `/app/data`, set the same env vars, and point `preview.lovoson.com` to it.

### Option C: Instant Live Demo from Your Mac (Cloudflare Quick Tunnel)
```bash
node server.js
# In a second terminal:
cloudflared tunnel --url http://127.0.0.1:3847
```

---

## 4. Connect GoHighLevel (2 Quick Workflows)

All custom fields, tags, and pipeline stages are **already provisioned** in your `Lovoson Media` sub-account (`TuUMZBWiXH0aQHhYXEEu`). Just build these 2 workflows in GHL Automations:

### Workflow 3: `Mockup Generator Trigger`
1. **Trigger:** `Contact Tag` → **Tag Added:** `mockup:requested`
   *(Your Conversation AI agent or manual button adds this tag whenever a prospect says "yeah send it" or "show me what it looks like".)*
2. **Action 1 — Update Contact Field:**
   - `Mockup Status` (`contact.mockup_status`) → `Generating`
3. **Action 2 — Custom Webhook (`POST`):**
   - **URL:** `https://preview.lovoson.com/api/generate`
   - **Method:** `POST`
   - **Headers:**
     - `Content-Type`: `application/json`
     - `x-webhook-secret`: `<same WEBHOOK_SECRET you set in .env>`
   - **Custom Payload (JSON):**
     ```json
     {
       "contactId": "{{contact.id}}",
       "googleUrl": "{{contact.google_profile_url}}",
       "placeId": "{{contact.google_place_id}}",
       "companyName": "{{contact.company_name}}",
       "phone": "{{contact.phone}}",
       "city": "{{contact.city}}",
       "state": "{{contact.state}}",
       "email": "{{contact.email}}",
       "template": "auto"
     }
     ```
4. **What the server automatically does on success:**
   - Enriches business info + real 5-star reviews (via Google Places API if configured; smart fallback otherwise).
   - Generates tailored trade copy (via Gemini/OpenAI if configured; crisp trade defaults otherwise).
   - Validates **zero broken tokens** before saving.
   - Writes `contact.mockup_preview_url`, sets `contact.mockup_status = Delivered`, saves `contact.google_place_id`, moves the opportunity in `SMS Pipeline` to **Mockup Sent**, adds tag **`mockup:ready`**, and pings Discord!

---

### Workflow 4: `Mockup & VSL Auto-Delivery`
1. **Trigger:** `Contact Tag` → **Tag Added:** `mockup:ready`
2. **Action 1 — Wait:** `1 minute` (looks natural, like you just finished checking it)
3. **Action 2 — Send SMS:**
   *(Zero hyphens, zero `{{contact.first_name}}` blanks, text-first close)*
   > `Just finished putting this together for {{contact.company_name}}, take a look on your phone when you have 30 seconds: {{contact.mockup_preview_url}}`
4. **Action 3 — Wait:** `4 hours` (or `Wait for Event` → Tag Added `mockup:viewed` with 4-hour timeout)
5. **Action 4 — If/Else (`Has tag mockup:viewed`):**
   - **YES Branch (They viewed it!):**
     - Wait `10 minutes`
     - Send SMS:
       > `Saw you checked out the preview for {{contact.company_name}}. Want me to send the 2 minute breakdown on how the $297/mo system works, or grab it straight from your phone?`
   - **NO Branch (Haven't opened yet):**
     - Wait `20 hours`
     - Send SMS:
       > `Hey just bumping that custom site preview I made for {{contact.company_name}} in case it got buried yesterday: {{contact.mockup_preview_url}}`

---

## 5. View & VSL Tracking Flow (Why This Beats GHL Trigger Links)

- GHL Trigger Links do not support dynamic per-contact URLs (`{{contact.mockup_preview_url}}`).
- Instead, every `/m/{slug}` page injects a lightweight real-browser view beacon that waits `1500ms` and ignores SMS link-preview crawlers (iMessage, Facebook, Slack, WhatsApp).
- On the **first real human view**, `POST /api/track/view`:
  1. Updates `contact.mockup_status` → `Viewed`
  2. Adds tag `mockup:viewed`
  3. Moves the opportunity in `SMS Pipeline` to **`Viewed Mockup / VSL`**
  4. Sends a real-time **HOT LEAD VIEWED MOCKUP** alert to Discord!
- Clicking **"Watch 2 Min Walkthrough"** on the subtle bottom preview pill opens `/vsl/{slug}`, firing `POST /api/track/vsl` to update `contact.vsl_engagement` and tag `vsl:clicked` before sending them straight to `https://www.lovoson.com/about/` or the \$297/mo Stripe checkout at `https://buy.stripe.com/14AfZhgkNc7VfO24vseQM0v` (`https://www.lovoson.com/enroll/` is sent right after payment for onboarding).

---

## 6. Security & Compliance Notes
- **Google Maps ToS §3.2.3 Compliant:** Never caches or rehosts Google Place Photos. Uses curated royalty-free Unsplash trade photography + real business facts/reviews.
- **No Hardcoded Secrets:** All API keys live strictly in `.env` (gitignored). Rotate any test tokens once deployed.
- **14-Day Auto-Expiry:** Previews automatically expire after 14 days and display a clean branded Lovoson Media landing card linking to your VSL and signup page.
