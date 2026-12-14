/* ==========================================================
 *  background.js — Service Worker
 *  - Quản lý message giữa popup ↔ content
 *  - Lưu trữ trạng thái gần nhất theo tab
 * ========================================================== */

importScripts("content/shorteners.js", "content/utils.js", "content/detector.js");

const tabStatus = new Map();

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  // Content báo trạng thái
  if (msg.type === "BH_STATUS_UPDATE" && sender.tab) {
    tabStatus.set(sender.tab.id, msg);
    // Forward tới popup nếu đang mở
    chrome.runtime.sendMessage(msg).catch(() => {});
    return;
  }

  // Popup hỏi trạng thái tab hiện tại
  if (msg.type === "BH_QUERY_STATUS") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs[0]) return sendResponse({ ok: false });
      chrome.tabs.sendMessage(tabs[0].id, { type: "BH_GET_STATUS" }, (resp) => {
        if (chrome.runtime.lastError) {
          sendResponse({ ok: false, error: chrome.runtime.lastError.message });
        } else {
          sendResponse({ ok: true, status: resp });
        }
      });
    });
    return true;
  }

  // Popup gửi action
  if (msg.type === "BH_ACTION") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs[0]) return sendResponse({ ok: false });
      chrome.tabs.sendMessage(tabs[0].id, msg, (resp) => {
        if (chrome.runtime.lastError) {
          sendResponse({ ok: false, error: chrome.runtime.lastError.message });
        } else {
          sendResponse({ ok: true, resp });
        }
      });
    });
    return true;
  }
});

// Khi tab đóng -> xoá
chrome.tabs.onRemoved.addListener((tabId) => tabStatus.delete(tabId));

// Cài đặt mặc định
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(["bh_settings"], (data) => {
    if (!data.bh_settings) {
      chrome.storage.local.set({
        bh_settings: {
          autoTask: true,
          showWidget: true,
          autoFill: true
        }
      });
    }
  });
  console.log("[BypassHelper] Đã cài đặt v1.0.0");
});
