/**
 * Shopify Detector - Popup Script
 * Queries the active tab and runs detection signals to update UI.
 */

async function runDetection() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;

  document.getElementById("footerUrl").textContent =
    new URL(tab.url).hostname || tab.url;

  try {
    const [result] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const signals = {
          shopifyObj: typeof window.Shopify !== "undefined",
          metaTag: (() => {
            const m = document.querySelector('meta[name="generator"]');
            return m ? /shopify/i.test(m.content) : false;
          })(),
          cdnAssets: (() => {
            return [...document.querySelectorAll("link[href],script[src]")].some(
              (el) => /cdn\.shopify\.com/i.test(el.href || el.src || "")
            );
          })(),
          globalVars:
            typeof window.ShopifyAnalytics !== "undefined" ||
            typeof window.ShopifyBuy !== "undefined" ||
            typeof window.__st !== "undefined",
          myshopifyDomain: /\.myshopify\.com$/.test(window.location.hostname),
        };
        const isShopify = Object.values(signals).some(Boolean);
        return { isShopify, signals };
      },
    });

    const { isShopify, signals } = result.returnValue;
    renderResult(isShopify, signals);
  } catch {
    renderError();
  }
}

function renderResult(isShopify, signals) {
  const card = document.getElementById("resultCard");
  const emoji = document.getElementById("resultEmoji");
  const label = document.getElementById("resultLabel");
  const sub = document.getElementById("resultSub");
  const box = document.getElementById("signalsBox");

  if (isShopify) {
    card.className = "result-card shopify";
    emoji.textContent = "🛍️";
    label.textContent = "Built with Shopify";
    sub.textContent = "Shopify signals detected on this page";
  } else {
    card.className = "result-card not-shopify";
    emoji.textContent = "✗";
    label.textContent = "Not a Shopify Store";
    sub.textContent = "No Shopify signals found";
  }

  // Update individual signal dots
  const map = {
    "sig-shopify-obj": signals.shopifyObj,
    "sig-meta": signals.metaTag,
    "sig-cdn": signals.cdnAssets,
    "sig-globals": signals.globalVars,
    "sig-domain": signals.myshopifyDomain,
  };
  for (const [id, val] of Object.entries(map)) {
    const el = document.getElementById(id);
    el.className = "signal-dot " + (val ? "pass" : "fail");
  }

  box.style.display = "block";
}

function renderError() {
  const label = document.getElementById("resultLabel");
  const sub = document.getElementById("resultSub");
  label.textContent = "Cannot scan this page";
  sub.textContent = "Try a regular website (not a browser page)";
}

runDetection();
