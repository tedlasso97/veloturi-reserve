# VELOTURI — Reserve Allocation

A single-page, pre-launch reservation landing page. Hero video, animated
reserve flow, native bottom-sheet form on mobile, bone-white confirmation,
and a live-reservation social-proof toast. The form submits directly to
Klaviyo (client-side, no backend).

## Files

```
index.html              The page
reserve.css             Styles
reserve.js              Interactions + Klaviyo submit
assets/
  hero-video.mp4        Hero background video (poster fallback below)
  frame-spotlit.png     Hero poster / reduced-motion fallback
  wordmark.png          VELOTURI wordmark
vercel.json             Long-cache headers for /assets
```

It's a static site — no build step, no dependencies.

---

## 1) Deploy with GitHub + Vercel

**Create the repo**
1. Make a new GitHub repo (e.g. `veloturi-reserve`).
2. Put the contents of this folder at the **repo root** (so `index.html` is at
   the top level), commit, and push.

**Import to Vercel**
1. vercel.com → **Add New… → Project** → import the GitHub repo.
2. Framework preset: **Other**. Build command: **none**. Output dir: **leave default** (root).
3. **Deploy.** You'll get a `*.vercel.app` URL in ~20s. Every push to `main`
   auto-deploys.

---

## 2) Custom domain

1. Buy a domain (Cloudflare, Namecheap, Porkbun, etc.).
2. Vercel → your project → **Settings → Domains** → add `veloturi.com` (and `www`).
3. Vercel shows the DNS records to add (either change nameservers to Vercel, or
   add the `A` / `CNAME` records it lists at your registrar). SSL is automatic.

---

## 3) Klaviyo

The form is already wired to Klaviyo (client-side public key — safe to expose).
Config lives near the top of the submit handler in `reserve.js`:

```js
var KLAVIYO_COMPANY_ID = 'XTazBa';   // public API key / site ID
var KLAVIYO_LIST_ID    = 'XHyiQW';   // the reservations list
```

On submit it subscribes the person to the list and sets profile properties:
**Reservation Reference, Reserved Via, Car Make, Car Model** (plus first/last
name + email). Use these in your confirmation Flow, e.g.
`{{ person.Reservation Reference }}`.

### Branded sending domain (do this before launch)
So emails don't send from a personal/Yahoo address and actually reach inboxes:

1. **Business mailbox** — set up email on your domain (Google Workspace or
   Microsoft 365), e.g. `reservations@veloturi.com`.
2. **Authenticate the domain in Klaviyo** — Settings → **Email → Sending domains**
   → add your domain → Klaviyo gives you DNS records (DKIM/CNAMEs) to add at your
   registrar. Once verified, set your **From address** to your branded address.
3. Confirm the list's opt-in setting (single vs double) under
   Audience → Lists → your list → Settings.

---

## Notes
- The hero video streams progressively (the MP4 is faststart); if a host lacks
  HTTP range support, `reserve.js` falls back to fetching it as a Blob. Vercel
  supports range, so it streams normally.
- Respects `prefers-reduced-motion` (poster still instead of video).
- Honeypot + inline validation guard against bot spam.
