/**
 * Shopify Store Detector - Background Service Worker
 * Listens for detection results and updates the toolbar icon accordingly.
 */

chrome.runtime.onMessage.addListener((message, sender) => {
  if (message.type !== "SHOPIFY_DETECTED") return;

  const tabId = sender.tab?.id;
  if (!tabId) return;

  if (message.detected) {
    // Switch to the "active" (green) Shopify icon
    chrome.action.setIcon({
      tabId,
      path: {
        16:  "icons/icon-shopify-16.png",
        32:  "icons/icon-shopify-32.png",
        48:  "icons/icon-shopify-48.png",
        128: "icons/icon-shopify-128.png",
      },
    });
    chrome.action.setTitle({ tabId, title: "✅ Shopify Store Detected!" });
    // Store result for the popup to read
    chrome.storage.session.set({ [`tab_${tabId}`]: true });
  } else {
    chrome.action.setIcon({
      tabId,
      path: {
        16:  "icons/icon-default-16.png",
        32:  "icons/icon-default-32.png",
        48:  "icons/icon-default-48.png",
        128: "icons/icon-default-128.png",
      },
    });
    chrome.action.setTitle({ tabId, title: "Shopify Store Detector" });
    chrome.storage.session.set({ [`tab_${tabId}`]: false });
  }
});
