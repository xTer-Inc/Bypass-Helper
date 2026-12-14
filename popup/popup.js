/* ==========================================================
 *  popup.js — Logic cho popup
 * ========================================================== */

const $ = (id) => document.getElementById(id);

async function refreshStatus() {
  try {
    const res = await chrome.runtime.sendMessage({ type: "BH_QUERY_STATUS" });
    const dot = $("dot");
    const text = $("statusText");
    const dest = $("destUrl");

    if (res && res.ok && res.status) {
      if (res.status.isShortener) {
        dot.className = "status-dot active";
        text.textContent = "Đã phát hiện shortener — đang hỗ trợ.";
      } else {
        dot.className = "status-dot inactive";
        text.textContent = "Trang hiện tại không phải shortener.";
      }
      dest.textContent = res.status.dest || "Không xác định được.";
      $("btnTask").textContent = res.status.tasksRunning
        ? "⚡ Tắt tự động"
        : "⚡ Bật tự động";
    } else {
      dot.className = "status-dot inactive";
      text.textContent = "Không thể kết nối tới trang (hãy tải lại trang).";
      dest.textContent = "—";
    }
  } catch (e) {
    $("statusText").textContent = "Lỗi: " + e.message;
  }
}

function send(action) {
  chrome.runtime.sendMessage({ type: "BH_ACTION", action }, () => {
    // ignore
  });
}

document.addEventListener("DOMContentLoaded", () => {
  refreshStatus();

  $("btnTop").addEventListener("click", () => send("scrollTop"));
  $("btnBottom").addEventListener("click", () => send("scrollBottom"));
  $("btnWidget").addEventListener("click", () => send("showWidget"));
  $("btnTask").addEventListener("click", async () => {
    send("toggleTask");
    setTimeout(refreshStatus, 300);
  });
});
