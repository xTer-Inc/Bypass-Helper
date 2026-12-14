/* ==========================================================
 *  tasks.js — Nhận diện & tự động chạy các "task" trên trang
 *  Bao gồm: nút Continue/Get Link, countdown, form, nút skip…
 * ========================================================== */

var BH_TASKS = {
  running: false,
  timer: null,
  clicked: new WeakSet(),

  patterns: {
    continue: ["continue", "get link", "getlink", "proceed", "next step", "i'm ready", "tiếp tục", "lấy link"],
    skip: ["skip ad", "skip", "bỏ qua", "close ad", "close"],
    unlock: ["unlock", "mở khóa", "download", "tải xuống", "get file", "verify"],
    start: ["start", "bắt đầu", "begin", "click here", "tap here"]
  },

  start() {
    if (this.running) return;
    this.running = true;
    this._loop();
    BH_UTILS.log("Task runner đã bật.");
  },

  stop() {
    this.running = false;
    if (this.timer) { clearTimeout(this.timer); this.timer = null; }
  },

  _loop() {
    if (!this.running) return;
    try {
      this._tick();
    } catch (e) {
      BH_UTILS.warn("Task tick lỗi:", e);
    }
    this.timer = setTimeout(() => this._loop(), 1500);
  },

  _tick() {
    // 1) Ưu tiên: click các nút "Continue / Get Link / Unlock"
    const btnContinue = this._findButton(this.patterns.continue);
    const btnUnlock = this._findButton(this.patterns.unlock);

    if (btnContinue && !this._isDisabled(btnContinue)) {
      this._safeClick(btnContinue, "continue");
    } else if (btnUnlock && !this._isDisabled(btnUnlock)) {
      this._safeClick(btnUnlock, "unlock");
    } else {
      // 2) Nếu có countdown đang chạy, không click bừa — chỉ chờ timer
      const hasCountdown = this._hasActiveCountdown();
      if (!hasCountdown) {
        // 3) Click nút "Skip / Close" nếu có (để gỡ popup quảng cáo)
        const btnSkip = this._findButton(this.patterns.skip);
        if (btnSkip && !this._isDisabled(btnSkip)) {
          this._safeClick(btnSkip, "skip");
        }
      }
    }

    // 4) Auto-fill form nếu phát hiện key/code trong URL hoặc DOM
    this._autoFillForms();
  },

  _hasActiveCountdown() {
    const sel = '[class*="countdown"],[id*="countdown"],[class*="timer"],[id*="timer"]';
    const els = document.querySelectorAll(sel);
    for (const el of els) {
      const t = BH_UTILS.text(el);
      if (/\d/.test(t)) return true;
    }
    return false;
  },

  _findButton(words) {
    const candidates = BH_UTILS.safeQueryAll("button,a,[role='button'],input[type='button'],input[type='submit'],div.btn,span.btn");
    for (const el of candidates) {
      if (!BH_UTILS.isVisible(el)) continue;
      const txt = (BH_UTILS.text(el) || el.value || "").toLowerCase();
      if (!txt) continue;
      if (words.some(w => txt.includes(w))) {
        return el;
      }
    }
    return null;
  },

  _isDisabled(el) {
    return el.disabled || el.getAttribute("aria-disabled") === "true" ||
           el.classList.contains("disabled") || el.hasAttribute("disabled");
  },

  _safeClick(el, label) {
    if (this.clicked.has(el)) return;
    try {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch { /* noop */ }
    setTimeout(() => {
      try {
        el.click();
        this.clicked.add(el);
        BH_UTILS.log("Đã click nút:", label, "->", BH_UTILS.text(el).slice(0, 40));
      } catch (e) { /* noop */ }
    }, 300);
  },

  _autoFillForms() {
    // Tìm input text trên trang, nếu URL chứa tham số "code" hoặc "key" thì điền vào
    const params = new URLSearchParams(location.search);
    const code = params.get("code") || params.get("key") || params.get("token");
    if (!code) return;

    const inputs = BH_UTILS.safeQueryAll('input[type="text"],input[type="search"],input:not([type])');
    for (const inp of inputs) {
      if (!BH_UTILS.isVisible(inp)) continue;
      if (inp.value) continue;
      inp.focus();
      inp.value = code;
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      inp.dispatchEvent(new Event("change", { bubbles: true }));
      BH_UTILS.log("Auto-fill code/key vào input.");
      break;
    }
  }
};
