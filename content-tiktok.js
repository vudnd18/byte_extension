// TikTok Ads content script
// This script runs on the TikTok Ads domain as specified in manifest.json

console.log("Byte Extension: TikTok Ads content script loaded");

// Function to extract TikTok Ads cookies
function extractTikTokCookies() {
  try {
    console.log("Byte Extension: Attempting to extract TikTok Ads cookies");

    // Send cookies to background script
    chrome.runtime.sendMessage({
      action: "tiktokCookies",
      cookies: document.cookie,
    });
  } catch (error) {
    console.error("Byte Extension: Error extracting TikTok cookies", error);
  }
}

// Run on page load
extractTikTokCookies();

// Listen for messages from the extension
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "getCookies") {
    extractTikTokCookies();
    sendResponse({ success: true });
  }
  return true;
});
