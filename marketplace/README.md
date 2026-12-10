# OPGrails marketplace API

The "Available for sale" listings on card pages: a Cloudflare Worker with a D1 database (listings), an R2 bucket
(photos) and a control panel at `/admin/`. The public site stays on GitHub Pages and calls this API from the browser
(`src/Market.tsx`). The plan is in the project doc "Plan: Available for sale listings on opgrails.com".

## How a listing moves
`unverified` (seller hasn't clicked the email link) → `pending` (in the review queue) → `live` (on the card page)
→ `sold`, `expired` (after `LISTING_DAYS`) or `removed`. A pending listing can also be `rejected`.
Photos of listings that aren't live are only served to admins. Every admin action goes in `admin_log`.

## Quote requests
"Get Quote" on a live listing opens a form (name, email, optional phone and offer, message, Turnstile). It posts to
`POST /api/inquiries`, which stores the request in `inquiries` and emails `ALERT_EMAIL` (reply goes straight to the
buyer) plus a copy to the buyer. They are handled in the control panel's "Quote requests" tab:
`new` → `replied` → `closed`, or `spam`. "Email the buyer" and "Inform seller" send from the panel through Resend
(reply-to info@opgrails.com) and are kept in `messages` under the request. Each one carries a private
"Reply here" link (`/reply?t=…`, valid 90 days, 10 replies): replies are saved as `direction = 'in'`, shown under the
request, emailed to info@opgrails.com, and put the request back to `new`. Buyer contact details are wiped after 6 months.

## Card requests ("Wanted")

A collector can ask for a card from the For sale tab ("Request this card"): condition, lowest grade, the most they'd pay, and a short public note. Like a listing, the request goes unverified → pending (email confirmed) → live (approved in the control panel's **Wanted** tab), and ends after `LISTING_DAYS`. Each email can have 3 open requests.

A seller who has the card clicks "I have one" (`POST /api/offers`). That is stored as an inquiry of kind `offer` and shows in **Quote requests**, with "Email the seller…" and "Inform buyer…" in place of the quote buttons. Reply links work the same way.

Migration 0004 rebuilds `inquiries` (and `messages`, which points at it) so an inquiry can belong to a listing or a request.

## Valid seller and chat

On a quote request or offer, **Mark as valid seller…** (Deal row) opens a private chat between the buyer and the seller (migration 0005: `chats`, `chat_messages`). Each side gets an email with its own secret link, `/chat?t=…`, so the chat knows who wrote what. The chat page shows the card, the seller's photo (`/chat/photo`), condition and prices, and polls `/chat/api` every 8 seconds; it also works without JavaScript.

- New messages are emailed to the other side and to info@, at most once every 30 minutes per chat.
- The control panel shows the chat under the request: write as OPGrails, copy either link, close or reopen it.
- A chat takes at most 200 messages a day. Chats quiet for 6 months are closed and their messages deleted.

## Run locally
```
cd marketplace
npm install
cp .dev.vars.example .dev.vars
npm run db:local
npm run dev                      # API and control panel on http://localhost:8787 (admin login is skipped on localhost)
```
Then from the repo root: `VITE_MARKET_API=http://localhost:8787 npm run dev` and open a card with `?market=1`.
Without `RESEND_API_KEY`, emails (with the confirm link) are printed in the `wrangler dev` console.

## Deploy
`.github/workflows/marketplace.yml` deploys on every push to `main` that touches `marketplace/`, or by hand
(Actions → Deploy marketplace API → Run workflow). The first run creates the database and photo bucket.

| Where | Name | What |
| --- | --- | --- |
| Repo secret | `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` | Lets the workflow deploy |
| Repo secret | `TURNSTILE_SECRET` | Turnstile widget secret (spam check). Without it every submission is refused |
| Repo secret | `IP_SALT` | Any long random text, used to hash IP addresses |
| Repo secret | `RESEND_API_KEY` | Sends the emails (confirmations, alerts to info@opgrails.com) |
| Repo variable | `ACCESS_TEAM_DOMAIN`, `ACCESS_AUD` | Cloudflare Access login for `/admin/`. Without them the control panel refuses everyone |
| Repo variable | `MARKET_API_URL` | The Worker's address, e.g. `https://market.opgrails.com`. The site shows the section only when set |
| Repo variable | `TURNSTILE_SITE_KEY` | Optional: overrides the Turnstile site key written in `src/Market.tsx` |
| Repo variable | `MARKET_OPEN` | `1` = everyone sees "List your copy". Otherwise only browsers that opened the site with `?market=1` |

The site reads the three site variables when it builds, so re-run "Deploy to GitHub Pages" after changing them.
