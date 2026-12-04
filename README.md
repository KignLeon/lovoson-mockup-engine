# Lovoson Automated Mockup Engine (Phase 2)

Zero-dependency Node.js 24 engine that hosts your **Pro Contractor 5-page website template** (`Home`, `About`, `Services`, `Gallery`, `Contact`, interactive Review Gate modal, interactive Quote & Booking demos, real Google Reviews grid, live Google Business Profile photos, and live Google Maps embed) — built to run **24/7 live on the internet** with zero terminal usage.

Works in **2 modes simultaneously**:
1. **Automated Cold SMS Workflow (GoHighLevel):** When a prospect gets tagged `mockup:requested`, GHL fires `POST /api/generate` → the server pulls their Google Business Profile, builds their live preview URL at `/m/{slug}`, writes it back to GHL (`mockup_preview_url`), tags `mockup:ready`, moves the pipeline to `Mockup Sent`, and triggers GHL's SMS delivery automatically. Real human views & VSL clicks sync right back to GHL and Discord.
2. **Instant 1-Link Builder (`/admin`):** Open `https://preview.lovoson.com/admin` from your phone or browser, paste any Google Maps / Google Business link (or `Business Name, City`), click **Build Live Site**, and instantly copy the live HTTPS link or ready-to-send SMS.

---

## 1. Deploy Live 24/7 (Zero Terminal After Setup)

### Option A: Railway (Recommended — Always On, ~2 Minutes)
1. Go to [railway.com](https://railway.com) → **New Project → Deploy from GitHub Repo** → select `KignLeon/lovoson-mockup-engine`.
2. Railway auto-detects `Dockerfile` and builds a tiny Node 24 container.
3. Click the service → **Volumes → Add Volume** → Mount Path: `/app/data` *(keeps all generated mockups saved permanently across deploys)*.
4. Click **Variables** and add:
   - `DATA_DIR` = `/app/data/mockups`
   - `ADMIN_PASSWORD` = `<your chosen dashboard password>`
   - `WEBHOOK_SECRET` = `<random 32-char secret for GHL>`
   - `GOOGLE_PLACES_API_KEY` = `<your Google Places API (New) key>`
   - `GHL_SUBACCOUNT_TOKEN` = `<your Lovoson Media PIT token>`
   - Optional: `DISCORD_WEBHOOK_URL`, `GEMINI_API_KEY`
5. Click **Settings → Networking → Generate Domain** (or add custom domain `preview.lovoson.com` with a `CNAME` record in your DNS pointing `preview` to Railway's target, then set `PUBLIC_BASE_URL=https://preview.lovoson.com`).

### Option B: Render (Blueprint Ready)
1. Go to [dashboard.render.com](https://dashboard.render.com) → **New → Blueprint** → connect `KignLeon/lovoson-mockup-engine` (reads `render.yaml` with persistent `/app/data` disk).
2. Enter the prompted environment variables (`GOOGLE_PLACES_API_KEY`, `GHL_SUBACCOUNT_TOKEN`, `ADMIN_PASSWORD`, `WEBHOOK_SECRET`, optional `PUBLIC_BASE_URL`, `DISCORD_WEBHOOK_URL`, `GEMINI_API_KEY`).

---

## 2. Connect GoHighLevel (2 Workflows)

All custom fields, tags, and pipeline stages live in `Lovoson Media` (`TuUMZBWiXH0aQHhYXEEu`).

### Workflow 3: `Mockup Generator Trigger`
1. **Trigger:** `Contact Tag` → **Tag Added:** `mockup:requested`
2. **Action 1 — Update Contact Field:** `Mockup Status` (`contact.mockup_status`) → `Generating`
3. **Action 2 — Custom Webhook (`POST`):**
   - **URL:** `https://preview.lovoson.com/api/generate` *(or your Railway/Render domain)*
   - **Method:** `POST`
   - **Headers:**
     - `Content-Type`: `application/json`
     - `x-webhook-secret`: `<same WEBHOOK_SECRET set in Railway/Render>`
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
       "email": "{{contact.email}}"
     }
     ```
4. **What happens automatically on success:**
   - Pulls their Google Business Profile (real photos, verified 5-star reviews, hours, phone, address, Place ID).
   - Builds their live Pro Contractor site at `https://<domain>/m/{slug}` and validates zero broken tokens.
   - Writes `contact.mockup_preview_url`, sets `contact.mockup_status = Delivered`, saves `contact.google_place_id`, moves `SMS Pipeline` to **Mockup Sent**, adds tag **`mockup:ready`**, and pings Discord.

### Workflow 4: `Mockup & VSL Auto-Delivery`
1. **Trigger:** `Contact Tag` → **Tag Added:** `mockup:ready`
2. **Action 1 — Wait:** `1 minute`
3. **Action 2 — Send SMS:**
   > `Just finished putting this together for {{contact.company_name}}, take a look on your phone when you have 30 seconds: {{contact.mockup_preview_url}}`
4. **Action 3 — Wait:** `4 hours` *(or `Wait for Event` → Tag Added `mockup:viewed` with 4h timeout)*
5. **Action 4 — If/Else (`Has tag mockup:viewed`):**
   - **YES Branch:** Wait `10 minutes` → Send SMS:
     > `Saw you checked out the preview for {{contact.company_name}}. Want me to send the 2 minute breakdown on how the $297/mo system works, or grab it straight from your phone?`
   - **NO Branch:** Wait `20 hours` → Send SMS:
     > `Hey just bumping that custom site preview I made for {{contact.company_name}} in case it got buried yesterday: {{contact.mockup_preview_url}}`

---

## 3. View & VSL Tracking
- Every `/m/{slug}` page injects a lightweight real-browser view beacon (`1500ms` delay, ignoring SMS preview crawlers like iMessage/WhatsApp/Facebook).
- On the **first real human view**, `POST /api/track/view` updates `contact.mockup_status = Viewed`, adds tag `mockup:viewed`, moves `SMS Pipeline` to **`Viewed Mockup / VSL`**, and sends a **HOT LEAD VIEWED MOCKUP** alert to Discord.
- Clicking **Watch 2 Min Walkthrough** or **Claim Site ($0 Setup)** on the bottom preview pill fires `POST /api/track/vsl`, updating `contact.vsl_engagement` (`Clicked` / `Watched 50%+`) and adding tag `vsl:clicked`.

---

## 4. Editing the Website Template (Optional)
The editable React + Tailwind source for the Pro Contractor template lives in `template-src/`. To customize layout/copy and recompile the static bundle:
```bash
npm run build:template
npm test
```
