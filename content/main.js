/* ==========================================================
 *  main.js — Orchestrator: kiểm tra site & kích hoạt toàn bộ
 *  CHỈ chạy khi trang là shortener. Các trang thường sẽ không
 *  bị extension can thiệp.
 * ========================================================== */

(function () {
  "use strict";

  function boot() {
    // 1) Kiểm tra trang có phải shortener không
    //    (chạy sau khi DOM sẵn sàng một chút để heuristic đọc HTML chính xác)
    const check = () => {
      if (!BH_DETECTOR.check()) {
        BH_UTILS.log("Trang này không phải shortener. Bỏ qua.");
        return;
      }

      BH_UTILS.log("Kích hoạt Bypass Helper trên:", location.href);

      // 2) Tiêm timer bypass vào MAIN world
      BH_injectTimerBypass();

      // 3) Khởi tạo widget khi DOM ready
      const initWidget = () => {
        if (!document.body) { setTimeout(initWidget, 300); return; }
        BH_WIDGET.init();

        // 4) Bật task runner
        BH_TASKS.start();

        // 5) Kiểm tra captcha định kỳ (5s)
        setInterval(() => {
          try {
            const info = BH_CAPTCHA.detect();
            if (info) BH_WIDGET.showCaptchaFromDetect(info);
          } catch (e) { /* noop */ }
        }, 5000);

        // 6) Báo về background để popup biết trạng thái
        chrome.runtime.sendMessage({
          type: "BH_STATUS_UPDATE",
          url: location.href,
          isShortener: true,
          dest: BH_UTILS.getDestinationUrl()
        }).catch(() => {});
      };

      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initWidget);
      } else {
        initWidget();
      }
    };

    // Chờ 150ms để DOM có chút nội dung
    setTimeout(check, 150);
  }

  // Lắng nghe lệnh từ popup / background
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === "BH_ACTION") {
      try {
        switch (msg.action) {
          case "scrollTop":
            window.scrollTo({ top: 0, behavior: "smooth" });
            break;
          case "scrollBottom":
            window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
            break;
          case "toggleTask":
            BH_TASKS.running ? BH_TASKS.stop() : BH_TASKS.start();
            break;
          case "showWidget":
            BH_WIDGET.init();
            break;
          case "scanNow":
            BH_WIDGET.refresh();
            break;
        }
        sendResponse({ ok: true });
      } catch (e) {
        sendResponse({ ok: false, error: e.message });
      }
      return true;
    }

    if (msg.type === "BH_GET_STATUS") {
      sendResponse({
        isShortener: !!BH_DETECTOR.isShortener,
        dest: BH_UTILS.getDestinationUrl(),
        tasksRunning: !!BH_TASKS.running
      });
      return true;
    }
  });

  boot();
})();
