// 1. Set Bootstrap 5.3 / Odoo 19 dark theme attribute before first paint
document.documentElement.setAttribute("data-bs-theme", "dark");

const LINK_ID = "odoo-19-dark-mode-sheet";

function ensureDarkStylesheetLast() {
  if (document.documentElement.getAttribute("data-bs-theme") !== "dark") {
    document.documentElement.setAttribute("data-bs-theme", "dark");
  }

  const head = document.head || document.documentElement;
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
    // Keep our stylesheet last in <head> so it always beats Odoo's asset bundle
    head.appendChild(link);
  }
}

ensureDarkStylesheetLast();

const observer = new MutationObserver(() => {
  ensureDarkStylesheetLast();
});

observer.observe(document.documentElement, {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ["data-bs-theme"]
});