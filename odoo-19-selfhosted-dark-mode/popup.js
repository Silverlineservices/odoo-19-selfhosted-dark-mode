const urlInput = document.getElementById("urlInput");
const addBtn = document.getElementById("addBtn");
const addCurrentBtn = document.getElementById("addCurrentBtn");
const urlList = document.getElementById("urlList");
const toggleEnabled = document.getElementById("toggleEnabled");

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

async function addPattern(rawUrl) {
  const pattern = normalizeToMatchPattern(rawUrl);
  if (!pattern) {
    alert("Please enter a valid http/https URL (e.g., https://odoo.example.com)");
    return;
  }

  // Request host permission for this specific domain
  const granted = await chrome.permissions.request({ origins: [pattern] });
  if (!granted) return;

  const { urls = [] } = await chrome.storage.sync.get("urls");
  if (!urls.includes(pattern)) {
    urls.push(pattern);
    await chrome.storage.sync.set({ urls });
  }
  urlInput.value = "";
  render();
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
    alert("Cannot add this page. Open your Odoo tab first, then click '+ Add Current Tab URL'.");
    return;
  }
  await addPattern(tab.url);
};

toggleEnabled.onchange = () => {
  chrome.storage.sync.set({ enabled: toggleEnabled.checked });
};

render();