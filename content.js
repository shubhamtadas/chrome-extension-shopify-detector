/**
 * Shopify Detector - Content Script
 * Runs on every page load to detect Shopify and inject the banner.
 */

(function () {
  "use strict";

  const BANNER_ID = "shopify-detector-banner";

  /**
   * Detects if the current page is built with Shopify using multiple signals.
   */
  function isShopify() {
    // Signal 1: window.Shopify object (most reliable)
    if (typeof window.Shopify !== "undefined") return true;

    // Signal 2: Meta tag generator
    const metaGenerator = document.querySelector('meta[name="generator"]');
    if (metaGenerator && /shopify/i.test(metaGenerator.content)) return true;

    // Signal 3: Shopify CDN links in stylesheets or scripts
    const allLinks = [
      ...document.querySelectorAll('link[href], script[src]'),
    ];
    for (const el of allLinks) {
      const url = el.href || el.src || "";
      if (/cdn\.shopify\.com/i.test(url)) return true;
    }

    // Signal 4: Shopify-specific global vars
    if (
      typeof window.ShopifyAnalytics !== "undefined" ||
      typeof window.ShopifyBuy !== "undefined" ||
      typeof window.__st !== "undefined"
    )
      return true;

    // Signal 5: myshopify.com domain
    if (/\.myshopify\.com$/.test(window.location.hostname)) return true;

    return false;
  }

  /**
   * Injects the "Built with Shopify" banner at the top of the page.
   */
  function injectBanner() {
    if (document.getElementById(BANNER_ID)) return; // already injected

    const banner = document.createElement("div");
    banner.id = BANNER_ID;
    banner.innerHTML = `
      <div class="sdb-inner">
        <div class="sdb-left">
          <svg class="sdb-icon" viewBox="0 0 109.5 124.5" xmlns="http://www.w3.org/2000/svg">
            <path d="M74.7,14.8c0,0-1.4,0.4-3.7,1.1c-0.4-1.3-1-2.8-1.8-4.4c-2.6-5-6.5-7.7-11.1-7.7c0,0,0,0,0,0
              c-0.3,0-0.6,0-1,0.1c-0.1-0.2-0.3-0.3-0.4-0.5C54.8,1.2,52.5,0,49.7,0.1c-5.3,0.2-10.6,4-14.9,10.8
              c-3.1,4.9-5.4,11-6.1,15.8c-6.2,1.9-10.6,3.3-10.7,3.3C15.1,31.5,15,31.6,15,33c-0.1,1-4.5,34.8-8.3,64.2L74.1,110
              L109.5,103C109.5,103,74.7,15.3,74.7,14.8z M63.3,18.2c-2.9,0.9-6.1,1.9-9.4,2.9c0.9-3.5,2.7-7,4.8-9.3
              C59.6,10.8,61.8,9.4,63.3,18.2z M58.1,3.9c0.9,0,1.7,0.2,2.4,0.7c-1.5,0.8-3,2-4.3,3.5c-3.5,3.8-6.2,9.7-7.1,15.3
              c-2.7,0.8-5.3,1.6-7.8,2.4C43.4,17.2,50.4,4.1,58.1,3.9z M49.1,56.9c0.3,5.2,14.1,6.4,14.9,18.7c0.6,9.7-5.1,16.3-13.4,16.8
              c-10,0.6-15.5-5.3-15.5-5.3l2.1-9c0,0,5.5,4.2,9.9,3.9c2.9-0.2,3.9-2.5,3.8-4.2c-0.4-6.8-11.6-6.4-12.4-17.6
              C37.8,50.3,43.5,39.8,57.9,39c5.5-0.3,8.3,1,8.3,1L63,49.8c0,0-3.6-1.7-8-1.4C48.4,48.7,49,54.8,49.1,56.9z M67.5,17.5
              c-1.2-8.1-6.6-12-10.5-12.2c1.5-1,3.2-1.5,5-1.5C65,3.8,68.1,7.4,67.5,17.5z" fill="#96BF48"/>
          </svg>
          <span class="sdb-label">Built with <strong>Shopify</strong></span>
        </div>
        <div class="sdb-right">
          <span class="sdb-badge">Detected</span>
          <button class="sdb-close" aria-label="Dismiss banner">×</button>
        </div>
      </div>
    `;

    // Inject styles
    const style = document.createElement("style");
    style.textContent = `
      #shopify-detector-banner {
        all: initial;
        display: block !important;
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        right: 0 !important;
        z-index: 2147483647 !important;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important;
      }
      #shopify-detector-banner .sdb-inner {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        background: linear-gradient(90deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%) !important;
        color: #fff !important;
        padding: 10px 20px !important;
        box-shadow: 0 2px 16px rgba(0,0,0,0.4) !important;
        border-bottom: 2px solid #96BF48 !important;
        min-height: 48px !important;
        box-sizing: border-box !important;
        gap: 12px !important;
      }
      #shopify-detector-banner .sdb-left {
        display: flex !important;
        align-items: center !important;
        gap: 10px !important;
      }
      #shopify-detector-banner .sdb-icon {
        width: 22px !important;
        height: 22px !important;
        flex-shrink: 0 !important;
        filter: drop-shadow(0 0 6px #96BF4880) !important;
      }
      #shopify-detector-banner .sdb-label {
        font-size: 14px !important;
        color: #e2e8f0 !important;
        letter-spacing: 0.3px !important;
        line-height: 1 !important;
      }
      #shopify-detector-banner .sdb-label strong {
        color: #96BF48 !important;
        font-weight: 700 !important;
      }
      #shopify-detector-banner .sdb-right {
        display: flex !important;
        align-items: center !important;
        gap: 12px !important;
      }
      #shopify-detector-banner .sdb-badge {
        font-size: 11px !important;
        font-weight: 600 !important;
        letter-spacing: 1px !important;
        text-transform: uppercase !important;
        color: #96BF48 !important;
        border: 1px solid #96BF4860 !important;
        border-radius: 20px !important;
        padding: 3px 10px !important;
        background: #96BF4815 !important;
      }
      #shopify-detector-banner .sdb-close {
        all: unset !important;
        cursor: pointer !important;
        color: #94a3b8 !important;
        font-size: 20px !important;
        line-height: 1 !important;
        width: 26px !important;
        height: 26px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        border-radius: 50% !important;
        transition: background 0.2s, color 0.2s !important;
      }
      #shopify-detector-banner .sdb-close:hover {
        background: #ffffff18 !important;
        color: #fff !important;
      }
    `;

    document.documentElement.prepend(style);
    document.documentElement.prepend(banner);

    // Close button handler
    banner.querySelector(".sdb-close").addEventListener("click", () => {
      banner.remove();
      style.remove();
    });
  }

  /**
   * Main detection flow
   */
  function run() {
    const shopify = isShopify();

    // Notify background script to update icon
    chrome.runtime.sendMessage({ type: "SHOPIFY_DETECTED", isShopify: shopify });

    if (shopify) {
      injectBanner();
    }
  }

  // Run on load
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
})();
