/* ==========================================================
 *  widget.js — Popup tròn nhỏ (floating) góc phải
 *  - Dùng Shadow DOM để không xung đột CSS với trang
 *  - Hiển thị link cần vượt, captcha, log task
 *  - Responsive cho cả mobile & desktop
 * ========================================================== */

var BH_WIDGET = (function () {
  let host, shadow, root, panel, collapsedBtn;
  let expanded = false;
  let captchaData = null;

  const VERSION = "1.0.0";
  const FB_URL = "https://www.facebook.com/richardisme.us/";
  const GH_URL = "https://github.com/xTer-Inc";

  const CSS = `
    :host {
      all: initial;
      position: fixed;
      right: 16px;
      bottom: 16px;
      z-index: 2147483647;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }

    .orb {
      position: relative;
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: radial-gradient(circle at 30% 30%, rgba(255,255,255,0.35), rgba(124,92,255,0.85) 60%, rgba(60,30,180,0.95));
      backdrop-filter: blur(20px) saturate(180%);
      -webkit-backdrop-filter: blur(20px) saturate(180%);
      border: 1.5px solid rgba(255,255,255,0.45);
      box-shadow: 0 8px 32px rgba(80,40,200,0.45), inset 0 1px 1px rgba(255,255,255,0.6);
      cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      color: #fff; font-weight: 700; font-size: 13px;
      transition: all .3s cubic-bezier(.2,.8,.2,1);
      user-select: none;
    }
    .orb:hover { transform: scale(1.08); }
    .orb.pulse::after {
      content: ""; position: absolute; inset: 0; border-radius: 50%;
      box-shadow: 0 0 0 0 rgba(124,92,255,0.6);
      animation: pulse 2s infinite;
    }
    @keyframes pulse {
      0%   { box-shadow: 0 0 0 0 rgba(124,92,255,0.6); }
      70%  { box-shadow: 0 0 0 14px rgba(124,92,255,0); }
      100% { box-shadow: 0 0 0 0 rgba(124,92,255,0); }
    }
    .orb-badge {
      position: absolute; top: -4px; right: -4px;
      min-width: 18px; height: 18px; padding: 0 4px;
      border-radius: 9px; background: #ff3b6b;
      font-size: 10px; font-weight: 700; color: #fff;
      display: flex; align-items: center; justify-content: center;
      border: 1.5px solid rgba(255,255,255,0.9);
    }

    .panel {
      position: absolute;
      right: 0; bottom: 72px;
      width: 330px;
      max-width: calc(100vw - 32px);
      max-height: 70vh;
      overflow-y: auto;
      border-radius: 22px;
      background: linear-gradient(135deg, rgba(255,255,255,0.18), rgba(255,255,255,0.06));
      backdrop-filter: blur(30px) saturate(180%);
      -webkit-backdrop-filter: blur(30px) saturate(180%);
      border: 1px solid rgba(255,255,255,0.28);
      box-shadow: 0 20px 50px rgba(0,0,0,0.35), inset 0 1px 1px rgba(255,255,255,0.5);
      color: #fff;
      padding: 14px;
      transform-origin: bottom right;
      transform: scale(.85);
      opacity: 0;
      pointer-events: none;
      transition: all .28s cubic-bezier(.2,.8,.2,1);
    }
    .panel.open {
      transform: scale(1);
      opacity: 1;
      pointer-events: auto;
    }
    .panel::before {
      content: "";
      position: absolute; inset: 0;
      border-radius: 22px;
      background: linear-gradient(160deg, rgba(124,92,255,0.18), rgba(255,255,255,0.02) 50%, rgba(80,40,200,0.22));
      pointer-events: none;
    }

    .head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
    .title { font-size: 14px; font-weight: 700; letter-spacing: .2px; }
    .ver { font-size: 10px; padding: 2px 6px; background: rgba(255,255,255,0.2); border-radius: 6px; }

    .section { margin: 10px 0; }
    .label { font-size: 10px; text-transform: uppercase; letter-spacing: .6px; opacity: .7; margin-bottom: 4px; }
    .link-box {
      background: rgba(0,0,0,0.25);
      border: 1px solid rgba(255,255,255,0.15);
      border-radius: 10px;
      padding: 8px 10px;
      font-size: 11px;
      word-break: break-all;
      color: #d8d0ff;
      max-height: 80px; overflow-y: auto;
    }
    .row { display: flex; gap: 6px; margin-top: 6px; }
    .btn {
      flex: 1;
      padding: 8px 10px;
      border-radius: 10px;
      background: rgba(255,255,255,0.15);
      border: 1px solid rgba(255,255,255,0.25);
      color: #fff; font-size: 11px; font-weight: 600;
      cursor: pointer;
      transition: all .2s;
    }
    .btn:hover { background: rgba(255,255,255,0.28); }
    .btn.primary { background: linear-gradient(135deg, #7c5cff, #b388ff); border-color: rgba(255,255,255,0.4); }
    .btn.danger  { background: linear-gradient(135deg, #ff5577, #ff8899); }

    .captcha-box {
      background: rgba(0,0,0,0.3);
      border: 1px solid rgba(255,255,255,0.2);
      border-radius: 12px;
      padding: 10px;
      text-align: center;
    }
    .captcha-img { max-width: 100%; border-radius: 8px; background: #fff; padding: 4px; }
    .captcha-input {
      width: 100%; padding: 8px 10px; margin-top: 8px;
      border-radius: 8px; border: 1px solid rgba(255,255,255,0.3);
      background: rgba(255,255,255,0.1); color: #fff;
      font-size: 13px; outline: none;
    }
    .captcha-input::placeholder { color: rgba(255,255,255,0.5); }

    .footer {
      display: flex; justify-content: space-between; align-items: center;
      margin-top: 12px; padding-top: 10px;
      border-top: 1px solid rgba(255,255,255,0.15);
      font-size: 10px; opacity: .8;
    }
    .footer a { color: #c8b8ff; text-decoration: none; }
    .footer a:hover { text-decoration: underline; }

    .task-list { list-style: none; }
    .task-list li {
      font-size: 11px; padding: 5px 8px; margin: 3px 0;
      background: rgba(255,255,255,0.08);
      border-radius: 8px;
      display: flex; align-items: center; gap: 6px;
    }
    .task-list li::before {
      content: "•"; color: #b388ff; font-weight: bold;
    }
    .hidden { display: none !important; }

    @media (max-width: 480px) {
      .orb { width: 48px; height: 48px; font-size: 11px; }
      .panel { width: 280px; bottom: 64px; }
    }
  `;

  function build() {
    host = document.createElement("div");
    host.id = "bypass-helper-widget";
    shadow = host.attachShadow({ mode: "open" });

    const style = document.createElement("style");
    style.textContent = CSS;
    shadow.appendChild(style);

    root = document.createElement("div");
    root.innerHTML = `
      <div class="panel" id="panel">
        <div class="head">
          <div class="title">Bypass Helper</div>
          <div class="ver">v${VERSION}</div>
        </div>

        <div class="section" id="destSection">
          <div class="label">Link đích</div>
          <div class="link-box" id="destLink">Đang phân tích…</div>
        </div>

        <div class="section" id="taskSection">
          <div class="label">Task phát hiện</div>
          <ul class="task-list" id="taskList"></ul>
        </div>

        <div class="section hidden" id="captchaSection">
          <div class="label">Xác minh Captcha</div>
          <div class="captcha-box" id="captchaBox"></div>
        </div>

        <div class="section">
          <div class="row">
            <button class="btn primary" id="btnContinue">Tiếp tục</button>
            <button class="btn" id="btnScroll">Cuộn xuống</button>
          </div>
          <div class="row">
            <button class="btn" id="btnTop">Lên đầu</button>
            <button class="btn danger" id="btnStop">Dừng</button>
          </div>
        </div>

        <div class="footer">
          <a href="${FB_URL}" target="_blank">Facebook</a>
          <a href="${GH_URL}" target="_blank">GitHub</a>
        </div>
      </div>

      <div class="orb" id="orb">
        <span>BH</span>
        <div class="orb-badge hidden" id="orbBadge">1</div>
      </div>
    `;
    shadow.appendChild(root);

    panel = shadow.getElementById("panel");
    collapsedBtn = shadow.getElementById("orb");

    collapsedBtn.addEventListener("click", () => toggle());

    shadow.getElementById("btnContinue").addEventListener("click", () => {
      BH_TASKS._tick();
    });
    shadow.getElementById("btnScroll").addEventListener("click", () => {
      window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
    });
    shadow.getElementById("btnTop").addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    shadow.getElementById("btnStop").addEventListener("click", () => {
      BH_TASKS.stop();
      updateTasks(["Đã dừng task runner."]);
    });
  }

  function toggle() {
    expanded = !expanded;
    panel.classList.toggle("open", expanded);
    if (expanded) refresh();
  }

  function refresh() {
    // Cập nhật link đích
    const dest = BH_UTILS.getDestinationUrl();
    const destEl = shadow.getElementById("destLink");
    if (destEl) {
      destEl.textContent = dest || "Không tìm thấy (có thể đang ở trang trung gian).";
    }

    // Cập nhật task đang chạy
    if (BH_TASKS.running) {
      updateTasks([
        "Đang chạy tự động (mỗi 1.5s)",
        "Chế độ: click Continue / Get Link",
        "Chế độ: auto-fill nếu có code/key"
      ]);
    }

    // Captcha
    const info = BH_CAPTCHA.detect();
    if (info) showCaptchaFromDetect(info);
  }

  function updateTasks(items) {
    const list = shadow.getElementById("taskList");
    if (!list) return;
    list.innerHTML = "";
    items.forEach(t => {
      const li = document.createElement("li");
      li.textContent = t;
      list.appendChild(li);
    });
    const badge = shadow.getElementById("orbBadge");
    if (badge) {
      badge.textContent = items.length;
      badge.classList.toggle("hidden", items.length === 0);
    }
  }

  function showCaptchaFromDetect(info) {
    if (info.type === "math") {
      showCaptcha({
        kind: "math",
        prompt: info.question,
        solution: info.answer,
        onSolve: (v) => BH_CAPTCHA._fillAndSubmit(info, v)
      });
    } else if (info.type === "image") {
      showCaptcha({
        kind: "image",
        imageUrl: info.img,
        onSolve: (v) => BH_CAPTCHA._fillAndSubmit(info, v)
      });
    } else if (info.type === "iframe") {
      showCaptcha({
        kind: "iframe",
        onSolve: () => {
          info.el.scrollIntoView({ behavior: "smooth", block: "center" });
          info.el.click();
        }
      });
    }
  }

  function showCaptcha(data) {
    captchaData = data;
    const section = shadow.getElementById("captchaSection");
    const box = shadow.getElementById("captchaBox");
    section.classList.remove("hidden");
    box.innerHTML = "";

    if (data.kind === "image") {
      const img = document.createElement("img");
      img.className = "captcha-img";
      img.src = data.imageUrl;
      box.appendChild(img);
    } else if (data.kind === "math") {
      const p = document.createElement("div");
      p.style.fontSize = "16px";
      p.style.fontWeight = "600";
      p.style.marginBottom = "6px";
      p.textContent = data.prompt;
      box.appendChild(p);
    } else {
      const p = document.createElement("div");
      p.style.fontSize = "12px";
      p.style.opacity = "0.85";
      p.textContent = "Captcha dạng iframe. Nhấn nút bên dưới để cuộn tới và tự giải trên trang.";
      box.appendChild(p);
    }

    if (data.kind !== "iframe") {
      const input = document.createElement("input");
      input.className = "captcha-input";
      input.placeholder = "Nhập mã captcha…";
      box.appendChild(input);

      const btn = document.createElement("button");
      btn.className = "btn primary";
      btn.style.marginTop = "8px";
      btn.textContent = "Xác nhận";
      btn.addEventListener("click", () => {
        const val = input.value.trim();
        if (!val) return;
        if (data.solution !== undefined && String(val) !== String(data.solution)) {
          input.style.borderColor = "#ff5577";
          return;
        }
        data.onSolve(val);
        section.classList.add("hidden");
      });
      box.appendChild(btn);
    } else {
      const btn = document.createElement("button");
      btn.className = "btn primary";
      btn.style.marginTop = "8px";
      btn.textContent = "Mở captcha trên trang";
      btn.addEventListener("click", () => data.onSolve());
      box.appendChild(btn);
    }

    // Mở panel nếu đang đóng, để user thấy captcha
    if (!expanded) toggle();
    collapsedBtn.classList.add("pulse");
  }

  function init() {
    if (document.getElementById("bypass-helper-widget")) return;
    if (!document.body) {
      setTimeout(init, 500);
      return;
    }
    build();
    document.documentElement.appendChild(host);
    BH_UTILS.log("Widget đã hiển thị.");
    // Refresh mỗi 2 giây (nhẹ nhàng)
    setInterval(() => { if (expanded) refresh(); }, 2000);
  }

  return {
    init,
    refresh,
    showCaptcha,
    updateTasks,
    toggle
  };
})();
