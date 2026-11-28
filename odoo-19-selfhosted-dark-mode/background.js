const SCRIPT_ID = "odoo-dark-mode-assets";

async function syncContentScripts() {
  const { enabled = true, urls = [] } = await chrome.storage.sync.get(["enabled", "urls"]);

  try {
    await chrome.scripting.unregisterContentScripts({ ids: [SCRIPT_ID] });
  } catch (e) {
    // Not registered yet
  }

  if (!enabled || urls.length === 0) return;

  try {
    await chrome.scripting.registerContentScripts([
      {
        id: SCRIPT_ID,
        matches: urls,
        js: ["content.js"],
        runAt: "document_start",
        allFrames: false // Keeps PDF report iframes light
      }
    ]);
  } catch (err) {
    console.error("Failed to register Odoo 19 dark mode:", err);
  }
}

chrome.storage.onChanged.addListener(syncContentScripts);
chrome.runtime.onInstalled.addListener(syncContentScripts);
chrome.runtime.onStartup.addListener(syncContentScripts);