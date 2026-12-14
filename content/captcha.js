/* ==========================================================
 *  captcha.js — Nhận diện & xử lý captcha
 *  - Captcha ảnh  → hiển thị lên widget để user tự giải
 *  - Math captcha → tự giải (vd "3 + 5 = ?")
 *  - reCAPTCHA/hCaptcha/Turnstile → hiển thị nút để user click
 * ========================================================== */

var BH_CAPTCHA = {
  /** @returns {{type:string, el?:HTMLElement, img?:string, question?:string, input?:HTMLElement, submit?:HTMLElement} | null} */
  detect() {
    const doc = document;

    // 1) reCAPTCHA / hCaptcha / Turnstile
    const recaptchaFrame = doc.querySelector(
      'iframe[src*="recaptcha"], iframe[src*="hcaptcha"], iframe[src*="turnstile"], .g-recaptcha, .h-captcha, .cf-turnstile'
    );
    if (recaptchaFrame) {
      return { type: "iframe", el: recaptchaFrame };
    }

    // 2) Captcha ảnh (img có src / id / class chứa captcha)
    const img = BH_UTILS.safeQueryAll("img").find(i =>
      /captcha|securimage|security.?code|verify.?code/i.test(
        (i.src || "") + " " + (i.id || "") + " " + (i.className || "")
      )
    );
    if (img) {
      const container = img.closest("form") || img.parentElement;
      const input = container && container.querySelector('input[type="text"],input[type="number"],input:not([type])');
      const submit = container && container.querySelector('button[type="submit"], input[type="submit"], button');
      return { type: "image", el: img, img: img.src, input, submit };
    }

    // 3) Math captcha trong text
    const bodyText = (document.body && document.body.innerText || "").toLowerCase();
    const mathMatch = bodyText.match(/(\d+)\s*([+\-*x×÷])\s*(\d+)\s*=\s*\?/);
    if (mathMatch) {
      const a = parseInt(mathMatch[1], 10);
      const op = mathMatch[2];
      const b = parseInt(mathMatch[3], 10);
      let ans;
      if (op === "+") ans = a + b;
      else if (op === "-") ans = a - b;
      else if (op === "*" || op === "x" || op === "×") ans = a * b;
      else if (op === "÷" || op === "/") ans = b === 0 ? 0 : a / b;
      return { type: "math", question: `${a} ${op} ${b} = ?`, answer: ans };
    }

    return null;
  },

  /** Hiển thị captcha lên widget (do widget.js gọi) */
  showInWidget(info, widget) {
    if (!info) return;
    if (info.type === "math") {
      widget.showCaptcha({
        kind: "math",
        prompt: info.question,
        solution: info.answer,
        onSolve: (val) => this._fillAndSubmit(info, val)
      });
    } else if (info.type === "image") {
      widget.showCaptcha({
        kind: "image",
        imageUrl: info.img,
        onSolve: (val) => this._fillAndSubmit(info, val)
      });
    } else if (info.type === "iframe") {
      widget.showCaptcha({
        kind: "iframe",
        onSolve: () => {
          // Scroll tới iframe + click để user giải trực tiếp trên trang
          try {
            info.el.scrollIntoView({ behavior: "smooth", block: "center" });
            info.el.click();
          } catch { /* noop */ }
        }
      });
    }
  },

  _fillAndSubmit(info, value) {
    if (!info.input) {
      // Thử tìm input gần captcha
      const container = info.el && info.el.closest("form");
      info.input = container && container.querySelector('input[type="text"],input[type="number"],input:not([type])');
    }
    if (info.input) {
      info.input.focus();
      info.input.value = value;
      info.input.dispatchEvent(new Event("input", { bubbles: true }));
      info.input.dispatchEvent(new Event("change", { bubbles: true }));
    }
    if (info.submit) {
      info.submit.click();
    }
    return true;
  }
};
