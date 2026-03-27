/**
 * Shopify Store Detector - Content Script
 * Runs on every page load to detect Shopify and inject banner if found.
 */

(function () {
  "use strict";

  /**
   * Runs multiple heuristics to determine if the current page is a Shopify store.
   * @returns {boolean}
   */
  function isShopify() {
    // 1. Primary: Check for window.Shopify object
    if (typeof window.Shopify !== "undefined") return true;

    // 2. Check for Shopify-specific meta tags
    const metaGenerator = document.querySelector('meta[name="generator"]');
    if (metaGenerator && /shopify/i.test(metaGenerator.content)) return true;

    // 3. Check for Shopify CDN in script or link tags
    const allTags = [
      ...document.querySelectorAll('script[src], link[href]'),
    ];
    for (const tag of allTags) {
      const url = tag.src || tag.href || "";
      if (/cdn\.shopify\.com|shopifycdn\.com/i.test(url)) return true;
    }

    // 4. Check for Shopify-injected global in page source (via inline scripts)
    const inlineScripts = document.querySelectorAll("script:not([src])");
    for (const script of inlineScripts) {
      if (/shopify/i.test(script.textContent)) return true;
    }

    return false;
  }

  /**
   * Injects the "Built with Shopify" banner at the top of the page.
   */
  function injectBanner() {
    if (document.getElementById("__shopify-detector-banner__")) return;

    const banner = document.createElement("div");
    banner.id = "__shopify-detector-banner__";

    banner.innerHTML = `
      <div class="sdb-inner">
        <div class="sdb-brand">
          <svg class="sdb-bag-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
            <line x1="3" y1="6" x2="21" y2="6" stroke="currentColor" stroke-width="2"/>
            <path d="M16 10a4 4 0 01-8 0" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <span class="sdb-text">
            <span class="sdb-label">Built with</span>
            <strong class="sdb-shopify">Shopify</strong>
          </span>
        </div>
        <div class="sdb-badge">
          <span class="sdb-dot"></span>
          Detected
        </div>
        <button class="sdb-close" aria-label="Close banner" title="Dismiss">✕</button>
      </div>
    `;

    // Styles — injected as a <style> tag so they're scoped and don't conflict
    const style = document.createElement("style");
    style.id = "__shopify-detector-style__";
    style.textContent = `
      #__shopify-detector-banner__ {
        all: initial;
        display: block;
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        z-index: 2147483647;
        font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
        animation: sdb-slide-down 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;
      }

      @keyframes sdb-slide-down {
        from { transform: translateY(-100%); opacity: 0; }
        to   { transform: translateY(0);    opacity: 1; }
      }

      #__shopify-detector-banner__ .sdb-inner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 10px 20px;
        background: linear-gradient(90deg, #0a0a0a 0%, #1a1a2e 50%, #0a0a0a 100%);
        border-bottom: 2px solid #96bf48;
        box-shadow: 0 2px 20px rgba(150, 191, 72, 0.25);
      }

      #__shopify-detector-banner__ .sdb-brand {
        display: flex;
        align-items: center;
        gap: 10px;
        text-decoration: none;
      }

      #__shopify-detector-banner__ .sdb-bag-icon {
        width: 22px;
        height: 22px;
        color: #96bf48;
        flex-shrink: 0;
      }

      #__shopify-detector-banner__ .sdb-text {
        display: flex;
        align-items: baseline;
        gap: 5px;
      }

      #__shopify-detector-banner__ .sdb-label {
        font-size: 13px;
        color: #aaa;
        font-weight: 400;
        letter-spacing: 0.02em;
      }

      #__shopify-detector-banner__ .sdb-shopify {
        font-size: 14px;
        font-weight: 700;
        color: #96bf48;
        letter-spacing: 0.05em;
        text-transform: uppercase;
      }

      #__shopify-detector-banner__ .sdb-badge {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 11px;
        font-weight: 600;
        color: #96bf48;
        background: rgba(150, 191, 72, 0.1);
        border: 1px solid rgba(150, 191, 72, 0.3);
        border-radius: 20px;
        padding: 3px 10px;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }

      #__shopify-detector-banner__ .sdb-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #96bf48;
        animation: sdb-pulse 1.8s ease-in-out infinite;
      }

      @keyframes sdb-pulse {
        0%, 100% { opacity: 1; transform: scale(1); }
        50%       { opacity: 0.5; transform: scale(0.75); }
      }

      #__shopify-detector-banner__ .sdb-close {
        all: unset;
        cursor: pointer;
        color: #666;
        font-size: 14px;
        line-height: 1;
        padding: 4px 6px;
        border-radius: 4px;
        transition: color 0.2s, background 0.2s;
        flex-shrink: 0;
      }

      #__shopify-detector-banner__ .sdb-close:hover {
        color: #ccc;
        background: rgba(255,255,255,0.08);
      }

      /* Nudge page content down so banner doesn't overlap it */
      body.__sdb-offset__ {
        margin-top: 46px !important;
      }
    `;

    document.head.appendChild(style);
    document.body.insertBefore(banner, document.body.firstChild);
    document.body.classList.add("__sdb-offset__");

    // Close button dismisses the banner for this page visit
    banner.querySelector(".sdb-close").addEventListener("click", () => {
      banner.style.animation = "sdb-slide-down 0.25s cubic-bezier(0.4, 0, 1, 1) reverse both";
      setTimeout(() => {
        banner.remove();
        style.remove();
        document.body.classList.remove("__sdb-offset__");
      }, 250);
    });
  }

  /**
   * Notify the background service worker of the detection result
   * so it can update the toolbar icon.
   */
  function notifyBackground(detected) {
    chrome.runtime.sendMessage({ type: "SHOPIFY_DETECTED", detected });
  }

  // --- Main execution ---
  const detected = isShopify();

  if (detected) {
    // Wait for <body> to be available in case the script runs very early
    if (document.body) {
      injectBanner();
    } else {
      document.addEventListener("DOMContentLoaded", injectBanner);
    }
  }

  notifyBackground(detected);
})();
