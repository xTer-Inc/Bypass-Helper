/* ==========================================================
 *  utils.js — Hàm tiện ích dùng chung
 * ========================================================== */

var BH_UTILS = {
  log(...args) {
    console.log("%c[BypassHelper]", "color:#7c5cff;font-weight:bold", ...args);
  },
  warn(...args) {
    console.warn("[BypassHelper]", ...args);
  },
  sleep(ms) {
    return new Promise(r => setTimeout(r, ms));
  },
  isVisible(el) {
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    const style = window.getComputedStyle(el);
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      style.visibility !== "hidden" &&
      style.display !== "none" &&
      style.opacity !== "0"
    );
  },
  text(el) {
    return (el && (el.innerText || el.textContent) || "").trim();
  },
  safeQueryAll(sel, root = document) {
    try { return Array.from(root.querySelectorAll(sel)); }
    catch { return []; }
  },
  debounce(fn, wait = 300) {
    let t;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), wait);
    };
  },
  findTextContains(words, tagList = "button,a,div,span") {
    const tagSelector = tagList.split(",").map(t => t.trim()).join(",");
    const all = BH_UTILS.safeQueryAll(tagSelector);
    for (const el of all) {
      const t = BH_UTILS.text(el).toLowerCase();
      if (!t) continue;
      if (words.some(w => t === w.toLowerCase() || t.includes(w.toLowerCase()))) {
        if (BH_UTILS.isVisible(el)) return el;
      }
    }
    return null;
  },
  getDestinationUrl() {
    // 1) Query params
    const params = new URLSearchParams(location.search);
    const candidates = ["url", "u", "target", "to", "dest", "destination", "r", "redirect", "link", "next", "go"];
    for (const c of candidates) {
      const v = params.get(c);
      if (v && /^https?:\/\//i.test(v)) {
        try { return decodeURIComponent(v); } catch { return v; }
      }
    }
    // 2) Hidden inputs / meta
    const inputs = document.querySelectorAll('input[type="hidden"]');
    for (const inp of inputs) {
      const v = inp.value;
      if (v && /^https?:\/\//i.test(v)) return v;
    }
    const meta = document.querySelector('meta[http-equiv="refresh"]');
    if (meta) {
      const m = meta.content.match(/url=(.+)$/i);
      if (m) return m[1].trim();
    }
    // 3) Buttons / links có data-url
    const linkEl = document.querySelector('[data-url],[data-href],[data-target]');
    if (linkEl) {
      const v = linkEl.getAttribute("data-url") || linkEl.getAttribute("data-href") || linkEl.getAttribute("data-target");
      if (v && /^https?:\/\//i.test(v)) return v;
    }
    return null;
  }
};
