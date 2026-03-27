/**
 * Shopify Detector - Background Service Worker
 * Handles icon switching based on detection result.
 */

chrome.runtime.onMessage.addListener((message, sender) => {
  if (message.type !== "SHOPIFY_DETECTED") return;

  const tabId = sender.tab?.id;
  if (!tabId) return;

  const iconSet = message.isShopify
    ? {
        16: "icons/icon-shopify-16.png",
        32: "icons/icon-shopify-32.png",
        48: "icons/icon-shopify-48.png",
        128: "icons/icon-shopify-128.png",
      }
    : {
        16: "icons/icon-default-16.png",
        32: "icons/icon-default-32.png",
        48: "icons/icon-default-48.png",
        128: "icons/icon-default-128.png",
      };

  chrome.action.setIcon({ tabId, path: iconSet });
  chrome.action.setTitle({
    tabId,
    title: message.isShopify
      ? "✅ Shopify Detected on this page"
      : "🔍 Not a Shopify store",
  });
});
