const LINK_ID = "odoo-19-dark-mode-sheet";
let isEnabled = true;

function applyThemeState() {
  const html = document.documentElement;
  const head = document.head || html;

  if (!isEnabled) {
    if (html.getAttribute("data-bs-theme") === "dark") {
      html.removeAttribute("data-bs-theme");
    }
    const existing = document.getElementById(LINK_ID);
    if (existing) existing.remove();
    return;
  }

  // Keep Bootstrap 5.3 / Odoo 19 dark token active
  if (html.getAttribute("data-bs-theme") !== "dark") {
    html.setAttribute("data-bs-theme", "dark");
  }

  if (!head) return;

  let link = document.getElementById(LINK_ID);
  if (!link) {
    link = document.createElement("link");
    link.id = LINK_ID;
    link.rel = "stylesheet";
    link.type = "text/css";
    link.href = chrome.runtime.getURL("dark.css");
    head.appendChild(link);
  } else if (head.lastElementChild !== link) {
    // Keep our stylesheet last in <head> so it overrides Odoo's asset bundle
    head.appendChild(link);
  }
}

// 1. Apply optimistically at document_start to prevent white flashes
applyThemeState();

// 2. Sync with stored settings and react live when user toggles Enabled or removes URL
chrome.storage.sync.get(["enabled", "urls"], ({ enabled = true, urls = [] }) => {
  const currentOriginPattern = `${window.location.protocol}//${window.location.host}/*`;
  isEnabled = Boolean(enabled) && urls.includes(currentOriginPattern);
  applyThemeState();
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "sync") return;
  chrome.storage.sync.get(["enabled", "urls"], ({ enabled = true, urls = [] }) => {
    const currentOriginPattern = `${window.location.protocol}//${window.location.host}/*`;
    isEnabled = Boolean(enabled) && urls.includes(currentOriginPattern);
    applyThemeState();
  });
});

// 3. Lightweight observers (no subtree overhead)
const attrObserver = new MutationObserver(() => {
  if (isEnabled && document.documentElement.getAttribute("data-bs-theme") !== "dark") {
    document.documentElement.setAttribute("data-bs-theme", "dark");
  }
});
attrObserver.observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["data-bs-theme"]
});

const headObserver = new MutationObserver(() => {
  if (isEnabled) applyThemeState();
});

function attachHeadObserver() {
  if (document.head) {
    headObserver.observe(document.head, { childList: true });
    applyThemeState();
  } else {
    requestAnimationFrame(attachHeadObserver);
  }
}
attachHeadObserver();