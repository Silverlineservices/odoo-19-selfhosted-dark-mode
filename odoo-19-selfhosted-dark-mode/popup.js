const urlInput = document.getElementById("urlInput");
const addBtn = document.getElementById("addBtn");
const addCurrentBtn = document.getElementById("addCurrentBtn");
const urlList = document.getElementById("urlList");
const toggleEnabled = document.getElementById("toggleEnabled");
const hintEl = document.querySelector(".hint");

function setStatus(message, isError = false) {
  if (!hintEl) return;
  hintEl.textContent = message;
  hintEl.style.color = isError ? "#ff6b6b" : "#9aa0a6";
}

function normalizeToMatchPattern(raw) {
  let trimmed = raw.trim();
  if (!trimmed) return null;
  if (!/^https?:\/\//i.test(trimmed)) {
    trimmed = "https://" + trimmed;
  }
  try {
    const u = new URL(trimmed);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return `${u.protocol}//${u.host}/*`;
  } catch {
    return null;
  }
}

async function addPattern(rawUrl, tabIdToReload = null) {
  const pattern = normalizeToMatchPattern(rawUrl);
  if (!pattern) {
    setStatus("Enter a valid http/https URL (e.g., https://odoo.example.com)", true);
    return;
  }

  const granted = await chrome.permissions.request({ origins: [pattern] });
  if (!granted) {
    setStatus("Permission denied for " + pattern, true);
    return;
  }

  const { urls = [] } = await chrome.storage.sync.get("urls");
  if (!urls.includes(pattern)) {
    urls.push(pattern);
    await chrome.storage.sync.set({ urls });
  }

  urlInput.value = "";
  setStatus(`Added ${pattern}`);
  render();

  // Automatically reload the active Odoo tab so dark mode applies right away
  if (tabIdToReload) {
    chrome.tabs.reload(tabIdToReload);
  }
}

async function removePattern(pattern) {
  const { urls = [] } = await chrome.storage.sync.get("urls");
  const updated = urls.filter((u) => u !== pattern);
  await chrome.storage.sync.set({ urls: updated });
  try {
    await chrome.permissions.remove({ origins: [pattern] });
  } catch {
    // Ignore if already revoked
  }
  setStatus(`Removed ${pattern}`);
  render();
}

async function render() {
  const { enabled = true, urls = [] } = await chrome.storage.sync.get(["enabled", "urls"]);
  toggleEnabled.checked = enabled;
  urlList.innerHTML = "";

  urls.forEach((pattern) => {
    const li = document.createElement("li");
    li.textContent = pattern;
    const del = document.createElement("button");
    del.textContent = "×";
    del.className = "remove";
    del.title = "Remove URL";
    del.onclick = () => removePattern(pattern);
    li.appendChild(del);
    urlList.appendChild(li);
  });
}

addBtn.onclick = () => addPattern(urlInput.value);
urlInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addPattern(urlInput.value);
});

addCurrentBtn.onclick = async () => {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!tab?.url || !/^https?:\/\//i.test(tab.url)) {
    setStatus("Open your Odoo tab first, then click '+ Add Current Tab URL'.", true);
    return;
  }
  await addPattern(tab.url, tab.id);
};

toggleEnabled.onchange = () => {
  chrome.storage.sync.set({ enabled: toggleEnabled.checked });
  setStatus(toggleEnabled.checked ? "Dark mode enabled" : "Dark mode paused");
};

render();