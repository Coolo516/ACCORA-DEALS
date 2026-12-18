# ACCORA Deals website

This is a one-page website where visitors can:
- click any deal to go **straight to the cheapest store** (Steam deals open the Steam store page directly; other stores open through a link that forwards instantly to that store's product page). The **Compare** button shows every store's price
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

## Files
```
index.html   the whole site (HTML, CSS and JavaScript)
logo.png     your ACCORA logo
favicon.png  the browser tab icon
```
To change colors, edit the `--brand`, `--bg` and other variables at the top of `index.html`.
