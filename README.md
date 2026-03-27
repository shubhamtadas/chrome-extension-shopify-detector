# Shopify Detector Chrome Extension

A Chrome extension that automatically detects whether any website you visit is built with Shopify — displaying a clean header banner when detected, and updating the toolbar icon to reflect the result.

---

## Features

- **Auto-detection** on every page load — no clicks needed
- **Header banner** injected at the top of Shopify sites
- **Toolbar icon** changes (green = Shopify, grey = not Shopify)
- **Popup panel** shows individual detection signals with pass/fail indicators
- **5 detection signals**: `window.Shopify`, meta generator tag, CDN assets, global vars, `.myshopify.com` domain
- **Dismissable banner** — click × to remove it

---

## Installation (Developer Mode)

1. **Download / unzip** the extension folder to your computer.

2. Open Chrome and go to:
   ```
   chrome://extensions
   ```

3. Enable **Developer mode** (toggle in the top-right corner).

4. Click **"Load unpacked"**.

5. Select the `shopify-detector` folder.

6. The extension is now installed! You'll see the 🔍 icon appear in your Chrome toolbar.

---

## How to Use

1. Navigate to any website.
2. If the site is built with Shopify, a **dark banner** will appear at the top of the page saying **"Built with Shopify"**.
3. Click the **extension icon** in the toolbar to open the popup and see which detection signals triggered.
4. The icon turns **green** on Shopify stores and stays **grey** on non-Shopify sites.

---

## Test It On

These are confirmed Shopify stores:
- https://plumgoodness.com/
- https://www.westside.com/

---

## Detection Logic

The extension uses 5 independent signals (any one is sufficient):

| Signal | Description |
|---|---|
| `window.Shopify` | Shopify's main JS object, always present |
| Meta generator | `<meta name="generator" content="Shopify">` tag |
| CDN assets | Scripts/styles loaded from `cdn.shopify.com` |
| Global vars | `ShopifyAnalytics`, `ShopifyBuy`, or `__st` objects |
| Domain | Hostname ends in `.myshopify.com` |

---

## File Structure

```
shopify-detector/
├── manifest.json       # Extension config (Manifest V3)
├── content.js          # Auto-runs on pages, injects banner
├── background.js       # Service worker, manages icon switching
├── popup.html          # Toolbar popup UI
├── popup.js            # Popup detection logic
├── README.md           # This file
└── icons/
    ├── icon-default-*.png   # Grey icon (not Shopify)
    └── icon-shopify-*.png   # Green icon (Shopify detected)
```

---

## Branding

Built by **StoreScope** — a lightweight, privacy-respecting store intelligence tool. No data is collected or sent externally.
