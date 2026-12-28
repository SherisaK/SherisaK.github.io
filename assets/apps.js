// Small helpers shared by the three demo apps.

// Make an element. Text is always added as text, never as HTML,
// so nothing a visitor types can run as code.
function h(tag, props, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else if (key === 'class') el.className = value;
    else if (value === true) el.setAttribute(key, '');
    else if (value !== false && value != null) el.setAttribute(key, value);
  }
  for (const child of children.flat()) {
    if (child != null && child !== false) el.append(child);
  }
  return el;
}

const $ = (id) => document.getElementById(id);

// Save and load data in this browser only. If storage is blocked,
// the app still works until the page is closed.
const store = {
  load(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback(); }
    catch { return fallback(); }
  },
  save(key, data) {
    try { localStorage.setItem(key, JSON.stringify(data)); } catch {}
  }
};

const day = (time) => new Date(time).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const daysAgo = (n) => Date.now() - n * 86400000;
