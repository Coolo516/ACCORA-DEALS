# ACCORA Deals website

This is a one-page website where visitors can:
- click any deal to go **straight to the cheapest store** (Steam deals open the Steam store page directly; other stores open through a link that forwards instantly to that store's product page). The **Compare** button shows every store's price, and the **☆** button adds the game to the watchlist
- **search** any PC game and compare its price across 20+ stores, with buy links and its lowest price ever
- browse **hot deals**, filtered by store, max price, sort order or AAA only, with a "Load more" button
- see **free games** they can keep
- keep a **watchlist** saved in their browser, which shows what dropped since they saved each game
- join your **Discord** to get `/track` price alerts from ACCORA Manager

Prices load live from the free CheapShark API (no key needed). All prices are in USD.

## 1. Add your Discord invite
Open `index.html`, scroll to the `<script>` near the bottom, and change this line:
```js
const DISCORD_URL = "https://discord.gg/your-invite";
```

## 2. Put it online (free)
The site needs to be hosted online to load prices. Opening it by double-clicking the file may block the price data.

- **Netlify (easiest):** go to https://app.netlify.com/drop and drag this whole folder onto the page. You'll get a link in seconds.
- **GitHub Pages:** create a repository, upload these files, then go to Settings → Pages → Deploy from branch → `main`.
- **Cloudflare Pages / Vercel:** upload the folder as a static site.

To test on your own computer first, run `python -m http.server` in this folder and open http://localhost:8000.

## Visitor counter (bottom left)
Shows **new users** and **returning users**. It stays hidden until you connect a database:

1. In Vercel, open your project → **Storage** → **Create Database** (or **Browse Marketplace**) → **Upstash Redis** → pick the **free** plan → **Connect** it to this project. This adds the database keys to your project automatically.
2. Optional but recommended: go to **Settings → Environment Variables** and add `VISITOR_SALT` with any long random text, like a password. Set it once and never change it, or everyone will count as new again.
3. **Redeploy** (Deployments → ⋯ → Redeploy).

How it counts:
- A visitor is **new** the first time their IP visits.
- They count as **returning** when they come back **30+ minutes** after their last visit, so refreshing the page doesn't inflate the number.
- IPs are never stored. Each one is turned into a scrambled one-way code (a salted SHA-256 hash), which is enough to recognize a repeat visitor but can't be turned back into the IP. Visitors not seen for about 13 months are forgotten automatically.
- To see or reset the numbers: in Vercel, open **Storage → your Upstash database → Data Browser**. The totals are the keys `stats:new` and `stats:returning`. Delete them to reset.

Note: people on the same Wi-Fi or mobile network can share an IP, so treat the numbers as close estimates.

## Files
```
index.html   the whole site (HTML, CSS and JavaScript)
api/visit.js visitor counter (needs the free Upstash Redis database)
logo.png     your ACCORA logo
favicon.png  the browser tab icon
```
To change colors, edit the `--brand`, `--bg` and other variables at the top of `index.html`.
