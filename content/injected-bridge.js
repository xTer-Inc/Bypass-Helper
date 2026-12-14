/* ==========================================================
 *  injected-bridge.js — Tiêm injected.js vào MAIN world
 *  (để can thiệp sâu vào timer / visibility / AudioContext)
 * ========================================================== */

function BH_injectTimerBypass() {
  try {
    const s = document.createElement("script");
    s.src = chrome.runtime.getURL("content/injected.js");
    s.onload = () => s.remove();
    (document.head || document.documentElement).appendChild(s);
  } catch (e) {
    BH_UTILS.warn("Không thể inject timer bypass:", e);
  }
}

/* Lắng nghe log từ MAIN world */
window.addEventListener("message", (e) => {
  if (e.source !== window) return;
  if (e.data && e.data.__bh && e.data.type === "BH_LOG") {
    BH_UTILS.log("[MAIN]", e.data.text);
  }
});
