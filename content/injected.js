/* ==========================================================
 *  injected.js — Chạy trong MAIN world của trang
 *  Giữ timer chạy khi tab bị ẩn / chuyển tab.
 *  Kỹ thuật:
 *   1) Override visibility API (document.hidden, visibilityState)
 *   2) AudioContext phát âm thanh gần như im lặng (giữ tab "audible")
 *   3) Web Worker heartbeat (event loop không bị đóng băng)
 *   4) Ghi đè requestAnimationFrame nếu bị throttle
 * ========================================================== */

(function () {
  "use strict";
  if (window.__BH_INJECTED__) return;
  window.__BH_INJECTED__ = true;

  const log = (t) => window.postMessage({ __bh: true, type: "BH_LOG", text: t }, "*");

  /* 1) Override visibility API ------------------------------------------------ */
  try {
    const defineVisible = (obj, key) => {
      try {
        Object.defineProperty(obj, key, {
          configurable: true,
          get() { return key.includes("State") ? "visible" : false; }
        });
      } catch (e) { /* noop */ }
    };
    defineVisible(Document.prototype, "hidden");
    defineVisible(Document.prototype, "visibilityState");
    defineVisible(Document.prototype, "webkitHidden");
    defineVisible(Document.prototype, "webkitVisibilityState");
    Document.prototype.hasFocus = function () { return true; };
    log("Visibility API đã được override.");
  } catch (e) {
    log("Không thể override visibility: " + e.message);
  }

  /* 2) AudioContext phát âm thanh silent ------------------------------------- */
  let audioCtx = null;
  function startSilentAudio() {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      gain.gain.value = 0.0001;   // gần như im lặng nhưng đủ để Chrome xem là "audible"
      osc.frequency.value = 200;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();

      // Nếu tab bị "đóng băng" -> tạo lại
      document.addEventListener("visibilitychange", () => {
        if (audioCtx && audioCtx.state === "suspended") {
          audioCtx.resume().catch(() => {});
        }
      });
      log("AudioContext silent đã kích hoạt (chống throttle).");
    } catch (e) {
      log("Không tạo được AudioContext: " + e.message);
    }
  }
  startSilentAudio();

  /* 3) Web Worker heartbeat -------------------------------------------------- */
  try {
    const code = `
      let id = null;
      self.onmessage = function(e) {
        if (e.data === 'start' && !id) {
          id = setInterval(() => postMessage('tick'), 500);
        }
        if (e.data === 'stop' && id) { clearInterval(id); id = null; }
      };
    `;
    const blob = new Blob([code], { type: "application/javascript" });
    const worker = new Worker(URL.createObjectURL(blob));
    worker.postMessage("start");
    worker.onmessage = () => { /* event loop được giữ sống */ };
    log("Web Worker heartbeat đã chạy.");
  } catch (e) {
    log("Không tạo được Web Worker: " + e.message);
  }

  /* 4) Chống throttle requestAnimationFrame ---------------------------------- */
  try {
    const origRAF = window.requestAnimationFrame;
    window.requestAnimationFrame = function (cb) {
      return origRAF.call(window, (t) => {
        try { cb(t); } catch (e) { /* noop */ }
      });
    };
  } catch { /* noop */ }

  log("Timer bypass đã sẵn sàng.");
})();
